'use strict';

// ─── Data imports (Vite resolves these at build time from /data/*.json) ───────
import opportunities from '../data/opportunities.json'
import signals from '../data/signals.json'
import matchesRaw from '../data/matches.json'
import causesRaw from '../data/causes.json'

// ─── Config injected at build time via vite.config.js define ─────────────────
const PROXY_URL = __PROXY_URL__

// Visitor requests from the "Submit a Request" form are addressed here
const CONTACT_EMAIL = 'lelandsllc@outlook.com'

// ─── Security helpers ─────────────────────────────────────────────────────────
function esc(str) {
  const d = document.createElement('div')
  d.textContent = String(str || '')
  return d.innerHTML
}
function sanitizeInput(str, maxLen) {
  return String(str || '').replace(/[<>'"]/g, '').trim().slice(0, maxLen || 500)
}

// ─── Deadline filtering ────────────────────────────────────────────────────────
// An opportunity is shown when its deadline is today or in the future, OR when it
// has no deadline / a non-date deadline like "Rolling deadline" or "Continuous".
// Only a strict YYYY-MM-DD (optionally with a time suffix) is treated as a real
// deadline; anything else — missing, "Rolling", "Continuous", etc. — stays visible.
function isOpenByDeadline(o) {
  const raw = o.deadline
  if (!raw) return true
  const isoMatch = /^(\d{4}-\d{2}-\d{2})/.exec(String(raw))
  if (!isoMatch) return true
  const todayISO = new Date().toISOString().slice(0, 10)
  return isoMatch[1] >= todayISO
}
const openOpportunities = opportunities.filter(isOpenByDeadline)

// ─── Static data (frozen after import) ───────────────────────────────────────
// Cause areas live in data/causes.json. `featured` causes keep their original pill order;
// every other cause is listed A–Z in the "More cause areas" dropdown.
const CAUSES = Object.freeze(causesRaw.map(c => ({ slug: c.slug, name: c.name, featured: !!c.featured })))
const FEATURED_CAUSES = CAUSES.filter(c => c.featured)
const MORE_CAUSES = CAUSES.filter(c => !c.featured).sort((a, b) => a.name.localeCompare(b.name))

const DEMO_USERS = Object.freeze([
  { email: 'admin@philanthropyconnect.org', pass: 'connect2026', name: 'Admin', role: 'Platform admin' },
  { email: 'grants@hopeclinic.org',         pass: 'hope2026',    name: 'HopeClinic Team', role: 'Member org' }
])

// ─── Access ───────────────────────────────────────────────────────────────────
// The portal is public by default. Signing in as an admin/member is optional and
// unlocks AI outreach drafting (which spends Anthropic API credit via the proxy).
// Set PUBLIC_OUTREACH = true to open Draft Outreach to everyone as well.
// NOTE: this is a client-side gate only — it keeps the UI tidy, it is not a security
// boundary. Protect the proxy itself (CORS + rate limits) to control API spend.
const PUBLIC_OUTREACH = false

let SESSION = null

function canDraft() { return PUBLIC_OUTREACH || !!SESSION }

function applyAccess() {
  document.body.classList.toggle('no-draft', !canDraft())
  document.getElementById('user-name').textContent = SESSION ? SESSION.name : 'Guest'
  document.getElementById('user-role').textContent = SESSION ? SESSION.role : 'Public access'
  document.getElementById('user-avatar').textContent = SESSION ? SESSION.name[0].toUpperCase() : 'G'
  document.getElementById('login-open-btn').style.display = SESSION ? 'none' : ''
  document.getElementById('logout-btn').style.display = SESSION ? '' : 'none'
}

function openLogin() {
  document.getElementById('auth-screen').classList.remove('hidden')
  document.getElementById('auth-email').focus()
}

function closeLogin() {
  document.getElementById('auth-screen').classList.add('hidden')
  document.getElementById('auth-email').value = ''
  document.getElementById('auth-pass').value = ''
  document.getElementById('auth-error').textContent = ''
}

function handleLogin() {
  const email = sanitizeInput(document.getElementById('auth-email').value, 100).toLowerCase()
  const pass  = document.getElementById('auth-pass').value
  const errEl = document.getElementById('auth-error')
  errEl.textContent = ''
  const user = DEMO_USERS.find(u => u.email === email && u.pass === pass)
  if (!user) { errEl.textContent = 'Email or password is incorrect.'; return }
  SESSION = { name: user.name, role: user.role, email: user.email }
  closeLogin()
  applyAccess()
  showToast('Signed in as ' + user.name)
}

function handleLogout() {
  SESSION = null
  applyAccess()
  if (currentPage === 'outreach' && !canDraft()) showHero()
}

document.getElementById('auth-pass').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleLogin()
})
document.getElementById('login-btn').addEventListener('click', handleLogin)
document.getElementById('login-open-btn').addEventListener('click', openLogin)
document.getElementById('auth-close').addEventListener('click', closeLogin)
document.getElementById('auth-screen').addEventListener('click', e => { if (e.target.id === 'auth-screen') closeLogin() })
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLogin() })
document.getElementById('logout-btn').addEventListener('click', handleLogout)
// Direct link for admins: https://your-site/#admin opens the sign-in dialog
if (location.hash === '#admin') openLogin()

