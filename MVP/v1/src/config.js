const dotenv = require('dotenv')
dotenv.config()

function parseBool(v, def = false) {
  if (v == null) return def
  const s = String(v).toLowerCase().trim()
  return s === '1' || s === 'true' || s === 'yes' || s === 'on'
}

function arr(v) {
  if (!v) return []
  return String(v)
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
}

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  trustProxy: parseBool(process.env.TRUST_PROXY, false),
  allowedOrigins: arr(process.env.ALLOWED_ORIGINS),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX || 100),
  enablePdf: parseBool(process.env.ENABLE_PDF, true),
  enableOcr: parseBool(process.env.ENABLE_OCR, false),
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 15),
  ai: {
    provider: process.env.AI_PROVIDER || '', // 'openai' | 'azure'
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    azure: {
      endpoint: process.env.AZURE_OPENAI_ENDPOINT || '',
      apiKey: process.env.AZURE_OPENAI_API_KEY || '',
      deployment: process.env.AZURE_OPENAI_DEPLOYMENT || '' // use this as model when provider=azure
    },
    useAiExtraction: parseBool(process.env.USE_AI_EXTRACTION, false),
    useAiAnalysis: parseBool(process.env.USE_AI_ANALYSIS, false),
    maxPromptChars: Number(process.env.AI_MAX_PROMPT_CHARS || 30000),
    timeoutMs: Number(process.env.AI_TIMEOUT_MS || 30000)
  }
}

module.exports = config


