// Browser behaviour. Every page arrives fully rendered (see scripts/site-plugin.js);
// this file adds search, voice, Smart Match, filters, saving, Pro limits, calendar export and the small tools.
import opportunities from '../data/opportunities.json'
import signals from '../data/signals.json'
import causes from '../data/causes.json'
import { CONTACT_EMAIL } from './lib/site.js'
import {
  EMPTY_FILTERS, STATES, SIZES, applicant, todayISO, parseQuery, isOpen, fmtAmount, fmtDate, hasDate, isRolling,
  whyYouMightMatch, icsFile, toCsv, letterOfInquiry
} from './lib/core.js'
import { createSite, card, results, esc, billingUrl } from './lib/render.js'
import { FREE_SAVES, isPro, activateFromUrl, redeemCode, allowDraft } from './lib/pro.js'

const today = todayISO()
const site = createSite({ opportunities, signals, causes }, today)
const byId = new Map(opportunities.map(o => [o.id, o]))
const $ = sel => document.querySelector(sel)
const $$ = sel => [...document.querySelectorAll(sel)]

document.documentElement.classList.add('js')

// ─── Storage (works without it, e.g. in private windows) ─────────────────────
function read(store, key, fallback) {
  try { return JSON.parse(store().getItem(key)) ?? fallback } catch { return fallback }
}
function write(store, key, value) {
  try { store().setItem(key, JSON.stringify(value)) } catch { /* storage unavailable */ }
}
const local = () => window.localStorage
const session = () => window.sessionStorage
const saved = new Set(read(local, 'pc.shortlist', []))
const closed = new Set(read(local, 'pc.closed', []))
let answers = read(session, 'pc.answers', {})

function showToast(msg) {
  const t = $('#toast')
  t.textContent = msg
  t.classList.add('show')
  clearTimeout(showToast.timer)
  showToast.timer = setTimeout(() => t.classList.remove('show'), 3200)
}
const copy = (text, done) => navigator.clipboard.writeText(text)
  .then(() => showToast(done))
  .catch(() => showToast('Could not copy. Select the text and copy it instead.'))

function download(name, text, type) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

// ─── Page context ────────────────────────────────────────────────────────────
const content = $('#content-area')
const page = content.dataset.page
const topic = JSON.parse(content.dataset.topic || '{}')
const resultsBox = $('[data-results]')
const isResults = page === 'results'
let filters = { ...EMPTY_FILTERS }
let individual = false

const view = extra => ({ saved, closed, showDays: true, ...extra })

// Context for "Why You Might Match" outside the filtered lists: page topic + Smart Match answers
function contextFor(o) {
  const topicCause = topic.causes?.includes(o.cause) ? o.cause : topic.cause || topic.causes?.[0]
  return { cause: answers.cause || topicCause, who: answers.who || topic.who, place: answers.place || topic.place }
}

function replaceCard(el, ctx) {
  const o = byId.get(Number(el.dataset.id))
  if (!o) return
  const wasOpen = el.querySelector('details.ready')?.open
  const tmp = document.createElement('div')
  tmp.innerHTML = card(site, o, view({ ctx, expanded: wasOpen }))
  el.replaceWith(tmp.firstElementChild)
}

// Pre-rendered cards may be older than today: drop expired ones, then apply saved state and answers
function refreshCards() {
  $$('.opp-card[data-id]').forEach(el => {
    const o = byId.get(Number(el.dataset.id))
    const expired = o && !isOpen(o, today)
    if (expired && page === 'opportunity' && !el.closest('.card-list')) {
      $('#closed-banner').hidden = false
    } else if (expired) { el.remove(); return }
    replaceCard(el, contextFor(o))
  })
}

function updateShortlistCount() {
  const badge = $('#shortlist-count')
  if (!badge) return
  badge.textContent = saved.size
  badge.hidden = !saved.size
}

