const config = require('../config')

function aiEnabled() {
  if (!config.ai.provider) return false
  if (config.ai.provider === 'openai') return !!config.ai.openaiApiKey
  if (config.ai.provider === 'azure') return !!(config.ai.azure.endpoint && config.ai.azure.apiKey && config.ai.azure.deployment)
  return false
}

function withTimeout(promise, ms) {
  const ctrl = new AbortController()
  const to = setTimeout(() => ctrl.abort(), ms)
  return {
    signal: ctrl.signal,
    done: promise.finally(() => clearTimeout(to))
  }
}

async function callChatJson(messages) {
  const provider = config.ai.provider
  if (provider === 'openai') {
    const { signal, done } = withTimeout(
      fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.ai.openaiApiKey}`
      },
      body: JSON.stringify({
        model: config.ai.model || 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        temperature: 0.2,
        messages
      })
    }), config.ai.timeoutMs)
    const resp = await done
    if (!resp.ok) throw new Error(`OpenAI HTTP ${resp.status}`)
    const data = await resp.json()
    const content = data?.choices?.[0]?.message?.content
    return content
  } else if (provider === 'azure') {
    // Azure OpenAI - use deployment name as model in path
    const url = `${config.ai.azure.endpoint}/openai/deployments/${config.ai.azure.deployment}/chat/completions?api-version=2024-02-15-preview`
    const { signal, done } = withTimeout(
      fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': config.ai.azure.apiKey
      },
      body: JSON.stringify({
        response_format: { type: 'json_object' },
        temperature: 0.2,
        messages
      })
    }), config.ai.timeoutMs)
    const resp = await done
    if (!resp.ok) throw new Error(`Azure OpenAI HTTP ${resp.status}`)
    const data = await resp.json()
    const content = data?.choices?.[0]?.message?.content
    return content
  }
  throw new Error('AI provider not configured')
}

function truncateText(t) {
  if (!t) return ''
  if (t.length <= config.ai.maxPromptChars) return t
  return t.slice(0, config.ai.maxPromptChars)
}

async function enhanceExtraction(rawText) {
  const sys = 'Je bent een NL juridisch assistent. Haal gestructureerde feiten uit contracten. Antwoord uitsluitend met JSON object.'
  const user = `Contracttekst (afgekapt):\n"""${truncateText(rawText)}"""\n\nGeef een JSON met deze velden:\n{\n  "rateAmount": number|null,\n  "rateType": "hour"|"day"|null,\n  "location": "client"|"remote"|"hybrid"|null,\n  "workingHours": "fixed"|"flexible"|null,\n  "substitutability": "allowed"|"restricted"|"forbidden"|null,\n  "duration": {"value": number|null, "unit": "days"|"weeks"|"months"|"years"|"indefinite"}|null,\n  "exclusivity": boolean|null,\n  "otherClientsMentioned": number|null\n}`
  const content = await callChatJson([
    { role: 'system', content: sys },
    { role: 'user', content: user }
  ])
  let data
  try {
    data = JSON.parse(content)
  } catch (e) {
    throw new Error('AI gaf geen geldige JSON terug')
  }
  return data
}

async function analyzeRisk(extracted, answers) {
  const sys = 'Je bent een NL juridisch assistent. Beoordeel risico op schijnzelfstandigheid (0-100) en motiveer per criterium. Antwoord uitsluitend met JSON object.'
  const user = `Gegeven contractfeiten en praktijkantwoorden:\n\ncontract: ${JSON.stringify(extracted)}\nantwoorden: ${JSON.stringify(answers)}\n\nGeef JSON:\n{\n  "score": number,  // 0-100\n  "level": "LOW"|"MEDIUM"|"HIGH",\n  "reasons": string[],\n  "categories": [\n    {"id":"control","label":"Gezag","score":number,"notes":string[]},\n    {"id":"personal","label":"Persoonlijke arbeid","score":number,"notes":string[]},\n    {"id":"pay","label":"Loon","score":number,"notes":string[]},\n    {"id":"entrepreneurship","label":"Ondernemerschap","score":number,"notes":string[]}\n  ]\n}`
  const content = await callChatJson([
    { role: 'system', content: sys },
    { role: 'user', content: user }
  ])
  let data
  try {
    data = JSON.parse(content)
  } catch {
    throw new Error('AI gaf geen geldige JSON terug')
  }
  return data
}

module.exports = { aiEnabled, enhanceExtraction, analyzeRisk }


