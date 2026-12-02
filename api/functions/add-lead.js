// Endpoint: POST /api/add-lead - Capturar lead (persona interesada)
const { query } = require('../lib/db');

exports.handler = async (event, context) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ success: false, error: 'Método no permitido' })
    };
  }

  try {
    const body = JSON.parse(event.body);
    const { email, full_name, phone, interest_type, message, nearest_church_id } = body;

    if (!email) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'Email requerido' })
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

    try {
      const result = await query(
        `INSERT INTO leads (email, full_name, phone, interest_type, message, nearest_church_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, email, full_name, created_at`,
        [email, full_name, phone, interest_type || 'information', message, nearest_church_id || null]
      );

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({
          success: true,
          message: 'Gracias por tu interés. Te contactaremos pronto.',
          data: result.rows[0]
        })
      };
    } catch (dbError) {
      // Si es error de email duplicado
      if (dbError.code === '23505') {
        return {
          statusCode: 409,
          headers,
          body: JSON.stringify({ success: false, error: 'Este email ya está registrado' })
        };
      }
      throw dbError;
    }
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: error.message })
    };
  }
};
