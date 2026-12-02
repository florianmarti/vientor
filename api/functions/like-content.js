// Endpoint: POST /api/like-content - Dar like a contenido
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
    const { content_id } = body;

    if (!content_id) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'content_id requerido' })
      };
    }

    // Incrementar likes
    const result = await query(
      'UPDATE content SET likes = likes + 1 WHERE id = $1 RETURNING id, likes',
      [content_id]
    );

    if (result.rows.length === 0) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ success: false, error: 'Contenido no encontrado' })
      };
    }

    // Log en analytics
    await query(
      'INSERT INTO analytics (content_id, event_type) VALUES ($1, $2)',
      [content_id, 'like']
    );

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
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