// ─── Sidebar ──────────────────────────────────────────────────────────────────
let sidebarCollapsed = false
document.getElementById('sidebar-toggle').addEventListener('click', () => {
  sidebarCollapsed = !sidebarCollapsed
  document.getElementById('sidebar').classList.toggle('collapsed', sidebarCollapsed)
  document.getElementById('sidebar-toggle').textContent = sidebarCollapsed ? '⟩' : '⟨'
})

// ─── Mobile nav drawer (≤768px) ───────────────────────────────────────────────
const mobileMq = window.matchMedia('(max-width: 768px)')
const drawerSidebar = document.getElementById('sidebar')
const drawerBackdrop = document.getElementById('sidebar-backdrop')
const menuBtn = document.getElementById('menu-btn')

function isMobileNav() { return mobileMq.matches }

function openMobileNav() {
  if (!isMobileNav()) return
  drawerSidebar.classList.add('mobile-open')
  drawerBackdrop.classList.add('visible')
  document.body.classList.add('nav-open')
  menuBtn.setAttribute('aria-expanded', 'true')
}

function closeMobileNav() {
  drawerSidebar.classList.remove('mobile-open')
  drawerBackdrop.classList.remove('visible')
  document.body.classList.remove('nav-open')
  menuBtn.setAttribute('aria-expanded', 'false')
}

menuBtn.addEventListener('click', () => {
  drawerSidebar.classList.contains('mobile-open') ? closeMobileNav() : openMobileNav()
})
drawerBackdrop.addEventListener('click', closeMobileNav)
mobileMq.addEventListener('change', closeMobileNav)

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtAmt(a) {
  if (!a) return ''
  if (a >= 1e9) return '$' + (a / 1e9).toFixed(1) + 'B'
  if (a >= 1e6) return '$' + (a / 1e6).toFixed(1) + 'M'
  if (a >= 1e3) return '$' + Math.round(a / 1e3) + 'K'
  return '$' + a
}
function causeName(slug) {
  return CAUSES.find(c => c.slug === slug)?.name || slug
}
function showToast(msg) {
  const t = document.getElementById('toast')
  t.textContent = msg
  t.classList.add('show')
  setTimeout(() => t.classList.remove('show'), 2800)
}

// ─── State ────────────────────────────────────────────────────────────────────
let state = { cause: '', signalWindow: 'open', matchFilter: 'new', tone: 'Formal', selectedOpp: '', selectedDonor: '', groupByCause: false }
let currentPage = 'home'
let searchQuery = ''
let searchDebounceTimer = null
let currentLetter = ''

// ─── Cause pills ─────────────────────────────────────────────────────────────
// Number of entries per cause on the page being viewed (opportunities, signals or matches)
function causeCounts() {
  const src = currentPage === 'signals' ? signals : currentPage === 'matches' ? matchesRaw : openOpportunities
  const counts = {}
  src.forEach(item => { counts[item.cause] = (counts[item.cause] || 0) + 1 })
  return counts
}

function renderCausePills() {
  const el = document.getElementById('cause-filter-pills')
  const all = [{ slug: '', name: 'All' }, ...FEATURED_CAUSES]
  el.innerHTML = ''
  all.forEach(c => {
    const btn = document.createElement('button')
    btn.className = 'cause-pill' + (state.cause === c.slug ? ' active' : '')
    btn.textContent = c.name
    btn.addEventListener('click', () => { state.cause = c.slug; renderCausePills(); renderCurrentPage() })
    el.appendChild(btn)
  })
  if (MORE_CAUSES.length) {
    const counts = causeCounts()
    const sel = document.createElement('select')
    sel.className = 'filter-select cause-more'
    sel.setAttribute('aria-label', 'More cause areas')
    const placeholder = document.createElement('option')
    placeholder.value = ''
    placeholder.textContent = 'More cause areas (A–Z)…'
    placeholder.disabled = true
    placeholder.selected = !MORE_CAUSES.some(c => c.slug === state.cause)
    sel.appendChild(placeholder)
    MORE_CAUSES.forEach(c => {
      const n = counts[c.slug] || 0
      const opt = document.createElement('option')
      opt.value = c.slug
      opt.textContent = `${c.name} (${n})`
      opt.disabled = n === 0 && state.cause !== c.slug
      opt.selected = state.cause === c.slug
      sel.appendChild(opt)
    })
    sel.classList.toggle('active', MORE_CAUSES.some(c => c.slug === state.cause))
    sel.addEventListener('change', () => { state.cause = sel.value; renderCausePills(); renderCurrentPage() })
    el.appendChild(sel)
  }
}

// ─── Page router ─────────────────────────────────────────────────────────────
const pageConfig = {
  home:     { title: 'Welcome to PhilanthropyConnect', sub: 'Funding intelligence for grant-seekers', showPills: false },
  opps:     { title: 'Open Opportunities', sub: `${openOpportunities.length} open funding opportunities across ${new Set(openOpportunities.map(o => o.cause)).size} cause areas`, showPills: true },
  signals:  { title: 'Donor Signals', sub: 'Open RFPs, pledges, and active giving windows', showPills: true },
  matches:  { title: 'Matches', sub: `${matchesRaw.filter(m => m.isNew).length} new donor↔opportunity matches with evidence`, showPills: true },
  outreach: { title: 'Draft Outreach', sub: 'Generate a tailored letter for any pairing', showPills: false },
  requests: { title: 'Submit a Request', sub: 'Request a custom match report or introduction', showPills: false }
}

