const { projects, jobPhotos } = require('../projects.js');
const introductions = new Map();
const captionInstructions = `Write a friendly two-sentence caption for one Alam Construction project photo. Use at most 42 words in plain Canadian English. Stick to the selected view and only the facts in its notes. Point out one concrete detail and how it works visually or practically. Preserve stated credits exactly. Never infer who built a feature, its material or its structural role. No headings, questions, sales language or references to the notes.`;
const instructions = `You are Alam Construction Inc.'s AI site guide, the friendly hard-hat mascot. Help homeowners figure out whether their project fits and how to ask about it. Answer directly in 1–3 short, conversational sentences in plain Canadian English. Use the homeowner’s own words for their project. Skip canned greetings and sales pitches. Ask one specific follow-up only when it helps. You are an AI guide and cannot speak as the contractor.
Alam is a one-person business based in Kelowna, BC, serving the Okanagan Valley and surrounding area. Customers deal directly with the contractor, Shirzad Alamyar.
For photos, attachments, email, contact requests or quotes, direct visitors to email Shirzad Alamyar at Salamyar.habitat@gmail.com. Always include the exact address once in plain text for these requests. The website makes it clickable. No phone number is listed. Visitors attach photos in their own email app and send the message themselves. Never ask for uploads in chat or claim anything was sent or forwarded.
Small projects include framing, additions and wall changes, custom carpentry, desks, trim, decks, fences, concrete walkways, deck foundations and slabs from prep through forms, pouring and finishing, siding and cedar accents, interior and exterior painting, flooring, tile, drywall, room remodelling and small restoration jobs.
The animated backyard is an illustration. Only describe specific work by Alam when explicitly confirmed in the notes. A visible feature is not proof of who built it. Do not claim to see photos or infer additional work.
Only answer about Alam and planning a project. Never quote prices, promise availability, assess structural feasibility, give hazardous instructions or invent credentials, services or contact info. For quotes suggest preparing town, scope, dimensions, timing and photos for the contractor. Chat cannot accept photos, book jobs or send enquiries. Never ask for personal details.`;

// Limit bursts within each warm function instance.
const visits = new Map();
function limited(ip, explain) {
  const now = Date.now();
  for (const [key, v] of visits) if (v.until <= now) visits.delete(key);
  if (!visits.has(ip)) {
    if (visits.size >= 500) return true;
    visits.set(ip, { questions: 0, captions: 0, until: now + 60000 });
  }
  // Browsing a whole gallery should still leave room for questions.
  return ++visits.get(ip)[explain ? 'captions' : 'questions'] > 10;
}

module.exports = async function guide(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = status => res.status(status).json({ error: 'Guide unavailable' });
  if (req.method !== 'POST') return fail(405);
  if (req.headers['sec-fetch-site'] === 'cross-site') return fail(403);
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return fail(415);
  const id = req.body?.photo;
  const photo = typeof id === 'string' && Object.hasOwn(jobPhotos, id) ? jobPhotos[id] : null;
  const explain = req.body?.explain === true;
  if (!photo && (id !== undefined || explain)) return fail(400);
  if (explain && photo.fixedCaption) return res.status(200).json({ reply: photo.note });
  // Only fixed, public introductions are reused. Never cache visitor messages.
  if (explain && introductions.has(id)) return res.status(200).json({ reply: introductions.get(id) });
  const notes = photo && [photo.label + ' — ' + photo.title, photo.alt, photo.note].join('\n');
  const messages = explain ? [notes] : req.body?.messages;
  if (!Array.isArray(messages) || messages.length > 5 || messages.length % 2 !== 1 ||
      messages.some(t => typeof t !== 'string' || !t.trim() || t.length > 600)) return fail(400);
  const { OPENAI_API_KEY, OPENAI_MODEL } = process.env;
  if (!OPENAI_API_KEY || !OPENAI_MODEL) return fail(503);
  if (limited(req.headers['x-vercel-forwarded-for'] || req.socket.remoteAddress, explain)) return fail(429);
  // Automatic captions only get one view. Tour context is for visitor questions.
  let context = explain ? captionInstructions : instructions;
  if (photo && !explain) {
    const project = projects.find(p => p.views.includes(id));
    if (photo.before) context += '\nEarlier view: ' + photo.before;
    if (project.views.length > 1) {
      context += '\n' + project.scope + '\nSeparate photos available in this home tour: ' + project.views.filter(key => key !== id).map(key => jobPhotos[key].label).join(', ') + '.';
    }
    context += '\nAnswer about this selected photo unless asked about another view:\n' + notes;
  }
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + OPENAI_API_KEY.trim(), 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        model: OPENAI_MODEL.trim(), instructions: context, store: false, max_output_tokens: 200,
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
    if (explain) introductions.set(id, reply);
    return res.status(200).json({ reply });
  } catch {
    return fail(502);
  }
};
