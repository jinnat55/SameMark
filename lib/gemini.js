// Server only. The AI explains a likely cause and drafts wording; it never marks anything.
export async function geminiJson(parts, schema) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw Object.assign(new Error('The wording helper is not switched on. You can still write the new wording yourself.'), { status: 503 });
  const models = [process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite', 'gemini-3.8-flash'];
  for (const [i, model] of models.entries()) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', responseSchema: schema, thinkingConfig: { thinkingLevel: 'low' } } }),
        signal: AbortSignal.timeout(i ? 25000 : 15000),
      });
      if (!r.ok) { console.error('gemini', model, r.status); continue; }
      const data = await r.json();
      return JSON.parse(data.candidates[0].content.parts.map((p) => p.text || '').join(''));
    } catch (e) { console.error('gemini', model, e.message); }
  }
  throw Object.assign(new Error('The wording helper is busy. Try again, or write the new wording yourself.'), { status: 502 });
}
