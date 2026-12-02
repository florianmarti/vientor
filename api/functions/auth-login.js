// POST /.netlify/functions/auth-login
// Endpoint: Autenticación de usuario
// Retorna: JWT token + user info

const { query } = require('../lib/db');
const crypto = require('crypto');

// En producción: usar JWT library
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
    const { email, password } = JSON.parse(event.body);

    if (!email || !password) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Email y contraseña requeridos'
        })
      };
    }

    // Buscar usuario
    const userResult = await query(
      'SELECT id, email, full_name, church_id, role, password_hash FROM users WHERE email = $1 AND status = $2',
      [email, 'active']
    );

    if (userResult.rows.length === 0) {
      // No exponer si existe o no el email
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Credenciales inválidas'
        })
      };
    }

    const user = userResult.rows[0];

    // En producción: usar bcrypt para verificar password
    // Por ahora: comparación simple (CAMBIAR EN PRODUCCIÓN)
    if (user.password_hash !== password) {
      // Log attempt for security
      await query(
        'INSERT INTO audit_logs (action, resource_type, resource_id, status, ip_address) VALUES ($1, $2, $3, $4, $5)',
        ['login_failed', 'user', user.id, 'failed', event.headers['client-ip'] || event.headers['x-forwarded-for']]
      );

      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Credenciales inválidas'
        })
      };
    }

    // Crear sesión
    const token = generateToken();
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas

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

    // Log successful login
    await query(
      'INSERT INTO audit_logs (user_id, action, resource_type, status) VALUES ($1, $2, $3, $4)',
      [user.id, 'login', 'user', 'success']
    );

    // Actualizar last_login_at
    await query(
      'UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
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
    console.error('Auth error:', error);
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
