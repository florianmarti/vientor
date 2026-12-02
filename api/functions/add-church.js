// Endpoint: POST /api/add-church - Registrar nueva iglesia
const { query } = require('../lib/db');

// Key simple para autorización (en producción usa variables de entorno)
const ADMIN_KEY = process.env.ADMIN_KEY || 'dev-key';

exports.handler = async (event, context) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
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
    // Verificar autorización
    const authHeader = event.headers.authorization || '';
    if (!authHeader.includes(ADMIN_KEY)) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ success: false, error: 'No autorizado' })
      };
    }

    const body = JSON.parse(event.body);
    const { name, city, country, pastor_name, pastor_email, phone, latitude, longitude, website, youtube_channel } = body;

    if (!name || !city) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'Nombre y ciudad requeridos' })
      };
    }

    // Generar slug
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const result = await query(
      `INSERT INTO churches (name, slug, city, country, pastor_name, pastor_email, phone, latitude, longitude, website, youtube_channel)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, name, slug, city, country, created_at`,
      [name, slug, city, country, pastor_name, pastor_email, phone, latitude, longitude, website, youtube_channel]
    );

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Iglesia registrada',
        data: result.rows[0]
      })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: error.message })
    };
  }
};
