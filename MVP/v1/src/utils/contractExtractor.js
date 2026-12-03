const path = require('path')
const config = require('../config')

async function tryPdfParse(buffer) {
  try {
    const pdfParse = require('pdf-parse')
    const data = await pdfParse(buffer)
    return data && data.text ? data.text : ''
  } catch (e) {
    return null
  }
}

async function tryOcr(buffer) {
  try {
    const Tesseract = require('tesseract.js')
    const res = await Tesseract.recognize(buffer, 'nld+eng', { tessjs_create_pdf: '0' })
    return res && res.data && res.data.text ? res.data.text : ''
  } catch (e) {
    return null
  }
}

function normalizeText(t) {
  if (!t) return ''
  return t.replace(/\r/g, '\n').replace(/\t/g, ' ').replace(/[ ]{2,}/g, ' ').trim()
}

function parseRate(text) {
  let amount = null
  let unit = null
  let conf = 0
  const patterns = [
    /(?:€|\bEUR\b|\beuro\b)\s*([0-9]{2,5}(?:[.,][0-9]{1,2})?)\s*(?:per\s*)?(uur|u|dag|d)/i,
    /(uurprijs|dagprijs)\s*(?:€|\bEUR\b|\beuro\b)?\s*([0-9]{2,5}(?:[.,][0-9]{1,2})?)/i
  ]
  for (const p of patterns) {
    const m = text.match(p)
    if (m) {
      if (m[1] && m[2]) {
        amount = parseFloat(String(m[1]).replace(',', '.'))
        const raw = String(m[2]).toLowerCase()
        unit = raw.startsWith('u') ? 'hour' : 'day'
      } else if (m[1] && !m[2]) {
        amount = parseFloat(String(m[2] || m[1]).replace(',', '.'))
        unit = /uurprijs/i.test(m[1]) ? 'hour' : /dagprijs/i.test(m[1]) ? 'day' : null
      }
      conf = 0.9
      break
    }
  }
  if (!unit) {
    if (/per\s+uur|uurprijs|uurtarief/i.test(text)) unit = 'hour'
    if (/per\s+dag|dagprijs|dagtarief/i.test(text)) unit = unit || 'day'
    if (unit) conf = Math.max(conf, 0.5)
  }
  return { rateAmount: amount, rateType: unit, confidence: conf }
}

function parseLocation(text) {
  const t = text.toLowerCase()
  if (/(bij\s+opdrachtgever|op\s+locatie|kantoor\s+van\s+opdrachtgever)/i.test(t)) return { location: 'client', confidence: 0.8 }
  if (/(remote|thuis|thuiswerk|op afstand)/i.test(t)) return { location: 'remote', confidence: 0.7 }
  if (/(hybride|deels op locatie)/i.test(t)) return { location: 'hybrid', confidence: 0.6 }
  return { location: null, confidence: 0 }
}

function parseWorkingHours(text) {
  const t = text.toLowerCase()
  if (/(vaste\s+werktijden|tussen\s+\d{1,2}[:.]?\d{0,2}\s*-\s*\d{1,2}[:.]?\d{0,2}|09[:.]?00\s*t\/m\s*17[:.]?00)/i.test(t)) return { workingHours: 'fixed', confidence: 0.7 }
  if (/(flexibel(e)?\s+werktijden|vrij(e)?\s+indeling)/i.test(t)) return { workingHours: 'flexible', confidence: 0.7 }
  return { workingHours: null, confidence: 0 }
}

function parseSubstitutability(text) {
  const t = text.toLowerCase()
  if (/(mag\s+een\s+vervanger|vervangbaarheid\s+toegestaan|inzet\s+van\s+derden\s+toegestaan)/i.test(t)) return { substitutability: 'allowed', confidence: 0.8 }
  if (/(alleen\s+persoonlijk\s+uitvoeren|persoonlijk\s+verrichten|niet\s+overdraagbaar)/i.test(t)) return { substitutability: 'forbidden', confidence: 0.8 }
  if (/(alleen\s+na\s+toestemming\s+vervanger|in overleg\s+vervanger)/i.test(t)) return { substitutability: 'restricted', confidence: 0.6 }
  return { substitutability: null, confidence: 0 }
}

