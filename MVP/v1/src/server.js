const path = require('path')
const express = require('express')
const multer = require('multer')
const helmet = require('helmet')
const cors = require('cors')
const compression = require('compression')
const rateLimit = require('express-rate-limit')
const pinoHttp = require('pino-http')
const config = require('./config')
const extractor = require('./utils/contractExtractor')
const riskEngine = require('./utils/riskEngine')
const actionPlan = require('./utils/actionPlan')
const pkg = require('../package.json')
const { answersSchema, extractedSchema } = require('./schemas')
const ai = require('./ai/client')

const app = express()
const allowedMimes = new Set([
  'application/pdf',
  'text/plain',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp'
])
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxUploadMb * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (allowedMimes.has(file.mimetype)) return cb(null, true)
    const ext = path.extname(file.originalname || '').toLowerCase()
    const allowedExt = new Set(['.pdf', '.txt', '.png', '.jpg', '.jpeg', '.webp'])
    if (allowedExt.has(ext)) return cb(null, true)
    cb(new Error('Bestandstype niet toegestaan'))
  }
})

app.set('trust proxy', config.trustProxy)

app.use(helmet({ contentSecurityPolicy: false }))
app.use(compression())
app.use(
  pinoHttp({
    genReqId: (req) => req.headers['x-request-id'] || undefined,
    customLogLevel: function (res, err) {
      if (res.statusCode >= 500 || err) return 'error'
      if (res.statusCode >= 400) return 'warn'
      return 'info'
    }
  })
)

if (config.allowedOrigins.length > 0) {
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true)
        if (config.allowedOrigins.includes(origin)) return cb(null, true)
        return cb(new Error('Niet toegestaan door CORS'))
      }
    })
  )
} else {
  app.use(cors())
}

app.use(
  rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false
  })
)

app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, '..', 'public')))

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    name: pkg.name,
    version: pkg.version,
    env: config.nodeEnv,
    ai: {
      enabled: ai.aiEnabled(),
      provider: config.ai.provider || null,
      useAiExtraction: config.ai.useAiExtraction,
      useAiAnalysis: config.ai.useAiAnalysis
    }
  })
})

app.post('/api/contract-extract', upload.single('contract'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Geen bestand ontvangen' })
    const { buffer, mimetype, originalname } = req.file
    const result = await extractor.extractFromBuffer(buffer, mimetype, originalname)
    if (config.ai.useAiExtraction && ai.aiEnabled() && result.rawText) {
      try {
        const refined = await ai.enhanceExtraction(result.rawText)
        result.extracted = { ...result.extracted, ...refined }
        result.notes = [...(result.notes || []), 'AI extractie toegepast']
      } catch (e) {
        req.log && req.log.warn({ err: e }, 'AI extractie mislukt')
        result.notes = [...(result.notes || []), 'AI extractie mislukt']
      }
    }
    res.json(result)
  } catch (e) {
    res.status(500).json({ error: 'Extractie mislukt', detail: String(e && e.message ? e.message : e) })
  }
})

app.post('/api/analyze', async (req, res) => {
  try {
    const { extracted, answers } = req.body || {}
    const a = answersSchema.safeParse(answers)
    if (!a.success) return res.status(400).json({ error: 'Ongeldige antwoorden', detail: a.error.issues })
    const e = extractedSchema.safeParse(extracted || {})
    if (!e.success) return res.status(400).json({ error: 'Ongeldige contractdata', detail: e.error.issues })
    const analysis = riskEngine.computeRisk(e.data || {}, a.data)
    const plan = actionPlan.generate(analysis)
    res.json({ analysis, plan })
  } catch (e) {
    res.status(500).json({ error: 'Analyse mislukt', detail: String(e && e.message ? e.message : e) })
  }
})

app.post('/api/ai/analyze', async (req, res) => {
  try {
    if (!config.ai.useAiAnalysis || !ai.aiEnabled()) return res.status(400).json({ error: 'AI analyse niet ingeschakeld' })
    const { extracted, answers } = req.body || {}
    const a = answersSchema.safeParse(answers)
    if (!a.success) return res.status(400).json({ error: 'Ongeldige antwoorden', detail: a.error.issues })
    const e = extractedSchema.safeParse(extracted || {})
    if (!e.success) return res.status(400).json({ error: 'Ongeldige contractdata', detail: e.error.issues })
    const aiResult = await ai.analyzeRisk(e.data || {}, a.data)
    res.json({ ai: aiResult })
  } catch (e) {
    res.status(500).json({ error: 'AI analyse mislukt', detail: String(e && e.message ? e.message : e) })
  }
})

app.use((req, res) => {
  res.status(404).json({ error: 'Niet gevonden' })
})

app.use((err, req, res, next) => {
  req.log && req.log.error({ err }, 'Unhandled error')
  const code = res.headersSent ? 500 : err.status || 500
  res.status(code).json({ error: 'Serverfout', detail: config.nodeEnv === 'development' ? String(err.message || err) : undefined })
})

const port = process.env.PORT || 3000
app.listen(port, () => {
  console.log(`MVP gestart op http://localhost:${port}`)
})


