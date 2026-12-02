// GET /.netlify/functions/invitations-validate?code=abc123
// Endpoint: Validar si una invitación es válida
// Usado antes de mostrar formulario de registro

const { query } = require('../lib/db');

exports.handler = async (event, context) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ success: false, error: 'Method not allowed' })
    };
  }

  try {
    const { code } = event.queryStringParameters || {};

    if (!code) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Código de invitación requerido'
        })
      };
    }

    const result = await query(
      `SELECT id, status, expires_at, times_used, max_uses, invited_role, email_invited
       FROM invitations WHERE code = $1`,
      [code]
    );

    if (result.rows.length === 0) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Código de invitación no encontrado'
        })
      };
    }

    const invitation = result.rows[0];
    const now = new Date();
    const expiresAt = new Date(invitation.expires_at);

    // Validaciones
    let isValid = true;
    let reason = null;

    if (invitation.status !== 'pending') {
      isValid = false;
      reason = 'Esta invitación ya fue utilizada o fue revocada';
    } else if (now > expiresAt) {
      isValid = false;
      reason = 'La invitación ha expirado';
    } else if (invitation.times_used >= invitation.max_uses) {
      isValid = false;
      reason = 'Esta invitación ya alcanzó su límite de usos';
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        valid: isValid,
        ...(isValid && {
          invitation: {
            role: invitation.invited_role,
            email_invited: invitation.email_invited
          }
        }),
        ...(reason && { reason })
      })
    };
  } catch (error) {
    console.error('Invitations validate error:', error);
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
