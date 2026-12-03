function boolScore(v, whenTrue, whenFalse) {
  if (v === true) return whenTrue
  if (v === false) return whenFalse
  return (whenTrue + whenFalse) / 2
}

function clamp(n) {
  if (n < 0) return 0
  if (n > 100) return 100
  return Math.round(n)
}

function computeControl(answers, extracted) {
  let total = 0
  const breakdown = []
  let weightSum = 0
  const whoSets = answers?.gezag?.wieBepaaltWerktijden || null
  let s1 = 50
  if (whoSets === 'opdrachtgever') s1 = 90
  else if (whoSets === 'samen') s1 = 60
  else if (whoSets === 'zelf') s1 = 20
  breakdown.push({ id: 'whoSetsSchedule', label: 'Wie bepaalt je werktijden', score: s1, weight: 0.35 })
  total += s1 * 0.35
  weightSum += 0.35
  const canRefuse = answers?.gezag?.kunJeOpdrachtenWeigeren
  const s2 = boolScore(canRefuse === false, 85, 25)
  breakdown.push({ id: 'canRefuse', label: 'Kun je opdrachten weigeren', score: s2, weight: 0.25 })
  total += s2 * 0.25
  weightSum += 0.25
  const supervisor = answers?.gezag?.moetJeRapporteren
  const s3 = boolScore(supervisor === true, 80, 30)
  breakdown.push({ id: 'supervisor', label: 'Moet je rapporteren aan leidinggevende', score: s3, weight: 0.2 })
  total += s3 * 0.2
  weightSum += 0.2
  if (extracted?.workingHours === 'fixed') {
    breakdown.push({ id: 'contractFixedHours', label: 'Contract: vaste werktijden', score: 75, weight: 0.2 })
    total += 75 * 0.2
    weightSum += 0.2
  } else if (extracted?.workingHours === 'flexible') {
    breakdown.push({ id: 'contractFlexibleHours', label: 'Contract: flexibele werktijden', score: 30, weight: 0.2 })
    total += 30 * 0.2
    weightSum += 0.2
  }
  const score = clamp(total / weightSum)
  return { score, breakdown }
}

function computePersonal(answers, extracted) {
  let total = 0
  const breakdown = []
  let weightSum = 0
  const canSub = answers?.persoonlijkeArbeid?.magUitbesteden
  const s1 = boolScore(canSub === false, 85, 25)
  breakdown.push({ id: 'canSubstitute', label: 'Mag je het werk uitbesteden', score: s1, weight: 0.35 })
  total += s1 * 0.35
  weightSum += 0.35
  const ownTools = answers?.persoonlijkeArbeid?.eigenTools
  const s2 = boolScore(ownTools === false, 70, 30)
  breakdown.push({ id: 'ownTools', label: 'Heb je eigen tools/apparatuur', score: s2, weight: 0.25 })
  total += s2 * 0.25
  weightSum += 0.25
  const workLoc = answers?.persoonlijkeArbeid?.werkLocatie
  let s3 = 50
  if (workLoc === 'bij_opdrachtgever') s3 = 80
  else if (workLoc === 'hybride') s3 = 55
  else if (workLoc === 'remote') s3 = 30
  breakdown.push({ id: 'workLocation', label: 'Werk je op locatie van opdrachtgever', score: s3, weight: 0.25 })
  total += s3 * 0.25
  weightSum += 0.25
  if (extracted?.substitutability === 'forbidden') {
    breakdown.push({ id: 'contractNoSubstitute', label: 'Contract: geen vervanger toegestaan', score: 90, weight: 0.15 })
    total += 90 * 0.15
    weightSum += 0.15
  } else if (extracted?.substitutability === 'allowed') {
    breakdown.push({ id: 'contractSubstituteAllowed', label: 'Contract: vervanger toegestaan', score: 25, weight: 0.15 })
    total += 25 * 0.15
    weightSum += 0.15
  } else if (extracted?.substitutability === 'restricted') {
    breakdown.push({ id: 'contractSubstituteRestricted', label: 'Contract: vervanger met toestemming', score: 60, weight: 0.15 })
    total += 60 * 0.15
    weightSum += 0.15
  }
  const score = clamp(total / weightSum)
  return { score, breakdown }
}