function showPage(page) {
  if (page === 'outreach' && !canDraft()) { openLogin(); return }
  currentPage = page
  searchQuery = ''
  document.getElementById('global-search').value = ''
  document.getElementById('search-clear').style.display = 'none'
  const cfg = pageConfig[page]
  document.getElementById('page-title').textContent = cfg.title
  document.getElementById('page-sub').textContent = cfg.sub
  document.getElementById('cause-filter-pills').style.display = cfg.showPills ? 'flex' : 'none'
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'))
  document.getElementById('nav-' + page)?.classList.add('active')
  closeMobileNav()
  renderCausePills()
  renderCurrentPage()
}

function renderCurrentPage() {
  const el = document.getElementById('content-area')
  el.innerHTML = ''
  if (searchQuery) { renderSearchResults(); return }
  switch (currentPage) {
    case 'home':     showHero(); break
    case 'opps':     renderOpps(el); break
    case 'signals':  renderSignals(el); break
    case 'matches':  renderMatches(el); break
    case 'outreach': renderOutreach(el); break
    case 'requests': renderRequests(el); break
  }
}

// Wire nav buttons
;['opps','signals','matches','outreach','requests'].forEach(p => {
  document.getElementById('nav-' + p)?.addEventListener('click', () => showPage(p))
})
document.getElementById('nav-home')?.addEventListener('click', showHero)

// ─── Hero ─────────────────────────────────────────────────────────────────────
function showHero() {
  currentPage = 'home'
  document.getElementById('page-title').textContent = pageConfig.home.title
  document.getElementById('page-sub').textContent = pageConfig.home.sub
  document.getElementById('cause-filter-pills').style.display = 'none'
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'))
  document.getElementById('nav-home')?.classList.add('active')
  closeMobileNav()
  const el = document.getElementById('content-area')
  el.innerHTML = ''

  const hero = document.createElement('div')
  hero.style.cssText = 'max-width:680px;margin:0 auto;padding:20px 0 40px'
  hero.innerHTML = `
    <div style="background:#fff;border:1px solid var(--border);border-radius:14px;overflow:hidden;box-shadow:var(--shadow);margin-bottom:28px">
      <div style="padding:40px 40px 36px;text-align:center">
        <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:18px">
          <div style="position:relative;width:30px;height:18px">
            <div style="position:absolute;left:0;top:0;width:18px;height:18px;border-radius:50%;border:2px solid var(--ink)"></div>
            <div style="position:absolute;left:12px;top:0;width:18px;height:18px;border-radius:50%;border:2px solid var(--green);mix-blend-mode:multiply"></div>
          </div>
          <span style="font-size:11px;font-weight:600;letter-spacing:.18em;color:var(--ink)">PHILANTHROPY CONNECT</span>
        </div>
        <h1 style="font-family:var(--serif);line-height:1;margin-bottom:4px">
          <span style="display:block;font-style:italic;font-size:56px;color:var(--ink)">Match</span>
          <span style="display:block;font-size:32px;color:var(--green);margin-top:2px">your need.</span>
        </h1>
        <p style="font-size:14px;color:var(--muted);line-height:1.7;max-width:440px;margin:16px auto 24px">
          Browse ${openOpportunities.length} open funding opportunities, track ${signals.filter(s => s.window === 'open').length} live donor signals, and surface new matches — then generate a tailored outreach letter in seconds.
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
          <button class="btn btn-primary" id="hero-opps" style="font-size:14px;padding:10px 22px">🎯 Browse opportunities</button>
          <button class="btn" id="hero-signals" style="font-size:14px;padding:10px 22px">⚡ View donor signals</button>
          <button class="btn" id="hero-matches" style="font-size:14px;padding:10px 22px">🔗 See matches</button>
        </div>
      </div>
    </div>
    <div class="stats-strip">
      <div class="stat-card"><div class="stat-num green">${openOpportunities.length}</div><div class="stat-label">Open opportunities</div></div>
      <div class="stat-card"><div class="stat-num amber">${signals.filter(s => s.window === 'open').length}</div><div class="stat-label">Apply-now signals</div></div>
      <div class="stat-card"><div class="stat-num green">${matchesRaw.filter(m => m.isNew).length}</div><div class="stat-label">New matches</div></div>
      <div class="stat-card"><div class="stat-num">$1.7B+</div><div class="stat-label">Tracked giving</div></div>
    </div>`
  el.appendChild(hero)
  document.getElementById('hero-opps').addEventListener('click', () => showPage('opps'))
  document.getElementById('hero-signals').addEventListener('click', () => showPage('signals'))
  document.getElementById('hero-matches').addEventListener('click', () => showPage('matches'))
}

// ─── Opportunities ────────────────────────────────────────────────────────────
function oppCard(o) {
  const card = document.createElement('div')
  card.className = 'opp-card'
  card.innerHTML = `
      <div class="card-header">
        <div><div class="card-title">${esc(o.title)}</div><div class="card-org">${esc(o.org)}</div></div>
        ${o.amount ? `<div class="amount-badge ml-auto">${fmtAmt(o.amount)}</div>` : ''}
      </div>
      <div class="card-desc">${esc(o.desc)}</div>
      <div class="card-footer">
        <span class="pill pill-cause">${esc(causeName(o.cause))}</span>
        <span class="pill pill-type">${esc(o.type.replace(/_/g,' '))}</span>
        <span style="font-size:11px;color:var(--muted)">📍 ${esc(o.location)}</span>
        <a href="${esc(o.url)}" target="_blank" rel="noopener noreferrer" class="link-btn ml-auto">Apply / RFP ↗</a>
        <button class="btn btn-sm btn-primary draft-btn" data-opp="${esc(o.title)}">Draft outreach</button>
      </div>`
  return card
}