// ─── Filtered results (Open Opportunities and Why You Might Match) ───────────
function syncControls() {
  ;['#filters', '#wizard'].forEach(id => {
    const form = $(id)
    if (!form) return
    for (const name of ['cause', 'place', 'who', 'size', 'status']) {
      if (form.elements[name]) form.elements[name].value = filters[name] || ''
    }
  })
}

function describeFilters() {
  const parts = []
  if (filters.cause) parts.push(site.names[filters.cause])
  if (filters.place) parts.push(filters.place === 'us' ? 'United States' : filters.place === 'intl' ? 'Outside the U.S.' : STATES[filters.place])
  if (filters.who) parts.push(applicant(filters.who)?.label)
  if (filters.size) parts.push(SIZES.find(s => s.key === filters.size)?.label)
  if (filters.sizeMin && filters.sizeMax) parts.push(`${fmtAmount(Math.round(filters.sizeMin))} – ${fmtAmount(Math.round(filters.sizeMax))}`)
  else if (filters.sizeMin) parts.push(`${fmtAmount(filters.sizeMin)} or more`)
  else if (filters.sizeMax) parts.push(`up to ${fmtAmount(filters.sizeMax)}`)
  if (filters.status) parts.push(filters.status === 'rolling' ? 'Rolling' : 'Has a deadline')
  if (filters.keywords.length) parts.push(`“${filters.keywords.join(' ')}”`)
  return parts.filter(Boolean)
}

function showStatus() {
  const parts = describeFilters()
  const note = individual
    ? ' Most funders here do not give to individuals. <a href="/eligibility-and-requirements/what-is-a-fiscal-sponsor/">See how fiscal sponsors work</a>.'
    : ''
  $('#request-status').innerHTML = (parts.length
    ? `Showing: <strong>${parts.map(esc).join(' · ')}</strong> <button type="button" class="link-like" id="clear-search">Clear</button>`
    : '') + note
}

function renderResults() {
  resultsBox.innerHTML = results(site, filters, view({ rankStrong: resultsBox.dataset.results === 'why' }))
  syncControls()
  showStatus()
  const p = new URLSearchParams()
  const q = $('#global-search').value.trim()
  if (q) p.set('q', q)
  for (const k of ['cause', 'place', 'who', 'size', 'status']) if (filters[k]) p.set(k, filters[k])
  history.replaceState(null, '', location.pathname + (p.size ? '?' + p : ''))
}

function remember() {
  answers = { who: filters.who, place: filters.place, cause: filters.cause }
  write(session, 'pc.answers', answers)
}

// A new request replaces the topic filters but keeps who and where the visitor already told us
function applyQuery(text) {
  const parsed = parseQuery(text, causes)
  individual = parsed.individual
  delete parsed.individual
  filters = { ...parsed, who: parsed.who || filters.who, place: parsed.place || filters.place }
  remember()
  renderResults()
}

function clearAll() {
  filters = { ...EMPTY_FILTERS }
  individual = false
  $('#global-search').value = ''
  remember()
  renderResults()
}

function startResults() {
  const p = new URLSearchParams(location.search)
  const q = p.get('q') || ''
  $('#global-search').value = q
  const parsed = q ? parseQuery(q, causes) : { ...EMPTY_FILTERS }
  individual = Boolean(parsed.individual)
  delete parsed.individual
  filters = parsed
  const explicit = ['cause', 'place', 'who', 'size', 'status'].filter(k => p.get(k))
  explicit.forEach(k => { filters[k] = p.get(k) })
  if (q) {
    filters.who ||= answers.who || ''
    filters.place ||= answers.place || ''
  } else if (!explicit.length) {
    for (const k of ['cause', 'place', 'who']) filters[k] = answers[k] || ''
  }
  if (p.size) remember()
  renderResults()

  $('#filters').addEventListener('change', e => {
    filters[e.target.name] = e.target.value
    if (e.target.name === 'size') { filters.sizeMin = 0; filters.sizeMax = 0 }
    remember()
    renderResults()
  })
  $('#filters').addEventListener('reset', e => { e.preventDefault(); clearAll() })
}

