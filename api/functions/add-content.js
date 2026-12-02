// Endpoint: POST /api/add-content - Agregar testimonio, prédica, etc
const { query } = require('../lib/db');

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
    const authHeader = event.headers.authorization || '';
    if (!authHeader.includes(ADMIN_KEY)) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ success: false, error: 'No autorizado' })
      };
    }

    const body = JSON.parse(event.body);
    const {
      church_id,
      type, // 'testimony', 'sermon', 'prayer', 'song', 'baptism', 'event'
      title,
      description,
      youtube_id,
      youtube_url,
      thumbnail_url,
      duration_seconds,
      author_name,
      author_story
    } = body;

    if (!church_id || !type || !title) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'church_id, type y title requeridos' })
      };
    }

    // Validar que la iglesia existe
    const churchCheck = await query('SELECT id FROM churches WHERE id = $1', [church_id]);
    if (churchCheck.rows.length === 0) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ success: false, error: 'Iglesia no encontrada' })
      };
    }

    const result = await query(
      `INSERT INTO content (church_id, type, title, description, youtube_id, youtube_url, thumbnail_url, duration_seconds, author_name, author_story)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, church_id, type, title, author_name, created_at`,
      [church_id, type, title, description, youtube_id, youtube_url, thumbnail_url, duration_seconds, author_name, author_story]
    );

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Contenido agregado',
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
