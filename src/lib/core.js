// Pure logic shared by the browser (src/main.js) and the static build (scripts/site-plugin.js).
// Nothing in here touches the DOM or Node APIs.

// ─── Basics ──────────────────────────────────────────────────────────────────
export function slugify(text) {
  return String(text).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+$/, '')
}

// id -> URL slug, unique even if two titles slugify alike
export function opportunitySlugs(opps) {
  const used = new Set()
  const out = new Map()
  opps.forEach(o => {
    let s = slugify(o.title)
    if (used.has(s)) s += '-' + o.id
    used.add(s)
    out.set(o.id, s)
  })
  return out
}

export function fmtAmount(a) {
  if (!a) return ''
  if (a >= 1e9) return '$' + +(a / 1e9).toFixed(1) + 'B'
  if (a >= 1e6) return '$' + +(a / 1e6).toFixed(1) + 'M'
  if (a >= 1e3) return '$' + +(a / 1e3).toFixed(a % 1000 && a < 1e4 ? 1 : 0) + 'K'
  return '$' + a
}

// ─── Deadlines ───────────────────────────────────────────────────────────────
const ISO = /^\d{4}-\d{2}-\d{2}/
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function todayISO(now = new Date()) {
  const p = n => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`
}
export function hasDate(o) { return ISO.test(String(o.deadline || '')) }
export function isRolling(o) { return /rolling|continuous/i.test(String(o.deadline || '')) }
export function isOpen(o, today) { return !hasDate(o) || o.deadline.slice(0, 10) >= today }
export function fmtDate(iso) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}
export function daysLeft(iso, today) {
  return Math.round((Date.parse(iso.slice(0, 10)) - Date.parse(today)) / 864e5)
}
export function fmtMonth(ym) {
  const [y, m] = String(ym).split('-').map(Number)
  return `${MONTHS[m - 1]} ${y}`
}

export function freshness(o, today) {
  if (!o.lastVerified) return { kind: 'stale', label: 'Not recently verified' }
  const checked = `Checked ${fmtMonth(o.lastVerified)}`
  if (isRolling(o)) return { kind: 'rolling', label: `Rolling Deadline • ${checked}` }
  if (!isOpen(o, today)) return { kind: 'stale', label: 'Deadline passed' }
  return { kind: 'open', label: `Verified Open • ${checked}` }
}

// ─── Geography (derived from the free-text `location` field) ─────────────────
export const STATES = Object.freeze({
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut',
  DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois',
  IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
  MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana',
  NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York',
  NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania',
  RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah',
  VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming'
})

export function geography(location) {
  const loc = String(location || '')
  if (/^global/i.test(loc)) return { scope: 'global' }
  const city = /^([A-Z][A-Za-z .]+), ([A-Z]{2})\b/.exec(loc)
  if (city && STATES[city[2]]) return { scope: 'city', city: city[1], states: [city[2]] }
  const region = /^(.+?) region\b/i.exec(loc)
  if (region) return { scope: 'region', name: region[1] }
  const listed = (loc.match(/\b[A-Z]{2}\b/g) || []).filter(c => STATES[c])
  if (listed.length) return { scope: 'states', states: listed }
  const named = Object.keys(STATES).filter(c => loc === STATES[c])
  if (named.length) return { scope: 'states', states: named }
  if (/united states|national|\bU\.?S\.?\b/i.test(loc)) return { scope: 'us' }
  return { scope: 'unknown' }
}

export function placeName(place) {
  if (place === 'us') return 'the United States'
  if (place === 'intl') return 'countries outside the U.S.'
  return STATES[place] || ''
}

// 'yes' | 'local' (one city in that state) | 'region' (needs checking) | 'no'
export function placeMatch(o, place) {
  if (!place) return 'yes'
  const g = geography(o.location)
  if (g.scope === 'global') return 'yes'
  if (place === 'intl') return 'no'
  if (place === 'us') return g.scope === 'unknown' ? 'no' : 'yes'
  if (g.scope === 'us') return 'yes'
  if (g.scope === 'region') return 'region'
  if (g.states && g.states.includes(place)) return g.scope === 'city' ? 'local' : 'yes'
  return 'no'
}

// ─── Who can apply ───────────────────────────────────────────────────────────
export const APPLICANTS = Object.freeze([
  { key: 'nonprofit', label: '501(c)(3) Nonprofit', accepts: ['501(c)(3)'] },
  { key: 'researcher', label: 'Researcher', accepts: ['Researcher', 'Higher Education'] },
  { key: 'fiscal-sponsor', label: 'Fiscal Sponsor', accepts: ['Fiscal Sponsor'] },
  { key: 'startup', label: 'Startup', accepts: ['Social Enterprise', 'For-profit'] },
  { key: 'school', label: 'School', accepts: ['School'] },
  { key: 'government', label: 'Government agency', accepts: ['Government'] },
  { key: 'tribal', label: 'Tribal organization', accepts: ['Tribal'] },
  { key: 'community-group', label: 'Community group', accepts: ['Community Group'] }
])
export function applicant(key) { return APPLICANTS.find(a => a.key === key) }

// 'yes' | 'confirm' (not stated either way) | 'no'
export function eligibilityMatch(o, who) {
  const a = applicant(who)
  if (!a) return 'yes'
  const list = o.eligibility || []
  const excluded = o.notEligible || []
  if (a.accepts.some(x => list.includes(x))) return 'yes'
  if (excluded.some(x => a.accepts.includes(x))) return 'no'
  if (!list.length) return 'confirm'
  // Funders rarely say whether fiscally sponsored projects may apply: worth asking a 501(c)(3)-eligible funder
  if (who === 'fiscal-sponsor' && list.includes('501(c)(3)')) return 'confirm'
  return 'no'
}

// ─── Grant size ──────────────────────────────────────────────────────────────
export const SIZES = Object.freeze([
  { key: 'u50', label: 'Under $50K', min: 0, max: 49999 },
  { key: '50-250', label: '$50K – $250K', min: 50000, max: 250000 },
  { key: '250-1m', label: '$250K – $1M', min: 250001, max: 1000000 },
  { key: 'o1m', label: 'Over $1M', min: 1000001, max: Infinity }
])
export function sizeRange(f) {
  const s = SIZES.find(x => x.key === f.size)
  if (s) return { min: s.min, max: s.max }
  if (f.sizeMin || f.sizeMax) return { min: f.sizeMin || 0, max: f.sizeMax || Infinity }
  return null
}

// ─── Filtering ───────────────────────────────────────────────────────────────
export const EMPTY_FILTERS = Object.freeze({ cause: '', place: '', who: '', size: '', sizeMin: 0, sizeMax: 0, status: '', keywords: [] })

function searchText(o, causeNames) {
  return [o.title, o.org, o.desc, o.location, causeNames[o.cause] || o.cause].join(' ').toLowerCase()
}
const stem = w => w.replace(/(ies)$/, 'y').replace(/(?<!s)s$/, '')

// Returns { matches, confirm, unknownSize }. `confirm` = funders that do not say whether this applicant type may apply.
export function filterOpportunities(opps, filters, today, causeNames = {}) {
  const f = { ...EMPTY_FILTERS, ...filters }
  const range = sizeRange(f)
  const words = (f.keywords || []).map(stem)
  const matches = []
  const confirm = []
  let unknownSize = 0
  for (const o of opps) {
    if (!isOpen(o, today)) continue
    if (f.cause && o.cause !== f.cause) continue
    if (placeMatch(o, f.place) === 'no') continue
    if (f.status === 'rolling' && !isRolling(o)) continue
    if (f.status === 'dated' && !hasDate(o)) continue
    const who = eligibilityMatch(o, f.who)
    if (who === 'no') continue
    let score = 0
    if (words.length) {
      const text = searchText(o, causeNames)
      score = words.filter(w => text.includes(w)).length
      // With no recognised filter, the words themselves must match something
      if (!score && !(f.cause || f.place || f.who || range || f.status)) continue
    }
    if (range) {
      if (!o.amount) { unknownSize++; continue }
      if (o.amount < range.min || o.amount > range.max) continue
    }
    ;(who === 'confirm' ? confirm : matches).push({ o, score })
  }
  const order = (a, b) => b.score - a.score ||
    (hasDate(a.o) ? a.o.deadline : '9999').localeCompare(hasDate(b.o) ? b.o.deadline : '9999') ||
    a.o.title.localeCompare(b.o.title)
  return { matches: matches.sort(order).map(x => x.o), confirm: confirm.sort(order).map(x => x.o), unknownSize }
}

// ─── Voice / typed query → filters ───────────────────────────────────────────
// Extra phrases people actually say, beyond the official cause names in causes.json
const CAUSE_SYNONYMS = {
  'affordable-housing': ['housing'], 'global-health': ['global health'], 'food-security': ['food', 'hunger', 'food bank', 'food pantry'],
  'tech-for-good': ['technology', 'artificial intelligence', 'tech'], 'mental-health': ['mental health', 'depression', 'anxiety', 'behavioral health'],
  education: ['education', 'tutoring'], 'arts-culture': ['arts', 'art', 'culture'], neurodevelopmental: ['autism', 'adhd', 'neurodevelopmental', 'neurodiversity'],
  disabilities: ['disability', 'disabilities', 'disabled'], 'aging-older-adults': ['seniors', 'aging', 'older adults', 'elderly'],
  'animal-welfare': ['animals', 'pets', 'animal shelter'], 'climate-resilience': ['climate'], 'community-development': ['economic development', 'community development'],
  'digital-equity': ['digital equity', 'digital inclusion', 'broadband', 'digital literacy', 'digital divide'], 'early-childhood': ['early childhood', 'preschool', 'child care', 'childcare'],
  'environmental-conservation': ['environment', 'environmental', 'conservation', 'wildlife', 'habitat'], 'k12-stem': ['stem', 'science teacher', 'science teachers'],
  'military-veterans': ['veterans', 'veteran', 'military'], 'music-performing-arts': ['music', 'theater', 'theatre', 'dance'],
  'national-service': ['americorps', 'volunteer', 'volunteering', 'national service'], 'native-american': ['native american', 'tribal youth', 'indigenous', 'native youth'],
  'water-quality': ['water', 'watershed'], 'womens-health': ["women's health", 'womens health', 'maternal'], 'workforce-development': ['workforce', 'job training', 'apprenticeship', 'apprentice'],
  'youth-development': ['youth', 'mentoring', 'after school'], 'opioid-substance-use': ['opioid', 'addiction', 'substance use'], homelessness: ['homeless'],
  'disaster-relief': ['disaster', 'emergency relief'], journalism: ['journalism', 'local news'], 'libraries-museums': ['library', 'libraries', 'museum', 'museums'],
  'science-research': ['science research'], 'historic-preservation': ['historic', 'preservation']
}
const STOP = new Set(('a an and are around at be by can center charity company could do does find for from fund funded funder funders funding get give gives grant grants group have help i im in is it ' +
  'looking me money my near need needs of on or our organisation organization organizations over please program programs project projects seeking show some support that the their them there these to ' +
  'us want we what where which who with would you your under least most than more less up about into foundation foundations apply applying application open deadline deadlines rolling').split(' '))
const WORD_NUMBERS = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, ten: 10, twenty: 20, 'twenty five': 25, fifty: 50, hundred: 100, 'a hundred': 100, 'one hundred': 100, 'half a': 0.5 }
const UNIT = { k: 1e3, thousand: 1e3, grand: 1e3, m: 1e6, million: 1e6 }

export function parseQuery(query, causes) {
  let q = ' ' + String(query || '').toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' ').trim() + ' '
  const out = { ...EMPTY_FILTERS, keywords: [], individual: false }
  const take = re => { const m = re.exec(q); if (m) q = q.slice(0, m.index) + ' ' + q.slice(m.index + m[0].length); return m }
  const word = p => new RegExp(`(?<![a-z0-9])(?:${p})(?![a-z0-9])`, 'i')
  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

  // Who can apply (first, so "501(c)(3)" is not read as money)
  if (take(word("fiscal(?:ly)?[ -]sponsor(?:ed|ship)?(?: project| organization)?"))) out.who = 'fiscal-sponsor'
  if (take(/501\s*\(?\s*c\s*\)?\s*\(?\s*3\s*\)?s?/i) && !out.who) out.who = 'nonprofit'
  if (take(word('non-?profits?|charit(?:y|ies)')) && !out.who) out.who = 'nonprofit'
  if (take(word('researchers?|professors?|faculty|scientists?|principal investigators?')) && !out.who) out.who = 'researcher'
  if (take(word('start-?ups?|social enterprises?|small business(?:es)?')) && !out.who) out.who = 'startup'
  if (take(word('tribes?|tribal (?:government|organization)s?')) && !out.who) out.who = 'tribal'
  if (take(word('(?:for )?(?:my |our )?schools?')) && !out.who) out.who = 'school'
  if (take(word('individuals?|myself|personal grants?|for me'))) out.individual = true

  // Deadline status
  if (take(word('rolling(?: deadlines?)?|no deadline|any ?time'))) out.status = 'rolling'

  // Grant size: "under $50,000", "at least 100k", "a million dollars"
  const words = Object.keys(WORD_NUMBERS).sort((a, b) => b.length - a.length).join('|')
  const money = new RegExp(`(?<![a-z0-9])(under|below|less than|up to|at most|over|above|more than|at least|around|about)?\\s*(\\$)?\\s*(\\d[\\d,]*(?:\\.\\d+)?|(?:${words})(?= (?:hundred )?(?:thousand|million|grand)))\\s*(hundred thousand|thousand|million|grand|k|m)?(?![a-z0-9])(\\s*dollars?)?`, 'i')
  const m = money.exec(q)
  if (m) {
    const [, how, dollar, num, unit, dollars] = m
    let value = WORD_NUMBERS[num] ?? Number(num.replace(/,/g, ''))
    if (unit === 'hundred thousand') value *= 1e5
    else if (unit) value *= UNIT[unit]
    // A bare year like 2027 is not money
    if (dollar || unit || dollars || value >= 5000) {
      if (/under|below|less|up to|at most/.test(how || '')) out.sizeMax = value
      else if (/around|about/.test(how || '')) { out.sizeMin = value * 0.5; out.sizeMax = value * 2 }
      else out.sizeMin = value
      q = q.slice(0, m.index) + ' ' + q.slice(m.index + m[0].length)
    }
  }

  // Cause area: longest phrase wins
  const phrases = []
  causes.forEach(c => {
    phrases.push([c.name.toLowerCase(), c.slug])
    ;(CAUSE_SYNONYMS[c.slug] || []).forEach(s => phrases.push([s, c.slug]))
  })
  phrases.sort((a, b) => b[0].length - a[0].length)
  for (const [phrase, slug] of phrases) {
    if (take(word(escapeRe(phrase)))) { out.cause = slug; break }
  }

  // Where
  const places = Object.entries(STATES).map(([code, name]) => [name.toLowerCase(), code])
    .concat([['washington dc', 'DC'], ['washington d.c.', 'DC'], ['seattle', 'WA'], ['minneapolis', 'MN']])
    .sort((a, b) => b[0].length - a[0].length)
  for (const [name, code] of places) {
    if (take(word(escapeRe(name)))) { out.place = code; break }
  }
  if (!out.place && take(word('international(?:ly)?|global(?:ly)?|worldwide|overseas|outside the (?:us|u\\.s\\.|united states)'))) out.place = 'intl'
  if (!out.place && take(word('united states|usa|u\\.s\\.a?\\.?|nationwide|national|in the us'))) out.place = 'us'

  out.keywords = q.split(/[^a-z0-9']+/).filter(w => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w))
  return out
}

// ─── "Why You Might Match" ───────────────────────────────────────────────────
// Every bullet is built from fields on the record compared with what the visitor asked for.
export function whyYouMightMatch(o, ctx, causeNames, today) {
  const cause = causeNames[o.cause] || o.cause
  const chosen = []
  const other = []

  if (ctx.cause && ctx.cause === o.cause) chosen.push(`It funds ${cause}, the cause area you are looking at.`)
  else other.push(`Cause area: ${cause}.`)

  const where = ctx.place ? placeMatch(o, ctx.place) : ''
  const g = geography(o.location)
  if (where === 'yes') chosen.push(g.scope === 'global' ? `Its listed area is global, which includes ${placeName(ctx.place)}.` : `Where it funds (${o.location}) includes ${placeName(ctx.place)}.`)
  else if (where === 'local') chosen.push(`It funds only in ${g.city}, ${STATES[g.states[0]]}.`)
  else if (where === 'region') chosen.push(`It funds the ${g.name} region: confirm ${placeName(ctx.place)} is covered.`)

  const who = applicant(ctx.who)
  if (who && eligibilityMatch(o, ctx.who) === 'yes') chosen.push(`Accepts ${who.accepts.filter(x => (o.eligibility || []).includes(x)).join(' and ')} applicants.`)
  else if (who && eligibilityMatch(o, ctx.who) === 'confirm') chosen.push(`The listing does not say whether a ${who.label.toLowerCase()} can apply: ask the funder first.`)

  if (o.amount) {
    const line = `Grants of up to ${fmtAmount(o.amount)}`
    if (sizeRange(ctx)) chosen.push(`${line}, within the size you asked for.`)
    else other.push(`${line}.`)
  }

  const timing = isRolling(o) ? 'Accepts applications on a rolling basis.'
    : hasDate(o) ? `Apply by ${fmtDate(o.deadline)}${today ? ` (${daysLeft(o.deadline, today)} days left)` : ''}.` : ''

  const who2 = !who && (o.eligibility || []).length ? `Open to: ${o.eligibility.join(', ')}.` : ''

  const bullets = chosen.slice(0, 3)
  for (const extra of [timing, ...other, who2]) {
    if (bullets.length >= 3) break
    if (extra && !bullets.includes(extra)) bullets.push(extra)
  }
  if (bullets.length < 2) bullets.push(`Listed area: ${o.location}.`)
  return bullets
}

// Strong = the cause the visitor wants, plus their location or applicant type, with nothing unconfirmed
export function isStrongMatch(o, ctx) {
  if (!ctx.cause || ctx.cause !== o.cause) return false
  const place = ctx.place ? placeMatch(o, ctx.place) : ''
  const who = ctx.who ? eligibilityMatch(o, ctx.who) : ''
  if ((place && place !== 'yes') || (who && who !== 'yes')) return false
  return Boolean(place || who)
}

// ─── Readiness ───────────────────────────────────────────────────────────────
// Sentences of the description that state a requirement or how to apply. Nothing is added.
export function statedRequirements(o) {
  return String(o.desc || '').split(/(?<=[.!?])\s+(?=[A-Z])/)
    .filter(s => /requir|must|match(?:ing)? |cost.share|community match|letters? of (?:intent|inquiry)|full applications?|applicants|no grants|are not|aren't/i.test(s))
}

// ─── Calendar, CSV, letter ───────────────────────────────────────────────────
const compact = iso => iso.slice(0, 10).replace(/-/g, '')
function nextDay(iso) {
  return new Date(Date.parse(iso.slice(0, 10)) + 864e5).toISOString().slice(0, 10)
}
const icsText = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
const icsFold = line => line.replace(/(.{70})(?=.)/g, '$1\r\n ')

export function icsFile(o, stamp = new Date()) {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Philanthropy Connect//Grant deadlines//EN', 'BEGIN:VEVENT',
    `UID:pc-${o.id}-${compact(o.deadline)}@philanthropy-connect`,
    `DTSTAMP:${stamp.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${compact(o.deadline)}`, `DTEND;VALUE=DATE:${compact(nextDay(o.deadline))}`,
    `SUMMARY:${icsText('Grant deadline: ' + o.title)}`,
    `DESCRIPTION:${icsText(`${o.org}\nConfirm the date and time in the grant guidelines: ${o.url}`)}`,
    'BEGIN:VALARM', 'TRIGGER:-P14D', 'ACTION:DISPLAY', `DESCRIPTION:${icsText('Two weeks left: ' + o.title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'
  ].map(icsFold).join('\r\n') + '\r\n'
}

export function googleCalendarUrl(o) {
  const p = new URLSearchParams({
    action: 'TEMPLATE', text: 'Grant deadline: ' + o.title,
    dates: `${compact(o.deadline)}/${compact(nextDay(o.deadline))}`,
    details: `${o.org}\nConfirm the date and time in the grant guidelines: ${o.url}`
  })
  return 'https://calendar.google.com/calendar/render?' + p
}

export function toCsv(rows) {
  const cell = v => {
    let s = String(v ?? '')
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s // stop spreadsheets treating text as a formula
    return `"${s.replace(/"/g, '""')}"`
  }
  return '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n'
}

export function letterOfInquiry(o, v) {
  const or = (x, hint) => (x && String(x).trim()) || `[${hint}]`
  return [
    `Subject: Letter of Inquiry from ${or(v.org, 'your organization')}: ${o ? o.title : or(v.program, 'program name')}`,
    '',
    `Dear ${o ? o.org : or(v.funder, 'funder name')} team,`,
    '',
    `${or(v.org, 'Your organization')} respectfully asks whether a proposal to ${o ? `"${o.title}"` : 'your foundation'} would be welcome. Our mission is ${or(v.mission, 'one-sentence mission').replace(/\.$/, '')}.`,
    '',
    `The need: ${or(v.need, 'who is affected, where, and the evidence you have')}`,
    '',
    `Our approach: ${or(v.approach, 'what you will do, for whom, and over what period')}`,
    '',
    `Expected results: ${or(v.results, 'two or three measurable outcomes')}`,
    '',
    `We are requesting ${or(v.amount, 'amount')} toward a total project budget of ${or(v.budget, 'total budget')}.`,
    '',
    'We would welcome the chance to submit a full proposal and can share our budget, board list and tax-status documentation on request.',
    '',
    'Sincerely,',
    or(v.name, 'your name and title'),
    or(v.contact, 'email and phone')
  ].join('\n')
}
