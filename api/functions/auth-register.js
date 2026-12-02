// POST /.netlify/functions/auth-register
// Endpoint: Registro con invitación
// Requiere: código de invitación válido
// Retorna: JWT token + user info

const { query } = require('../lib/db');
const crypto = require('crypto');

const generateToken = () => crypto.randomBytes(32).toString('hex');

exports.handler = async (event, context) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type'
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
    const { email, password, full_name, invitation_code } = JSON.parse(event.body);

    // Validaciones
    if (!email || !password || !full_name || !invitation_code) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Todos los campos son requeridos'
        })
      };
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'Email inválido' })
      };
    }

    // Validar contraseña (mínimo 8 caracteres)
    if (password.length < 8) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Contraseña debe tener mínimo 8 caracteres'
        })
      };
    }

    // Verificar invitación
    const invitationResult = await query(
      `SELECT id, church_id, created_by, invited_role, status, expires_at, times_used, max_uses
       FROM invitations WHERE code = $1`,
      [invitation_code]
    );

    if (invitationResult.rows.length === 0) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Código de invitación inválido'
        })
      };
    }

    const invitation = invitationResult.rows[0];

    // Validar estado de invitación
    if (invitation.status !== 'pending') {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Esta invitación ya fue utilizada o fue revocada'
        })
      };
    }

    // Validar expiración
    if (new Date() > new Date(invitation.expires_at)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'La invitación ha expirado'
        })
      };
    }

    // Validar límite de usos
    if (invitation.times_used >= invitation.max_uses) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Esta invitación ya fue utilizada'
        })
      };
    }

    // Verificar que email no existe
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Este email ya está registrado'
        })
      };
    }

    // Crear usuario
    const userResult = await query(
      `INSERT INTO users (email, password_hash, full_name, church_id, role, invited_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, full_name, church_id, role`,
      [email, password, full_name, invitation.church_id, invitation.invited_role, invitation.created_by]
    );

    const user = userResult.rows[0];

    // Marcar invitación como aceptada
    await query(
      `UPDATE invitations
       SET status = 'accepted', accepted_by = $1, accepted_at = CURRENT_TIMESTAMP, times_used = times_used + 1
       WHERE id = $2`,
      [user.id, invitation.id]
    );

    // Crear sesión
    const token = generateToken();
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await query(
      `INSERT INTO sessions (user_id, token_hash, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        user.id,
        tokenHash,
        expiresAt,
        event.headers['client-ip'] || event.headers['x-forwarded-for'],
        event.headers['user-agent']
      ]
    );

    // Log registro
    await query(
      'INSERT INTO audit_logs (user_id, action, resource_type, status) VALUES ($1, $2, $3, $4)',
      [user.id, 'register', 'user', 'success']
    );

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Bienvenido a la Red de Iglesias Cristianas',
        token,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          church_id: user.church_id,
          role: user.role
        }
      })
    };
  } catch (error) {
    console.error('Register error:', error);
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