function parseDuration(text) {
  const units = [
    { re: /(\d{1,2})\s*(maand|maanden)/i, unit: 'months' },
    { re: /(\d{1,2})\s*(week|weken)/i, unit: 'weeks' },
    { re: /(\d{1,3})\s*(dag|dagen)/i, unit: 'days' }
  ]
  for (const u of units) {
    const m = text.match(u.re)
    if (m) return { duration: { value: parseInt(m[1], 10), unit: u.unit }, confidence: 0.7 }
  }
  if (/onbepaalde\s+tijd/i.test(text)) return { duration: { value: null, unit: 'indefinite' }, confidence: 0.6 }
  return { duration: null, confidence: 0 }
}

function parseExclusivity(text) {
  const t = text.toLowerCase()
  if (/(exclusief\s+voor\s+opdrachtgever|geen\s+werk\s+voor\s+anderen)/i.test(t)) return { exclusivity: true, confidence: 0.7 }
  if (/(niet-exclusief|mag\s+voor\s+andere\s+opdrachtgevers)/i.test(t)) return { exclusivity: false, confidence: 0.6 }
  return { exclusivity: null, confidence: 0 }
}

function parseOtherClients(text) {
  const t = text.toLowerCase()
  if (/(meerdere\s+opdrachtgevers|andere\s+opdrachtgevers)/i.test(t)) return { otherClientsMentioned: 2, confidence: 0.5 }
  if (/(enige\s+opdrachtgever|exclusieve\s+relatie)/i.test(t)) return { otherClientsMentioned: 0, confidence: 0.5 }
  return { otherClientsMentioned: null, confidence: 0 }
}

function mergeConf(a, b) {
  return Math.max(a || 0, b || 0)
}

function extractFromText(text) {
  const t = normalizeText(text)
  const rate = parseRate(t)
  const loc = parseLocation(t)
  const wh = parseWorkingHours(t)
  const sub = parseSubstitutability(t)
  const dur = parseDuration(t)
  const exc = parseExclusivity(t)
  const other = parseOtherClients(t)
  const fields = {
    rateAmount: rate.rateAmount || null,
    rateType: rate.rateType || null,
    location: loc.location,
    workingHours: wh.workingHours,
    substitutability: sub.substitutability,
    duration: dur.duration,
    exclusivity: exc.exclusivity,
    otherClientsMentioned: other.otherClientsMentioned
  }
  const confidence = {
    rate: rate.confidence,
    location: loc.confidence,
    workingHours: wh.confidence,
    substitutability: sub.confidence,
    duration: dur.confidence,
    exclusivity: exc.confidence,
    otherClients: other.confidence
  }
  return { fields, confidence }
}

async function extractFromBuffer(buffer, mimetype, filename) {
  const notes = []
  const ext = path.extname(filename || '').toLowerCase()
  let text = ''
  if ((mimetype && mimetype.includes('pdf')) || ext === '.pdf') {
    if (!config.enablePdf) {
      notes.push('PDF extractie uitgeschakeld')
    } else {
      const t = await tryPdfParse(buffer)
      if (t == null) notes.push('pdf-parse niet geïnstalleerd, installeer om PDF te lezen')
      text = t || ''
    }
  } else if (mimetype && mimetype.startsWith('image/')) {
    if (!config.enableOcr) {
      notes.push('OCR uitgeschakeld')
    } else {
      const t = await tryOcr(buffer)
      if (t == null) notes.push('tesseract.js niet geïnstalleerd of taaldata ontbreekt')
      text = t || ''
    }
  } else if ((mimetype && mimetype.includes('text')) || ext === '.txt') {
    text = buffer.toString('utf8')
  } else {
    text = buffer.toString('utf8')
  }
  const normalized = normalizeText(text)
  const { fields, confidence } = extractFromText(normalized)
  const rawPreview = normalized.slice(0, 2000)
  const rawText = normalized.slice(0, config.ai.maxPromptChars)
  return { extracted: fields, confidence, notes, rawPreview, rawText }
}

module.exports = { extractFromBuffer }