// ─── Live Request Bar and voice ──────────────────────────────────────────────
function submitQuery(text) {
  if (isResults) { applyQuery(text); return }
  const p = new URLSearchParams({ q: text.trim() })
  location.href = '/opportunities/?' + p
}

function startSearch() {
  const input = $('#global-search')
  let timer = null
  $('#request-bar').addEventListener('submit', e => {
    e.preventDefault()
    clearTimeout(timer)
    submitQuery(input.value)
  })
  if (isResults) input.addEventListener('input', () => {
    clearTimeout(timer)
    timer = setTimeout(() => applyQuery(input.value), 350)
  })
  $('#request-status').addEventListener('click', e => { if (e.target.id === 'clear-search') clearAll() })
}

function startVoice() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const mic = $('#mic-btn')
  const input = $('#global-search')
  const status = $('#request-status')
  if (!Recognition) {
    input.addEventListener('focus', () => {
      if (!status.textContent) status.textContent = 'Voice search is not available in this browser. Type your request instead.'
    }, { once: true })
    return
  }
  mic.hidden = false
  let active = null
  const setListening = on => {
    mic.classList.toggle('listening', on)
    mic.setAttribute('aria-pressed', String(on))
  }
  mic.addEventListener('click', () => {
    if (active) { active.stop(); return }
    const rec = new Recognition()
    let heard = ''
    let failed = ''
    rec.lang = 'en-US'
    rec.interimResults = true
    rec.onresult = e => {
      heard = [...e.results].map(r => r[0].transcript).join(' ').trim()
      input.value = heard
    }
    rec.onerror = e => {
      failed = e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'Microphone access is blocked. Allow it in your browser settings, or type your request.'
        : e.error === 'no-speech' ? 'We did not hear anything. Try again, or type your request.'
          : 'Voice search did not work this time. Please type your request.'
    }
    rec.onend = () => {
      active = null
      setListening(false)
      status.textContent = failed
      if (heard && !failed) submitQuery(heard)
    }
    try {
      rec.start()
      active = rec
      setListening(true)
      status.textContent = 'Listening… your browser may send audio to its speech service.'
    } catch {
      status.textContent = 'Voice search could not start. Please type your request.'
    }
  })
}

