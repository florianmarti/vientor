// Endpoint: GET /api/churches - Listar todas las iglesias
const { query } = require('../lib/db');

exports.handler = async (event, context) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  // CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const { city, country, limit = 50, offset = 0 } = event.queryStringParameters || {};

    let sql = 'SELECT id, name, slug, city, country, pastor_name, phone, latitude, longitude, website, youtube_channel, created_at FROM churches WHERE status = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3';
    const params = ['active', parseInt(limit), parseInt(offset)];

    // Filtros opcionales
    if (city) {
      sql = 'SELECT id, name, slug, city, country, pastor_name, phone, latitude, longitude, website, youtube_channel, created_at FROM churches WHERE status = $1 AND LOWER(city) = LOWER($2) ORDER BY created_at DESC LIMIT $3 OFFSET $4';
      params.splice(1, 0, city.toLowerCase());
    }

    const result = await query(sql, params);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        total: result.rows.length,
        data: result.rows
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