function computePay(answers, extracted) {
  let total = 0
  const breakdown = []
  let weightSum = 0
  const payBasis = answers?.loon?.betalingBasis
  let s1 = 50
  if (payBasis === 'uur') s1 = 80
  else if (payBasis === 'dag') s1 = 70
  else if (payBasis === 'resultaat') s1 = 30
  breakdown.push({ id: 'payBasis', label: 'Betaling per uur/dag/resultaat', score: s1, weight: 0.45 })
  total += s1 * 0.45
  weightSum += 0.45
  const ownRates = answers?.loon?.eigenPrijzen
  const s2 = boolScore(ownRates === false, 70, 30)
  breakdown.push({ id: 'ownRates', label: 'Eigen prijzen onderhandeld', score: s2, weight: 0.25 })
  total += s2 * 0.25
  weightSum += 0.25
  const vat = answers?.loon?.factuurBTW
  const s3 = boolScore(vat === false, 65, 25)
  breakdown.push({ id: 'invoiceVAT', label: 'Factuur met BTW', score: s3, weight: 0.2 })
  total += s3 * 0.2
  weightSum += 0.2
  if (extracted?.rateType === 'hour') {
    breakdown.push({ id: 'contractHourRate', label: 'Contract: uurtarief', score: 75, weight: 0.1 })
    total += 75 * 0.1
    weightSum += 0.1
  } else if (extracted?.rateType === 'day') {
    breakdown.push({ id: 'contractDayRate', label: 'Contract: dagtarief', score: 65, weight: 0.1 })
    total += 65 * 0.1
    weightSum += 0.1
  }
  const score = clamp(total / weightSum)
  return { score, breakdown }
}

function computeEntrepreneurship(answers, extracted) {
  let total = 0
  const breakdown = []
  let weightSum = 0
  const multi = answers?.ondernemerschap?.meerdereOpdrachtgevers
  const s1 = boolScore(multi === false, 75, 25)
  breakdown.push({ id: 'multipleClients', label: 'Heb je meerdere opdrachtgevers', score: s1, weight: 0.4 })
  total += s1 * 0.4
  weightSum += 0.4
  const site = answers?.ondernemerschap?.eigenWebsiteMarketing
  const s2 = boolScore(site === false, 60, 30)
  breakdown.push({ id: 'marketing', label: 'Eigen website/marketing', score: s2, weight: 0.2 })
  total += s2 * 0.2
  weightSum += 0.2
  const kvk = answers?.ondernemerschap?.kvk
  const s3 = boolScore(kvk === false, 70, 20)
  breakdown.push({ id: 'kvk', label: 'KVK ingeschreven', score: s3, weight: 0.2 })
  total += s3 * 0.2
  weightSum += 0.2
  const btw = answers?.ondernemerschap?.btwNummer
  const s4 = boolScore(btw === false, 60, 25)
  breakdown.push({ id: 'btw', label: 'BTW nummer', score: s4, weight: 0.2 })
  total += s4 * 0.2
  weightSum += 0.2
  if (extracted?.exclusivity === true) {
    breakdown.push({ id: 'contractExclusivity', label: 'Contract: exclusiviteit', score: 85, weight: 0.2 })
    total += 85 * 0.2
    weightSum += 0.2
  }
  const score = clamp(total / weightSum)
  return { score, breakdown }
}

function computeRisk(extracted, answers) {
  const control = computeControl(answers, extracted || {})
  const personal = computePersonal(answers, extracted || {})
  const pay = computePay(answers, extracted || {})
  const entre = computeEntrepreneurship(answers, extracted || {})
  const weights = { control: 0.35, personal: 0.25, pay: 0.2, entrepreneurship: 0.2 }
  const score = clamp(
    control.score * weights.control +
      personal.score * weights.personal +
      pay.score * weights.pay +
      entre.score * weights.entrepreneurship
  )
  let level = 'LOW'
  if (score >= 70) level = 'HIGH'
  else if (score >= 30) level = 'MEDIUM'
  const breakdown = [
    { id: 'control', label: 'Gezag', score: control.score, weight: weights.control, items: control.breakdown },
    { id: 'personal', label: 'Persoonlijke arbeid', score: personal.score, weight: weights.personal, items: personal.breakdown },
    { id: 'pay', label: 'Loon', score: pay.score, weight: weights.pay, items: pay.breakdown },
    { id: 'entrepreneurship', label: 'Ondernemerschap', score: entre.score, weight: weights.entrepreneurship, items: entre.breakdown }
  ]
  return { score, level, breakdown }
}

module.exports = { computeRisk }