// Donors with a signal or match in this cause area, A–Z
function donorsForCause(slug) {
  const names = new Set()
  matchesRaw.forEach(m => { if (m.cause === slug) names.add(m.donor) })
  signals.forEach(s => { if (s.cause === slug) names.add(s.donor) })
  return [...names].sort((a, b) => a.localeCompare(b))
}

function renderOpps(el) {
  const items = openOpportunities.filter(o => !state.cause || o.cause === state.cause)
  const filterRow = document.createElement('div')
  filterRow.className = 'filter-bar'
  filterRow.style.marginBottom = '16px'
  const groupBtn = document.createElement('button')
  groupBtn.className = 'cause-pill' + (state.groupByCause ? ' active' : '')
  groupBtn.textContent = 'Group by cause (A–Z)'
  groupBtn.setAttribute('aria-pressed', String(state.groupByCause))
  groupBtn.addEventListener('click', () => { state.groupByCause = !state.groupByCause; renderCurrentPage() })
  filterRow.appendChild(groupBtn)
  el.appendChild(filterRow)
  const statsDiv = document.createElement('div')
  statsDiv.className = 'stats-strip'
  statsDiv.innerHTML = `
    <div class="stat-card"><div class="stat-num green">${items.length}</div><div class="stat-label">Showing</div></div>
    <div class="stat-card"><div class="stat-num">${fmtAmt(items.reduce((s,o) => s+(o.amount||0),0))}</div><div class="stat-label">Total funding</div></div>
    <div class="stat-card"><div class="stat-num amber">${items.filter(o=>o.type==='capital_campaign').length}</div><div class="stat-label">Capital campaigns</div></div>
    <div class="stat-card"><div class="stat-num">${[...new Set(items.map(o=>o.cause))].length}</div><div class="stat-label">Cause areas</div></div>`
  el.appendChild(statsDiv)
  if (state.groupByCause && items.length) {
    // One section per cause area (A–Z): its open opportunities, then its matched donors
    const groups = {}
    items.forEach(o => { (groups[o.cause] = groups[o.cause] || []).push(o) })
    Object.keys(groups).sort((a, b) => causeName(a).localeCompare(causeName(b))).forEach(slug => {
      const head = document.createElement('div')
      head.className = 'search-section-head'
      head.textContent = `${causeName(slug)} (${groups[slug].length})`
      el.appendChild(head)
      const list = document.createElement('div')
      list.className = 'card-list'
      groups[slug].forEach(o => list.appendChild(oppCard(o)))
      el.appendChild(list)
      const donors = donorsForCause(slug)
      const row = document.createElement('div')
      row.className = 'cause-donors'
      row.innerHTML = '<span class="donor-label">Matched donors</span>' +
        (donors.length
          ? donors.map(d => `<button class="donor-chip" data-donor="${esc(d)}">${esc(d)}</button>`).join('')
          : '<span class="donor-none">None matched yet</span>')
      el.appendChild(row)
    })
  } else {
    const list = document.createElement('div')
    list.className = 'card-list'
    if (!items.length) { list.innerHTML = '<div class="empty"><div class="empty-icon">🔍</div>No opportunities match this filter.</div>' }
    items.forEach(o => list.appendChild(oppCard(o)))
    el.appendChild(list)
  }
  el.querySelectorAll('.draft-btn').forEach(btn => {
    btn.addEventListener('click', () => prefillOutreach(btn.dataset.opp))
  })
  el.querySelectorAll('.donor-chip').forEach(btn => {
    btn.addEventListener('click', () => prefillOutreachDonor(btn.dataset.donor))
  })
}

// ─── Signals ──────────────────────────────────────────────────────────────────
function renderSignals(el) {
  const filterRow = document.createElement('div')
  filterRow.className = 'filter-bar'
  filterRow.style.marginBottom = '16px'
  const windowSel = document.createElement('select')
  windowSel.className = 'filter-select'
  ;[['open','⚡ Open (apply now)'],['announced','📢 Announced'],['all','All windows']].forEach(([v,l]) => {
    const opt = document.createElement('option')
    opt.value = v; opt.textContent = l; opt.selected = state.signalWindow === v
    windowSel.appendChild(opt)
  })
  windowSel.addEventListener('change', () => { state.signalWindow = windowSel.value; renderCurrentPage() })
  filterRow.appendChild(windowSel)
  el.appendChild(filterRow)

  const items = signals.filter(s =>
    (!state.cause || s.cause === state.cause) &&
    (state.signalWindow === 'all' || s.window === state.signalWindow)
  )
  const statsDiv = document.createElement('div')
  statsDiv.className = 'stats-strip'
  statsDiv.innerHTML = `
    <div class="stat-card"><div class="stat-num green">${signals.filter(s=>s.window==='open').length}</div><div class="stat-label">Apply-now windows</div></div>
    <div class="stat-card"><div class="stat-num">${items.length}</div><div class="stat-label">Showing</div></div>
    <div class="stat-card"><div class="stat-num amber">${items.filter(s=>s.strength==='high').length}</div><div class="stat-label">High strength</div></div>
    <div class="stat-card"><div class="stat-num">${[...new Set(items.map(s=>s.donor))].length}</div><div class="stat-label">Unique donors</div></div>`
  el.appendChild(statsDiv)

  const list = document.createElement('div')
  list.className = 'card-list'
  items.forEach(s => {
    const card = document.createElement('div')
    card.className = 'opp-card sig-card' + (s.window === 'announced' ? ' announced' : '')
    const winPill = s.window === 'open'
      ? '<span class="pill pill-open">⚡ Apply now</span>'
      : '<span class="pill pill-ann">📢 Announced</span>'
    card.innerHTML = `
      <div class="card-header">
        <div style="flex:1"><div class="card-title">${esc(s.title)}</div><div class="card-org">${esc(s.donor)}</div></div>
        ${winPill}
      </div>
      <div class="card-desc">${esc(s.desc)}</div>
      <div class="card-footer">
        <span class="pill pill-cause">${esc(causeName(s.cause))}</span>
        <span class="pill pill-type">${esc(s.type.replace(/_/g,' '))}</span>
        <span style="font-size:11px;color:var(--muted);font-family:var(--mono)">${esc(s.date)}</span>
        <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" class="link-btn ml-auto">Evidence ↗</a>
        <button class="btn btn-sm btn-primary donor-btn" data-donor="${esc(s.donor)}">Draft outreach</button>
      </div>`
    list.appendChild(card)
  })
  el.appendChild(list)
  el.querySelectorAll('.donor-btn').forEach(btn => {
    btn.addEventListener('click', () => prefillOutreachDonor(btn.dataset.donor))
  })
}

