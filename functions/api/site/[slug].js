/**
 * Step 19 — functions/api/site/[slug].js
 * GET /api/site/:slug
 * Fetches live site data for the Theme page.
 */

export async function onRequestGet(context) {
  const { env, params } = context;
  const { slug } = params;

  try {
    // Look up the site in D1
    const site = await env.DB.prepare(
      'SELECT * FROM sites WHERE slug = ?1'
    ).bind(slug).first();

    if (!site) {
      return new Response(JSON.stringify({ error: 'Not found' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // The database stores the form data as a JSON string in the "payload" column.
    // We parse it and merge it with the site's meta info.
    let payloadData = {};
    try {
      payloadData = JSON.parse(site.payload);
    } catch (e) {
      console.error('Failed to parse site payload', e);
    }

    const responseData = {
      site: {
        slug: site.slug,
        occasion: site.occasion,
        template: site.template,
        ...payloadData, // Spreads recipientName, message, photos, etc.
      }
    };

    return new Response(JSON.stringify(responseData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Fetch site error:', err);
    return new Response(JSON.stringify({ error: 'Database error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}