// POST /.netlify/functions/auth-logout
// Endpoint: Revocar sesión (logout)

const { requireAuth } = require('../lib/auth-middleware');
const { query } = require('../lib/db');
const crypto = require('crypto');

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
    const authResult = await requireAuth()(event);

    if (authResult.statusCode) {
      return { ...authResult, headers };
    }

    const { user } = authResult;
    const authHeader = event.headers.authorization || event.headers.Authorization;
    const token = authHeader.substring(7);
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    // Revocar sesión
    await query(
      'UPDATE sessions SET revoked_at = CURRENT_TIMESTAMP WHERE token_hash = $1',
      [tokenHash]
    );

    // Log logout
    await query(
      'INSERT INTO audit_logs (user_id, action, resource_type, status) VALUES ($1, $2, $3, $4)',
      [user.user_id, 'logout', 'user', 'success']
    );

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Sesión cerrada exitosamente'
      })
    };
  } catch (error) {
    console.error('Logout error:', error);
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