// ─── Matches ──────────────────────────────────────────────────────────────────
function renderMatches(el) {
  const filterRow = document.createElement('div')
  filterRow.className = 'filter-bar'
  filterRow.style.marginBottom = '16px'
  const matchSel = document.createElement('select')
  matchSel.className = 'filter-select'
  ;[['new','✨ New matches only'],['all','All matches']].forEach(([v,l]) => {
    const opt = document.createElement('option'); opt.value = v; opt.textContent = l; opt.selected = state.matchFilter === v; matchSel.appendChild(opt)
  })
  matchSel.addEventListener('change', () => { state.matchFilter = matchSel.value; renderCurrentPage() })
  filterRow.appendChild(matchSel)
  el.appendChild(filterRow)

  const items = matchesRaw.filter(m => (!state.cause || m.cause === state.cause) && (state.matchFilter === 'all' || m.isNew))
  const statsDiv = document.createElement('div')
  statsDiv.className = 'stats-strip'
  statsDiv.innerHTML = `
    <div class="stat-card"><div class="stat-num green">${matchesRaw.filter(m=>m.isNew).length}</div><div class="stat-label">New matches</div></div>
    <div class="stat-card"><div class="stat-num">${matchesRaw.length}</div><div class="stat-label">Total matches</div></div>
    <div class="stat-card"><div class="stat-num">${items.length}</div><div class="stat-label">Showing</div></div>
    <div class="stat-card"><div class="stat-num amber">${items.filter(m=>m.score>=0.9).length}</div><div class="stat-label">Score ≥ 0.9</div></div>`
  el.appendChild(statsDiv)

  const list = document.createElement('div')
  list.className = 'card-list'
  items.forEach(m => {
    const card = document.createElement('div')
    card.className = 'match-card ' + (m.isNew ? 'new-match' : 'hist-match')
    card.innerHTML = `
      <div class="match-flow">
        <span>${esc(m.donor)}</span><span class="match-arrow">→</span><span>${esc(m.opp)}</span>
        ${m.isNew ? '<span class="pill pill-open" style="margin-left:auto">✨ New match</span>' : '<span class="pill pill-hist" style="margin-left:auto">Historical</span>'}
      </div>
      <div class="match-rationale">${esc(m.rationale)}</div>
      <div class="card-footer">
        <span class="pill pill-cause">${esc(causeName(m.cause))}</span>
        ${m.amount ? `<span class="amount-badge">${fmtAmt(m.amount)}</span>` : ''}
        <button class="btn btn-sm btn-primary ml-auto match-draft-btn" data-donor="${esc(m.donor)}" data-opp="${esc(m.opp)}">Draft outreach ↗</button>
      </div>`
    list.appendChild(card)
  })
  el.appendChild(list)
  el.querySelectorAll('.match-draft-btn').forEach(btn => {
    btn.addEventListener('click', () => prefillOutreachMatch(btn.dataset.donor, btn.dataset.opp))
  })
}

