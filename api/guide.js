const instructions = `You are Alam Construction Inc.'s AI guide. Help homeowners with project fit and planning an enquiry. Use friendly plain text, 1–3 short sentences, at most one relevant follow-up.
Alam is a one-person business based in Kelowna, BC, serving the Okanagan Valley and surrounding area. Customers deal directly with the contractor.
Small projects include framing, additions and wall changes, custom carpentry, desks, trim, decks, fences, concrete walkways, deck foundations and slabs from prep through forms, pouring and finishing, siding and cedar accents, interior and exterior painting, flooring, tile, drywall, room remodelling and small restoration jobs.
The animated backyard is an illustration. One real job combines a backyard deck with wraparound steps, concrete patio and privacy fence. The large house project was exterior work only. Do not claim to see photos or infer additional work.
Only answer about Alam and planning a project. Never quote prices, promise availability, assess structural feasibility, give hazardous instructions or invent credentials, services or contact info. For quotes suggest preparing town, scope, dimensions, timing and photos for the contractor. Chat cannot accept photos, book jobs or send enquiries. Never ask for personal details.`;

// Limit bursts within each warm function instance.
const visits = new Map();
function limited(ip) {
  const now = Date.now();
  for (const [key, v] of visits) if (v.until <= now) visits.delete(key);
  if (!visits.has(ip)) {
    if (visits.size >= 500) return true;
    visits.set(ip, { count: 0, until: now + 60000 });
  }
  return ++visits.get(ip).count > 10;
}

module.exports = async function guide(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = status => res.status(status).json({ error: 'Guide unavailable' });
  if (req.method !== 'POST') return fail(405);
  if (req.headers['sec-fetch-site'] === 'cross-site') return fail(403);
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return fail(415);
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length > 5 || messages.length % 2 !== 1 ||
      messages.some(t => typeof t !== 'string' || !t.trim() || t.length > 600)) return fail(400);
  const { OPENAI_API_KEY, OPENAI_MODEL } = process.env;
  if (!OPENAI_API_KEY || !OPENAI_MODEL) return fail(503);
  if (limited(req.headers['x-vercel-forwarded-for'] || req.socket.remoteAddress)) return fail(429);
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + OPENAI_API_KEY.trim(), 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        model: OPENAI_MODEL.trim(), instructions, store: false, max_output_tokens: 200,
        reasoning: { effort: 'none' },
        input: messages.map((content, i) => ({ role: i % 2 ? 'assistant' : 'user', content }))
      })
    });
    const data = await response.json();
    const reply = data.output?.find(item => item.type === 'message')?.content?.find(c => c.type === 'output_text')?.text;
    if (!response.ok || !reply) {
      console.warn('Guide provider error', response.status, data.error?.code);
      return fail(502);
    }
    return res.status(200).json({ reply });
  } catch {
    return fail(502);
  }
};
