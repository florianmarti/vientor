// POST /.netlify/functions/invitations-create
// Endpoint: Crear invitación para congregante/pastor
// Solo pastores y admins pueden crear invitaciones

const { query } = require('../lib/db');
const { requireAuth } = require('../lib/auth-middleware');
const crypto = require('crypto');

const generateInvitationCode = () => {
  const random = crypto.randomBytes(16).toString('hex');
  return `vr_${random.substring(0, 24)}`;
};

exports.handler = async (event, context) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ success: false, error: 'Method not allowed' })
    };
  }

  try {
    // Verificar autenticación y rol (pastor o admin)
    const authResult = await requireAuth(['pastor', 'admin'])(event);

    if (authResult.statusCode) {
      return { ...authResult, headers };
    }

    const { user } = authResult;
    const { email_invited, invited_role = 'congregante', max_uses = 1, days_until_expiry = 30 } =
      JSON.parse(event.body);

    // Validaciones
    if (!email_invited || !invited_role) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Email y rol son requeridos'
        })
      };
    }

    // Solo admin puede crear pastores; pastor solo puede crear congregantes en su iglesia
    if (invited_role === 'pastor' && user.role !== 'admin') {
      return {
        statusCode: 403,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Solo administradores pueden crear pastores'
        })
      };
    }

    // Generar código único
    const code = generateInvitationCode();
    const expiresAt = new Date(Date.now() + days_until_expiry * 24 * 60 * 60 * 1000);

    // Crear invitación
    const invitationResult = await query(
      `INSERT INTO invitations (code, church_id, created_by, email_invited, invited_role, expires_at, max_uses)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, code, email_invited, invited_role, expires_at`,
      [code, user.church_id, user.user_id, email_invited, invited_role, expiresAt, max_uses]
    );

    const invitation = invitationResult.rows[0];

    // Log
    await query(
      'INSERT INTO audit_logs (user_id, action, resource_type, resource_id, metadata) VALUES ($1, $2, $3, $4, $5)',
      [
        user.user_id,
        'create_invitation',
        'invitation',
        invitation.id,
        JSON.stringify({ email_invited, invited_role })
      ]
    );

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({
        success: true,
        invitation: {
          id: invitation.id,
          code: invitation.code,
          email_invited: invitation.email_invited,
          invited_role: invitation.invited_role,
          expires_at: invitation.expires_at,
          invite_url: `https://vientorecio.netlify.app/invitar/${invitation.code}`,
          share_link: `Invitación para ${invited_role}: https://vientorecio.netlify.app/invitar/${invitation.code}`
        }
      })
    };
  } catch (error) {
    console.error('Invitations create error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: 'Error interno del servidor'
      })
    };
  }
};
