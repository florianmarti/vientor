// Endpoint: POST /api/add-comment - Agregar comentario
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
    const { content_id, author_name, author_email, text } = body;

    if (!content_id || !author_name || !text) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'content_id, author_name y text requeridos' })
      };
    }

    if (text.length < 2 || text.length > 1000) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'El comentario debe tener entre 2 y 1000 caracteres' })
      };
    }

    // Validar que contenido existe
    const contentCheck = await query('SELECT id FROM content WHERE id = $1', [content_id]);
    if (contentCheck.rows.length === 0) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ success: false, error: 'Contenido no encontrado' })
      };
    }

    const result = await query(
      `INSERT INTO comments (content_id, author_name, author_email, text, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, content_id, author_name, text, created_at`,
      [content_id, author_name, author_email, text, 'pending']
    );

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Comentario guardado. Será revisado antes de publicar.',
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
