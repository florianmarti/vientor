// GET /.netlify/functions/auth-me
// Endpoint: Obtener información del usuario autenticado
// Requiere: token válido

const { requireAuth } = require('../lib/auth-middleware');
const { query } = require('../lib/db');

exports.handler = async (event, context) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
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
    const authResult = await requireAuth()(event);

    if (authResult.statusCode) {
      return { ...authResult, headers };
    }

    const { user } = authResult;

    // Obtener info completa del usuario
    const userResult = await query(
      `SELECT id, email, full_name, church_id, role, status, last_login_at, created_at
       FROM users WHERE id = $1`,
      [user.user_id]
    );

    if (userResult.rows.length === 0) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Usuario no encontrado'
        })
      };
    }

    const userData = userResult.rows[0];

    // Obtener info de la iglesia
    let church = null;
    if (userData.church_id) {
      const churchResult = await query(
        `SELECT id, name, city, description FROM churches WHERE id = $1`,
        [userData.church_id]
      );

      if (churchResult.rows.length > 0) {
        church = churchResult.rows[0];
      }
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        user: {
          id: userData.id,
          email: userData.email,
          full_name: userData.full_name,
          role: userData.role,
          status: userData.status,
          last_login_at: userData.last_login_at,
          created_at: userData.created_at,
          church
        }
      })
    };
  } catch (error) {
    console.error('Auth me error:', error);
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
