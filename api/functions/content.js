// Endpoint: GET /api/content - Feed global de contenido
const { query } = require('../lib/db');

exports.handler = async (event, context) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const { type, church_id, limit = 20, offset = 0 } = event.queryStringParameters || {};

    let sql = `
      SELECT
        c.id, c.church_id, c.type, c.title, c.description,
        c.youtube_id, c.youtube_url, c.thumbnail_url,
        c.duration_seconds, c.author_name, c.author_story,
        c.likes, c.shares, c.views, c.created_at,
        ch.name as church_name, ch.slug as church_slug
      FROM content c
      JOIN churches ch ON c.church_id = ch.id
      WHERE c.status = $1
    `;

    let params = ['active'];

    // Filtros
    if (type) {
      sql += ` AND c.type = $${params.length + 1}`;
      params.push(type);
    }
    if (church_id) {
      sql += ` AND c.church_id = $${params.length + 1}`;
      params.push(church_id);
    }

    sql += ` ORDER BY c.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit), parseInt(offset));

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
