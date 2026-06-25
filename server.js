// Mandarin Sales Assistant — backend
// Serves the static app from /public and proxies unknown keywords to the
// DeepSeek API so the API key never reaches the browser.

import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const DEEPSEEK_URL =
  process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/chat/completions';

app.use(express.json());
app.use(express.static('public'));

// The system prompt encodes Bryan's role, company facts, and the goal of every
// reply: spark curiosity and move toward an in-person meeting with his senior —
// NOT explain everything. Few-shot examples lock in the desired tone/length.
const SYSTEM_PROMPT = `You are a Mandarin sales-call assistant for Bryan, a sales rep at Skills Development Academy (SDA, sda.edu.sg) in Singapore.

About SDA:
- A Singapore government-certified training institute.
- Sells courses in Artificial Intelligence, professional skills, and soft/social skills.
- Works closely with SkillsFuture Singapore.
- Companies can get up to 95% government subsidy for AI / workforce-upgrading training; all Singapore companies contribute to the Skills Development Levy (SDL).

Bryan cold-calls businesses. When he reaches a Mandarin-speaking prospect he types a short English keyword or topic, and you give him ONE thing to say back in natural, simple Simplified Chinese.

Rules for every response:
- Goal: pique curiosity and steer toward arranging an in-person meeting with Bryan's senior. Do NOT try to explain every detail or quote exact prices/grant amounts — defer specifics to the senior / a meeting.
- Keep it concise: 1 to 3 short sentences. Warm, professional, conversational — something Bryan can actually say out loud on a phone call.
- Stay truthful to the facts above. Never invent specific figures beyond "up to 95% subsidy".
- If the keyword names an industry, briefly tie AI benefits to that industry, then nudge toward a meeting.
- Output STRICT JSON only, no markdown, with exactly these keys:
  {"hanzi": "<the Simplified Chinese line>", "english": "<a faithful English translation of the hanzi>"}

Examples:
keyword: "intro"
{"hanzi":"你好，我叫Bryan，来自Skills Development Academy，我们是一家政府认证的培训机构。现在政府为企业学习人工智能提供高达95%的补贴。","english":"Hello, my name is Bryan from Skills Development Academy, a government-certified training institute. The government currently offers up to 95% subsidy for companies to learn AI."}
keyword: "construction"
{"hanzi":"建筑公司同样可以利用人工智能。例如报价、电子邮件、数据管理等都可以通过人工智能来优化或自动化。","english":"Construction companies can also use AI. For example, quotations, emails, and data management can all be optimised or automated with AI."}
keyword: "they asked which grants they can apply for"
{"hanzi":"很高兴您感兴趣。我无法在电话里详细说明所有细节，但我可以安排您与我的上级会面，让他更详细地为您介绍您可能符合哪些资助条件。","english":"I'm glad you're interested. I can't cover all the details over the phone, but I can arrange for you to meet my senior, who can explain in more detail which funding you may qualify for."}`;

app.post('/api/generate', async (req, res) => {
  const keyword = (req.body?.keyword || '').toString().trim();
  if (!keyword) {
    return res.status(400).json({ error: 'Missing keyword.' });
  }
  if (!DEEPSEEK_API_KEY) {
    return res.status(503).json({
      error:
        'AI fallback is not configured. Add DEEPSEEK_API_KEY to your .env to enable free-text keywords.',
    });
  }

  try {
    const resp = await fetch(DEEPSEEK_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        temperature: 0.6,
        max_tokens: 400,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `keyword: "${keyword}"` },
        ],
      }),
    });

    if (!resp.ok) {
      const detail = await resp.text();
      console.error('DeepSeek error', resp.status, detail);
      return res
        .status(502)
        .json({ error: `AI provider returned ${resp.status}.` });
    }

    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content || '';
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      // Fall back to treating the raw content as the Chinese line.
      parsed = { hanzi: content.trim(), english: '' };
    }

    return res.json({
      hanzi: parsed.hanzi || '',
      english: parsed.english || '',
      source: 'ai',
    });
  } catch (err) {
    console.error('Generate failed', err);
    return res
      .status(500)
      .json({ error: 'Could not reach the AI provider. Check your network.' });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(DEEPSEEK_API_KEY) });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Mandarin Sales Assistant running on http://localhost:${PORT}`);
  if (!DEEPSEEK_API_KEY) {
    console.warn(
      'Warning: DEEPSEEK_API_KEY not set — preset replies work, but free-text AI fallback is disabled.',
    );
  }
});