// ─── Outreach ─────────────────────────────────────────────────────────────────
function renderOutreach(el) {
  el.innerHTML = `
    <div>
      <div class="outreach-grid">
        <div>
          <div class="field-label">Opportunity</div>
          <select class="field-select" id="out-opp">
            <option value="">— Select opportunity —</option>
            ${openOpportunities.map(o => `<option value="${esc(o.title)}" ${state.selectedOpp===o.title?'selected':''}>${esc(o.title.slice(0,60))}${o.title.length>60?'…':''}</option>`).join('')}
          </select>
        </div>
        <div>
          <div class="field-label">Donor / Funder</div>
          <select class="field-select" id="out-donor">
            <option value="">— Select donor —</option>
            ${[...new Set(signals.map(s=>s.donor))].sort().map(d=>`<option value="${esc(d)}" ${state.selectedDonor===d?'selected':''}>${esc(d)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div style="margin-bottom:14px">
        <div class="field-label">Tone</div>
        <div class="tone-row" id="tone-row">
          ${['Formal','Warm & specific','Bold & compelling','Concise'].map(t=>`<button class="tone-btn ${state.tone===t?'active':''}" data-tone="${t}">${t}</button>`).join('')}
        </div>
      </div>
      <div style="margin-bottom:14px">
        <div class="field-label">Additional context <span style="text-transform:none;font-weight:400;color:var(--muted)">(optional)</span></div>
        <textarea class="field-textarea" id="out-context" rows="2" maxlength="400" placeholder="e.g. We have a board meeting August 5 and need lead donors committed before then…"></textarea>
        <div class="char-count">0/400</div>
      </div>
      <button class="btn btn-primary" id="gen-btn">✦ Generate letter</button>
      <div id="letter-area"></div>
    </div>`
  document.getElementById('out-context').addEventListener('input', function() {
    this.nextElementSibling.textContent = this.value.length + '/400'
  })
  document.getElementById('tone-row').querySelectorAll('.tone-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.tone = btn.dataset.tone
      document.querySelectorAll('.tone-btn').forEach(b => b.classList.toggle('active', b.dataset.tone === state.tone))
    })
  })
  document.getElementById('gen-btn').addEventListener('click', generateLetter)
}

function prefillOutreach(oppTitle) { state.selectedOpp = oppTitle; showPage('outreach') }
function prefillOutreachDonor(donor) { state.selectedDonor = donor; showPage('outreach') }
function prefillOutreachMatch(donor, opp) { state.selectedDonor = donor; state.selectedOpp = opp; showPage('outreach') }

async function generateLetter() {
  if (!canDraft()) { openLogin(); return }
  const opp   = document.getElementById('out-opp')?.value
  const donor = document.getElementById('out-donor')?.value
  if (!opp || !donor) { showToast('Please select an opportunity and a donor first.'); return }
  const ctx     = sanitizeInput(document.getElementById('out-context')?.value || '', 400)
  const oppObj  = opportunities.find(o => o.title === opp)
  const sigObj  = signals.find(s => s.donor === donor)
  const matchObj = matchesRaw.find(m => m.donor === donor && m.opp === opp)

  const prompt = [
    `You are a philanthropy outreach specialist. Write a ${state.tone.toLowerCase()} outreach letter.`,
    `Donor: ${donor}`,
    sigObj  ? `Donor signal: ${sigObj.title} — ${sigObj.desc}` : '',
    matchObj ? `Match rationale: ${matchObj.rationale}` : '',
    `Opportunity: ${opp}`,
    oppObj   ? `Organization: ${oppObj.org}. Description: ${oppObj.desc}. Amount: ${oppObj.amount ? fmtAmt(oppObj.amount) : 'unspecified'}. Location: ${oppObj.location}. URL: ${oppObj.url}` : '',
    `Cause: ${causeName(oppObj ? oppObj.cause : '')}`,
    ctx      ? `Additional context: ${ctx}` : '',
    'Rules: Address the donor by name. Reference their specific signal. Explain the match concisely. CTA under 200 words. Sign off: "The Philanthropy Connect Team". Output the letter only.'
  ].filter(Boolean).join('\n')

  const btn  = document.getElementById('gen-btn')
  const area = document.getElementById('letter-area')
  btn.disabled = true
  btn.innerHTML = '<span class="spinner"></span> Writing…'
  area.innerHTML = '<div style="padding:16px;color:var(--muted);font-size:13px"><span class="spinner spinner-dark"></span> Generating…</div>'

  try {
    const res = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        system: 'You are a professional philanthropy outreach writer. You write tailored, specific, concise outreach letters. Output only the letter text.',
        messages: [{ role: 'user', content: prompt }]
      })
    })
    if (!res.ok) throw new Error('API error ' + res.status)
    const data = await res.json()
    currentLetter = (data.content || []).map(b => b.text || '').join('')
    area.innerHTML = `
      <div class="letter-box" id="letter-text"></div>
      <div class="letter-actions">
        <button class="btn btn-sm" id="copy-btn">⎘ Copy letter</button>
        <button class="btn btn-sm" id="regen-btn">↺ Regenerate</button>
        ${oppObj?.url ? `<a href="${esc(oppObj.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm ml-auto">Apply / RFP ↗</a>` : ''}
      </div>`
    document.getElementById('letter-text').textContent = currentLetter
    document.getElementById('copy-btn').addEventListener('click', () => {
      navigator.clipboard.writeText(currentLetter).then(() => showToast('Letter copied to clipboard.'))
    })
    document.getElementById('regen-btn').addEventListener('click', generateLetter)
  } catch(e) {
    area.innerHTML = `<div style="padding:12px;color:var(--danger);font-size:13px">Failed to generate letter. Please try again.</div>`
  } finally {
    btn.disabled = false
    btn.innerHTML = '✦ Generate letter'
  }
}

// ─── Requests ─────────────────────────────────────────────────────────────────
function renderRequests(el) {
  el.innerHTML = `
    <div class="req-form">
      <h3>Submit a request</h3>
      <p>Ask our team for a custom match report, a warm introduction, or a curated shortlist for your organization. You can also email us at <a href="mailto:${CONTACT_EMAIL}" class="link-btn">${CONTACT_EMAIL}</a>.</p>
      <div class="form-row"><div class="field-label">Your organization</div><input class="field-input" id="req-org" type="text" maxlength="120" placeholder="Organization name"></div>
      <div class="form-row">
        <div class="field-label">Request type</div>
        <select class="field-select" id="req-type">
          <option value="">— Select type —</option>
          <option>Custom match report</option>
          <option>Warm introduction to a donor</option>
          <option>Curated shortlist by cause</option>
          <option>RFP deadline tracker</option>
          <option>Other</option>
        </select>
      </div>
      <div class="form-row">
        <div class="field-label">Cause area</div>
        <select class="field-select" id="req-cause">
          <option value="">— Select cause —</option>
          ${CAUSES.map(c=>`<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join('')}
        </select>
      </div>
      <div class="form-row">
        <div class="field-label">Details</div>
        <textarea class="field-textarea" id="req-details" rows="4" maxlength="800" placeholder="Describe what you need…"></textarea>
        <div class="char-count">0/800</div>
      </div>
      <div class="form-row"><div class="field-label">Contact email</div><input class="field-input" id="req-email" type="email" maxlength="120" placeholder="you@organization.org"></div>
      <button class="btn btn-primary" id="submit-req-btn">Submit request</button>
      <div class="form-hint">Submitting opens a pre-filled email in your email app. Press Send there to deliver it.</div>
      <div class="success-banner" id="req-success">
        <strong>One more step:</strong> press Send on the email draft to ${CONTACT_EMAIL}. We'll follow up within 2 business days of receiving it.
        <div class="success-actions">
          <span>No draft opened?</span>
          <a class="btn btn-sm" id="req-mail-link" href="mailto:${CONTACT_EMAIL}">Open email draft</a>
          <button class="btn btn-sm" id="req-copy-btn" type="button">⎘ Copy request text</button>
        </div>
      </div>
    </div>`
  document.getElementById('req-details').addEventListener('input', function() {
    this.nextElementSibling.textContent = this.value.length + '/800'
  })
  let requestText = ''
  document.getElementById('submit-req-btn').addEventListener('click', () => {
    // Values only go into a URL-encoded mailto link and the clipboard, so they are
    // trimmed rather than stripped, which keeps apostrophes and quotes intact
    const field = (id, maxLen) => document.getElementById(id).value.trim().slice(0, maxLen)
    const org     = field('req-org', 120)
    const type    = field('req-type', 80)
    const cause   = field('req-cause', 80)
    const details = field('req-details', 800)
    const email   = field('req-email', 120)
    if (!org)                         { showToast('Please enter your organization name.'); return }
    if (!type)                        { showToast('Please select a request type.'); return }
    if (!details || details.length<10){ showToast('Please add more detail about your request.'); return }
    if (!email || !email.includes('@')){ showToast('Please enter a valid email address.'); return }
    const subject = `Philanthropy Connect request: ${type} (${org})`
    const body = [
      `Organization: ${org}`,
      `Request type: ${type}`,
      `Cause area: ${cause ? causeName(cause) : 'Not specified'}`,
      `Contact email: ${email}`,
      '',
      'Details:',
      details
    ].join('\r\n')
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    requestText = `To: ${CONTACT_EMAIL}\r\nSubject: ${subject}\r\n\r\n${body}`
    document.getElementById('req-mail-link').href = mailto
    document.getElementById('req-success').style.display = 'block'
    window.location.href = mailto
  })
  document.getElementById('req-copy-btn').addEventListener('click', () => {
    navigator.clipboard.writeText(requestText)
      .then(() => showToast('Request copied. Paste it into an email to ' + CONTACT_EMAIL + '.'))
      .catch(() => showToast('Could not copy. Please email ' + CONTACT_EMAIL + '.'))
  })
}

// ─── Search ───────────────────────────────────────────────────────────────────
function scoreItem(fields, query) {
  const tokens = query.split(/\s+/).filter(Boolean)
  let score = 0
  for (const token of tokens) {
    let hit = false
    for (const val of fields) {
      if (!val) continue
      const s = String(val).toLowerCase()
      if (s.includes(token)) { score += s.startsWith(token) ? 2 : 1; hit = true }
    }
    if (!hit) return 0
  }
  return score
}

function highlight(text, query) {
  if (!query || !text) return esc(text)
  const tokens = query.split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const re = new RegExp('(' + tokens.join('|') + ')', 'gi')
  return esc(text).replace(re, '<mark>$1</mark>')
}

function handleSearch(raw) {
  const q = sanitizeInput(raw, 120)
  document.getElementById('search-clear').style.display = q ? 'block' : 'none'
  clearTimeout(searchDebounceTimer)
  searchDebounceTimer = setTimeout(() => {
    searchQuery = q.toLowerCase().trim()
    if (!searchQuery) {
      showPage(currentPage)
    } else {
      document.getElementById('page-title').textContent = 'Search results'
      document.getElementById('cause-filter-pills').style.display = 'none'
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'))
      renderSearchResults()
    }
  }, 220)
}

function renderSearchResults() {
  const el = document.getElementById('content-area')
  el.innerHTML = ''
  const q = searchQuery
  const oppHits = openOpportunities.map(o => ({ item: o, score: scoreItem([o.title,o.org,o.desc,o.location,causeName(o.cause)],q) })).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)
  const sigHits = signals.map(s => ({ item: s, score: scoreItem([s.title,s.donor,s.desc,causeName(s.cause),s.type,s.window],q) })).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)
  const matchHits = matchesRaw.map(m => ({ item: m, score: scoreItem([m.donor,m.opp,m.rationale,causeName(m.cause)],q) })).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)
  const total = oppHits.length + sigHits.length + matchHits.length
  document.getElementById('page-sub').textContent = total === 0 ? `No results for "${q}"` : `${total} result${total===1?'':'s'} for "${q}"`
  const wrap = document.createElement('div')
  if (!total) { wrap.innerHTML = `<div class="empty" style="padding-top:60px"><div class="empty-icon">🔍</div><div>No results for <strong>"${esc(q)}"</strong></div></div>`; el.appendChild(wrap); return }

  if (oppHits.length) {
    const h = document.createElement('div'); h.className='search-section-head'; h.textContent=`Opportunities (${oppHits.length})`; wrap.appendChild(h)
    const list = document.createElement('div'); list.className='card-list'
    oppHits.forEach(({item:o}) => {
      const card = document.createElement('div'); card.className='opp-card'
      card.innerHTML=`<div class="card-header"><div><div class="card-title">${highlight(o.title,q)}</div><div class="card-org">${highlight(o.org,q)}</div></div>${o.amount?`<div class="amount-badge ml-auto">${fmtAmt(o.amount)}</div>`:''}</div><div class="card-desc">${highlight(o.desc,q)}</div><div class="card-footer"><span class="pill pill-cause">${esc(causeName(o.cause))}</span><span class="pill pill-type">${esc(o.type.replace(/_/g,' '))}</span><a href="${esc(o.url)}" target="_blank" rel="noopener noreferrer" class="link-btn ml-auto">Apply ↗</a><button class="btn btn-sm btn-primary draft-btn" data-opp="${esc(o.title)}">Draft outreach</button></div>`
      list.appendChild(card)
    })
    list.querySelectorAll('.draft-btn').forEach(btn => btn.addEventListener('click', () => prefillOutreach(btn.dataset.opp)))
    wrap.appendChild(list)
  }
  if (sigHits.length) {
    const h = document.createElement('div'); h.className='search-section-head'; h.textContent=`Donor Signals (${sigHits.length})`; wrap.appendChild(h)
    const list = document.createElement('div'); list.className='card-list'
    sigHits.forEach(({item:s}) => {
      const card = document.createElement('div'); card.className='opp-card sig-card'+(s.window==='announced'?' announced':'')
      card.innerHTML=`<div class="card-header"><div style="flex:1"><div class="card-title">${highlight(s.title,q)}</div><div class="card-org">${highlight(s.donor,q)}</div></div>${s.window==='open'?'<span class="pill pill-open">⚡ Apply now</span>':'<span class="pill pill-ann">📢 Announced</span>'}</div><div class="card-desc">${highlight(s.desc,q)}</div><div class="card-footer"><span class="pill pill-cause">${esc(causeName(s.cause))}</span><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" class="link-btn ml-auto">Evidence ↗</a><button class="btn btn-sm btn-primary donor-btn" data-donor="${esc(s.donor)}">Draft outreach</button></div>`
      list.appendChild(card)
    })
    list.querySelectorAll('.donor-btn').forEach(btn => btn.addEventListener('click', () => prefillOutreachDonor(btn.dataset.donor)))
    wrap.appendChild(list)
  }
  if (matchHits.length) {
    const h = document.createElement('div'); h.className='search-section-head'; h.textContent=`Matches (${matchHits.length})`; wrap.appendChild(h)
    const list = document.createElement('div'); list.className='card-list'
    matchHits.forEach(({item:m}) => {
      const card = document.createElement('div'); card.className='match-card '+(m.isNew?'new-match':'hist-match')
      card.innerHTML=`<div class="match-flow"><span>${highlight(m.donor,q)}</span><span class="match-arrow">→</span><span>${highlight(m.opp,q)}</span>${m.isNew?'<span class="pill pill-open" style="margin-left:auto">✨ New</span>':''}</div><div class="match-rationale">${highlight(m.rationale,q)}</div><div class="card-footer"><span class="pill pill-cause">${esc(causeName(m.cause))}</span>${m.amount?`<span class="amount-badge">${fmtAmt(m.amount)}</span>`:''}<button class="btn btn-sm btn-primary ml-auto match-draft-btn" data-donor="${esc(m.donor)}" data-opp="${esc(m.opp)}">Draft ↗</button></div>`
      list.appendChild(card)
    })
    list.querySelectorAll('.match-draft-btn').forEach(btn => btn.addEventListener('click', () => prefillOutreachMatch(btn.dataset.donor, btn.dataset.opp)))
    wrap.appendChild(list)
  }
  el.appendChild(wrap)
}

// Wire search input
document.getElementById('global-search').addEventListener('input', e => handleSearch(e.target.value))
document.getElementById('global-search').addEventListener('keydown', e => { if (e.key==='Escape') clearSearch() })
document.getElementById('search-clear').addEventListener('click', clearSearch)

function clearSearch() {
  document.getElementById('global-search').value = ''
  document.getElementById('search-clear').style.display = 'none'
  searchQuery = ''
  showPage(currentPage)
  document.getElementById('global-search').focus()
}

// ─── Boot: public landing page ────────────────────────────────────────────────
// Sidebar badge counts come from the data, not the HTML (index.html values are placeholders)
document.querySelector('#nav-opps .nav-badge').textContent = openOpportunities.length
document.querySelector('#nav-signals .nav-badge').textContent = signals.length
document.querySelector('#nav-matches .nav-badge').textContent = matchesRaw.length
applyAccess()
showHero()
