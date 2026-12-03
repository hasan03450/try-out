function generate(analysis) {
  const level = analysis.level
  let status = ''
  let summary = ''
  let steps = []
  if (level === 'LOW') {
    status = 'LAAG RISICO'
    summary = 'Je zit goed. Blijf aandacht houden voor zelfstandige kenmerken.'
    steps = [
      'Leg substitutiemogelijkheid expliciet vast',
      'Bevestig facturatie met BTW en eigen algemene voorwaarden',
      'Beperk locatie- en tijdsgebonden afspraken'
    ]
  } else if (level === 'MEDIUM') {
    status = 'MIDDEN RISICO'
    summary = 'Er zijn aandachtspunten die je risico verhogen.'
    steps = [
      'Vervang “uurtarief” door prijs per resultaat waar mogelijk',
      'Voeg clausule toe die vervanging toestaat',
      'Maak werktijden en locatie flexibel of resultaatgericht'
    ]
  } else {
    status = 'HOOG RISICO'
    summary = 'Urgent: meerdere signalen wijzen op verkapt dienstverband.'
    steps = [
      'Heronderhandel betaling op basis van deliverables',
      'Schrap exclusiviteits- en persoonlijke arbeidsverplichting',
      'Documenteer meerdere opdrachtgevers en marketingactiviteiten'
    ]
  }
  const templates = {
    verzoekVervangingsclausule:
      'Beste [naam],\nOm onze samenwerking in lijn te brengen met zelfstandige inzet, wil ik graag opnemen dat vervanging is toegestaan bij gelijkwaardige kwalificaties en na tijdige afstemming. Kunnen we dit opnemen in de overeenkomst?\nGroet,\n[naam]',
    verzoekResultaatInPlaatsVanUur:
      'Beste [naam],\nTer verduidelijking van de scope stel ik voor om de vergoeding te koppelen aan concrete deliverables in plaats van uren. Zo borgen we resultaatgerichte samenwerking.\nGroet,\n[naam]',
    verzoekFlexibeleWerktijden:
      'Beste [naam],\nIk stel voor de werktijden als flexibel te formuleren, met focus op deadlines en afstemming, zodat de uitvoering zelfstandig blijft.\nGroet,\n[naam]'
  }
  const checklist = [
    'KVK en BTW-nummer actief',
    'Eigen website/portfolio en marketing',
    'Meerdere opdrachtgevers aantoonbaar',
    'Vervangingsclausule aanwezig',
    'Betaling gekoppeld aan resultaat waar mogelijk',
    'Geen vaste werktijden of leidinggevenden in contract'
  ]
  const resources = [
    { label: 'Belastingdienst – Werk en inkomen', url: 'https://www.belastingdienst.nl' },
    { label: 'KVK – ZZP en ondernemerschap', url: 'https://www.kvk.nl' }
  ]
  return { status, summary, steps, templates, checklist, resources }
}

module.exports = { generate }