// ─── Smart Match ──────────────────────────────────────────────────────
function startWizard() {
  const form = $('#wizard')
  if (!form) return
  if (!isResults) for (const k of ['who', 'place', 'cause']) if (answers[k]) form.elements[k].value = answers[k]
  form.addEventListener('change', () => {
    const next = { who: form.elements.who.value, place: form.elements.place.value, cause: form.elements.cause.value }
    if (isResults) {
      Object.assign(filters, next)
      remember()
      renderResults()
    } else {
      answers = next
      write(session, 'pc.answers', answers)
      $$('.opp-card[data-id]').forEach(el => replaceCard(el, contextFor(byId.get(Number(el.dataset.id)))))
    }
  })
  form.addEventListener('submit', e => {
    answers = { who: form.elements.who.value, place: form.elements.place.value, cause: form.elements.cause.value }
    write(session, 'pc.answers', answers)
    if (isResults) { e.preventDefault(); resultsBox.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  })
}

// ─── Pro ─────────────────────────────────────────────────────────────────────
function upgradePrompt(after, message) {
  $$('.upgrade-prompt').forEach(el => el.remove())
  const box = document.createElement('div')
  box.className = 'upgrade-prompt'
  box.setAttribute('role', 'alert')
  box.innerHTML = `<span>💎 ${esc(message)}</span> <a href="/pricing/">See Pro plans</a> <button type="button" class="link-like">Not now</button>`
  box.querySelector('button').addEventListener('click', () => box.remove())
  after.insertAdjacentElement('afterend', box)
}

function showWelcome() {
  const box = document.createElement('section')
  box.className = 'confirm-card'
  box.setAttribute('aria-labelledby', 'confirm-title')
  box.tabIndex = -1
  box.innerHTML = `<button type="button" class="confirm-close" aria-label="Dismiss">✕</button>
    <h2 id="confirm-title">Payment Confirmed — Welcome to Philanthropy Connect Pro!</h2>
    <p>Thank you for supporting Philanthropy Connect. Your Pro features are now unlocked on this browser, and Stripe has emailed your receipt.</p>
    <ul>${['Unlimited saved grants in My Shortlist', 'One-click CSV &amp; Printable Checklist exports', 'Unlimited tailored LOI drafts', 'Weekly Grant Email Alerts + self-serve Manage Billing anytime'].map(perk => `<li>✅ ${perk}</li>`).join('')}</ul>
    <div class="confirm-actions"><button type="button" class="btn btn-primary" id="confirm-start">Start Finding Grants</button>
      <a class="btn" href="${esc(billingUrl)}">Manage Billing</a></div>`
  box.querySelector('.confirm-close').addEventListener('click', () => box.remove())
  box.querySelector('#confirm-start').addEventListener('click', () => {
    box.remove()
    $('.main').scrollTop = 0
    $('#global-search').focus()
  })
  content.prepend(box)
  box.focus()
}

// Shows membership wherever it is mentioned; safe to call again after unlocking
function syncProUI() {
  const pro = isPro()
  $('.pro-badge').hidden = !pro
  if (page !== 'pricing') return
  $('#pro-active-note').hidden = !pro
  $('#checkout-box').hidden = pro
  $('#current-plan').hidden = !pro
}

function startPricing() {
  const choose = period => {
    $$('[data-billing]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.billing === period)))
    $$('[data-period]').forEach(el => { el.hidden = el.dataset.period !== period })
  }
  $$('[data-billing]').forEach(b => b.addEventListener('click', () => choose(b.dataset.billing)))
  const form = $('#code-form')
  $('#code-toggle').addEventListener('click', e => {
    form.hidden = !form.hidden
    e.currentTarget.setAttribute('aria-expanded', String(!form.hidden))
    if (!form.hidden) $('#code-input').focus()
  })
  form.addEventListener('submit', async e => {
    e.preventDefault()
    const ok = await redeemCode($('#code-input').value).catch(() => false)
    $('#code-result').textContent = ok ? 'Pro is now active in this browser.' : `That code did not work. Email us at ${CONTACT_EMAIL} for help.`
    syncProUI()
  })
}

// ─── Card actions ────────────────────────────────────────────────────────────
function startActions() {
  content.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]')
    if (!btn) return
    const el = btn.closest('.opp-card')
    const o = byId.get(Number(el.dataset.id))
    const action = btn.dataset.action
    if (action === 'ics') {
      download(`${site.slugs.get(o.id)}.ics`, icsFile(o), 'text/calendar;charset=utf-8')
      return
    }
    if (action === 'save') {
      // Only open listings count, so closed ones never use up a free place
      if (!saved.has(o.id) && !isPro() && shortlisted().length >= FREE_SAVES) {
        upgradePrompt(btn.closest('.card-actions'), `Free accounts can save up to ${FREE_SAVES} grants. Pro saves as many as you like.`)
        return
      }
      saved.has(o.id) ? saved.delete(o.id) : saved.add(o.id)
      write(local, 'pc.shortlist', [...saved])
      updateShortlistCount()
      btn.setAttribute('aria-pressed', String(saved.has(o.id)))
      btn.textContent = saved.has(o.id) ? '★ Saved' : '☆ Save'
      showToast(saved.has(o.id) ? 'Saved to your shortlist.' : 'Removed from your shortlist.')
      if (page === 'shortlist') renderShortlist()
      return
    }
    action === 'report' ? closed.add(o.id) : closed.delete(o.id)
    write(local, 'pc.closed', [...closed])
    const ctx = isResults ? filters : contextFor(o)
    replaceCard(el, ctx)
    if (action === 'report') showToast('Flagged on this device. Use “Email the report” to tell us.')
  })
}

// ─── Shortlist ───────────────────────────────────────────────────────────────
const shortlisted = () => [...saved].map(id => byId.get(id)).filter(o => o && isOpen(o, today))

function renderShortlist() {
  const items = shortlisted()
  const gone = saved.size - items.length
  const note = gone ? `<p class="hint">${gone} saved ${gone === 1 ? 'listing has' : 'listings have'} closed or been removed and ${gone === 1 ? 'is' : 'are'} hidden.</p>` : ''
  resultsBox.innerHTML = note + (items.length
    ? `<h2 class="search-section-head">${items.length} saved</h2><div class="card-list">${items.map(o => card(site, o, view({ ctx: contextFor(o) }))).join('')}</div>`
    : '<div class="empty">Nothing saved yet. Use ☆ Save on any opportunity.</div>')
  $('#export-csv').disabled = $('#print-list').disabled = !items.length
}

const deadlineText = o => hasDate(o) ? fmtDate(o.deadline) : isRolling(o) ? 'Rolling' : 'No single date listed'
const whyText = o => whyYouMightMatch(o, contextFor(o), site.names, '').join(' ')

function startShortlist() {
  renderShortlist()
  const exportLocked = () => {
    if (isPro()) return false
    upgradePrompt($('#export-csv').parentElement, 'CSV export and printable checklists are part of Pro.')
    return true
  }
  $('#export-csv').addEventListener('click', () => {
    if (exportLocked()) return
    const rows = [['Funder', 'Opportunity', 'Deadline', 'Grant size', 'URL', 'Why You Might Match']]
      .concat(shortlisted().map(o => [o.org, o.title, deadlineText(o), o.amount ? 'Up to ' + fmtAmount(o.amount) : 'Not stated', o.url, whyText(o)]))
    download(`grant-shortlist-${today}.csv`, toCsv(rows), 'text/csv;charset=utf-8')
  })
  $('#print-list').addEventListener('click', () => {
    if (exportLocked()) return
    $('#print-checklist').innerHTML = `<h2>Grant shortlist — ${esc(fmtDate(today))}</h2>` + shortlisted().map(o => `<section>
      <h3>☐ ${esc(o.title)}</h3>
      <p><strong>Funder:</strong> ${esc(o.org)} · <strong>Deadline:</strong> ${esc(deadlineText(o))} · <strong>Grant size:</strong> ${o.amount ? 'Up to ' + fmtAmount(o.amount) : 'Not stated'}</p>
      <p>${esc(o.url)}</p>
      <p><strong>Why You Might Match:</strong> ${esc(whyText(o))}</p>
      <p>☐ Eligibility confirmed &nbsp; ☐ Guidelines read &nbsp; ☐ Draft written &nbsp; ☐ Submitted</p>
    </section>`).join('')
    window.print()
  })
}

// ─── Letter of Inquiry ───────────────────────────────────────────────────────
function startLoi() {
  const form = $('#loi-form')
  const wanted = new URLSearchParams(location.search).get('id')
  if (wanted && site.open.some(o => String(o.id) === wanted)) form.elements.opp.value = wanted
  let letter = ''
  const render = () => {
    const values = Object.fromEntries(new FormData(form))
    letter = letterOfInquiry(byId.get(Number(values.opp)), values)
    $('#loi-output').textContent = letter
    const [first, , ...rest] = letter.split('\n')
    $('#loi-mail').href = `mailto:?subject=${encodeURIComponent(first.replace(/^Subject: /, ''))}&body=${encodeURIComponent(rest.join('\r\n'))}`
  }
  render()
  form.addEventListener('input', render)
  form.addEventListener('submit', e => e.preventDefault())
  const draftLocked = () => {
    const funder = form.elements.opp.value || form.elements.funder.value.trim().toLowerCase()
    if (allowDraft(funder)) return false
    upgradePrompt($('.letter-actions'), 'Free includes one letter of inquiry per session. Pro drafts as many as you need.')
    return true
  }
  $('#loi-copy').addEventListener('click', () => { if (!draftLocked()) copy(letter, 'Letter copied.') })
  $('#loi-download').addEventListener('click', () => { if (!draftLocked()) download('letter-of-inquiry.txt', letter, 'text/plain;charset=utf-8') })
  $('#loi-mail').addEventListener('click', e => { if (draftLocked()) e.preventDefault() })
}

// ─── Feedback & Testimonials (sent to Netlify Forms in the background) ───────
function startFeedback() {
  const form = $('#feedback-form')
  const type = $('#fb-type')
  const permission = $('#fb-permission')
  const button = form.querySelector('[type="submit"]')
  const result = form.querySelector('.form-result')
  const show = (kind, text) => { result.className = 'form-result ' + kind; result.textContent = text }
  // Permission is only asked for testimonials, and starts ticked when one is chosen
  const syncPermission = () => {
    const testimonial = type.value.includes('Testimonial')
    $('#fb-permission-row').hidden = !testimonial
    permission.disabled = !testimonial
    permission.checked = testimonial
  }
  type.addEventListener('change', syncPermission)
  syncPermission()
  form.addEventListener('submit', async e => {
    e.preventDefault()
    if (!form.elements.message.value.trim()) { show('error', 'Please write a message before sending.'); form.elements.message.focus(); return }
    const data = new URLSearchParams(new FormData(form)).toString()
    button.disabled = true
    show('', 'Sending…')
    try {
      const response = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data })
      if (!response.ok) throw new Error('HTTP ' + response.status)
      form.reset()
      syncPermission()
      show('success', 'Thank you! Your feedback has been received.')
    } catch {
      show('error', `Sorry, that didn't send. Your message is still here, so please try again, or email us at ${CONTACT_EMAIL}.`)
    } finally {
      button.disabled = false
    }
  })
}

// ─── Navigation ──────────────────────────────────────────────────────────────
function startNav() {
  const sidebar = $('#sidebar')
  const backdrop = $('#sidebar-backdrop')
  const menu = $('#menu-btn')
  const mobile = window.matchMedia('(max-width: 768px)')
  const toggle = $('#sidebar-toggle')
  toggle.addEventListener('click', () => {
    const collapsed = sidebar.classList.toggle('collapsed')
    toggle.textContent = collapsed ? '⟩' : '⟨'
  })
  const setOpen = open => {
    sidebar.classList.toggle('mobile-open', open)
    backdrop.classList.toggle('visible', open)
    document.body.classList.toggle('nav-open', open)
    menu.setAttribute('aria-expanded', String(open))
  }
  menu.addEventListener('click', () => setOpen(!sidebar.classList.contains('mobile-open')))
  backdrop.addEventListener('click', () => setOpen(false))
  mobile.addEventListener('change', () => setOpen(false))
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false) })
}

// ─── About dialog ────────────────────────────────────────────────────────────
// Without <dialog> support the link still jumps to the About block in the footer
function startAbout() {
  const dialog = $('#about-dialog')
  if (!dialog.showModal) return
  const link = $('#about-link')
  link.setAttribute('aria-haspopup', 'dialog')
  link.addEventListener('click', e => {
    e.preventDefault()
    if (!$('#about-dialog-title')) {
      const panel = dialog.querySelector('.about-panel')
      for (const node of $('#about').children) panel.append(node.cloneNode(true))
      panel.querySelector('.about-title').id = 'about-dialog-title'
    }
    dialog.hidden = false
    dialog.showModal()
  })
  dialog.addEventListener('close', () => { dialog.hidden = true })
  // Esc closes a modal dialog natively; the panel fills the dialog, so a click on the dialog itself is the backdrop
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close() })
}

// ─── Boot ────────────────────────────────────────────────────────────────────
startNav()
startAbout()
if (activateFromUrl()) showWelcome()
syncProUI()
updateShortlistCount()
startSearch()
startVoice()
startWizard()
startActions()
if (isResults) startResults()
else {
  $$('.sig-card[data-url]').forEach(el => {
    if (opportunities.some(o => o.url === el.dataset.url && !isOpen(o, today))) el.remove()
  })
  refreshCards()
}
if (page === 'shortlist') startShortlist()
if (page === 'loi') startLoi()
if (page === 'feedback') startFeedback()
if (page === 'pricing') startPricing()
