// HTML rendering shared by the static build and the browser. Returns strings; no DOM, no Node.
import { SITE_URL, SITE_NAME, CONTACT_EMAIL, STRIPE_MONTHLY_URL, STRIPE_ANNUAL_URL, STRIPE_TEAM_ANNUAL_URL, STRIPE_PORTAL_URL } from './site.js'
import { CATEGORIES, QUESTIONS } from './content.js'
import {
  APPLICANTS, SIZES, STATES, fmtAmount, fmtDate, hasDate, isOpen, isRolling, freshness, whyYouMightMatch,
  isStrongMatch, statedRequirements, googleCalendarUrl, filterOpportunities, opportunitySlugs
} from './core.js'

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

// Everything the page functions need, derived once from the JSON files
export const billingUrl = STRIPE_PORTAL_URL || `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Manage my Pro billing')}`

export function createSite({ opportunities, signals, causes }, today) {
  const names = Object.fromEntries(causes.map(c => [c.slug, c.name]))
  const slugs = opportunitySlugs(opportunities)
  const open = opportunities.filter(o => isOpen(o, today))
  const counts = {}
  open.forEach(o => { counts[o.cause] = (counts[o.cause] || 0) + 1 })
  const sortedCauses = [...causes].sort((a, b) => a.name.localeCompare(b.name))
  return { opportunities, open, signals, causes: sortedCauses, names, slugs, counts, today }
}

export const oppPath = (site, o) => `/opportunities/${site.slugs.get(o.id)}/`
export const causePath = slug => `/causes/${slug}/`
export const questionPath = q => `/${q.category}/${q.slug}/`

// ─── Cards ───────────────────────────────────────────────────────────────────
// view: { ctx, showDays, saved:Set, closed:Set, expanded }
export function card(site, o, view = {}) {
  const ctx = view.ctx || {}
  const saved = view.saved?.has(o.id)
  const reported = view.closed?.has(o.id)
  const fresh = freshness(o, site.today)
  const why = whyYouMightMatch(o, ctx, site.names, view.showDays ? site.today : '')
  const needs = statedRequirements(o)
  const loi = o.unsolicitedLoi === true ? 'Yes: you can apply or send an inquiry without an invitation.'
    : o.unsolicitedLoi === false ? 'No: by invitation only.' : 'Not known. Ask the funder.'
  const report = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Closed grant report: ' + o.title)}&body=${encodeURIComponent(`This listing appears to be closed.\r\n\r\nListing: ${o.title} (${o.org})\r\nPage: ${SITE_URL}${oppPath(site, o)}\r\nSource: ${o.url}\r\n\r\nWhat I saw: `)}`
  return `<article class="opp-card${reported ? ' reported' : ''}" data-id="${o.id}"${hasDate(o) ? ` data-deadline="${esc(o.deadline)}"` : ''}>
  <div class="card-header">
    <div class="card-heading"><h3 class="card-title"><a href="${oppPath(site, o)}">${esc(o.title)}</a></h3><div class="card-org">${esc(o.org)}</div></div>
    ${o.amount ? `<div class="amount-badge ml-auto">${fmtAmount(o.amount)}</div>` : ''}
  </div>
  <div class="badges">
    <span class="pill badge-${fresh.kind}">${esc(fresh.label)}</span>
    ${isStrongMatch(o, ctx) ? '<span class="pill badge-strong">★ Strong Match</span>' : ''}
  </div>
  <p class="card-desc">${esc(o.desc)}</p>
  <div class="why"><div class="why-title">Why You Might Match</div><ul>${why.map(b => `<li>${esc(b)}</li>`).join('')}</ul></div>
  <details class="ready"${view.expanded ? ' open' : ''}>
    <summary>Are You Ready to Apply?</summary>
    <dl>
      <dt>Who can apply</dt><dd>${(o.eligibility || []).length ? esc(o.eligibility.join(', ')) : 'Not stated in this listing. Check the grant guidelines.'}</dd>
      <dt>Open to unsolicited applications or LOIs</dt><dd>${esc(loi)}</dd>
      <dt>Requirements mentioned in this listing</dt><dd>${needs.length ? `<ul>${needs.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : 'None stated. Check the grant guidelines for required materials.'}</dd>
    </dl>
    <fieldset class="checklist"><legend>Your checklist</legend>
      <label><input type="checkbox"> We are an eligible applicant</label>
      <label><input type="checkbox"> We have read the grant guidelines</label>
      <label><input type="checkbox"> We know the deadline and time zone</label>
    </fieldset>
  </details>
  <div class="card-footer">
    <a class="pill pill-cause" href="${causePath(o.cause)}">${esc(site.names[o.cause] || o.cause)}</a>
    <span class="pill pill-type">${esc(o.type.replace(/_/g, ' '))}</span>
    <span class="card-meta">📍 ${esc(o.location)}</span>
    <span class="card-meta">${hasDate(o) ? `Deadline ${fmtDate(o.deadline)}` : isRolling(o) ? 'Rolling deadline' : 'No single deadline listed'}</span>
  </div>
  <div class="card-actions">
    <a class="btn btn-sm btn-primary" href="${esc(o.url)}" target="_blank" rel="noopener noreferrer">Grant Guidelines ↗</a>
    <button type="button" class="btn btn-sm js-only" data-action="save" aria-pressed="${saved ? 'true' : 'false'}">${saved ? '★ Saved' : '☆ Save'}</button>
    ${hasDate(o) ? `<button type="button" class="btn btn-sm js-only" data-action="ics">Add Deadline to Calendar</button>
    <a class="link-btn" href="${esc(googleCalendarUrl(o))}" target="_blank" rel="noopener noreferrer">Google Calendar ↗</a>` : ''}
    <a class="link-btn" href="/letter-of-inquiry/?id=${o.id}" rel="nofollow">Draft an LOI</a>
    <span class="ml-auto report">${reported
      ? `You reported this closed. <a class="link-btn" href="${esc(report)}">Email the report</a> <button type="button" class="link-like js-only" data-action="unreport">Undo</button>`
      : '<button type="button" class="link-like js-only" data-action="report">Report Closed Grant</button>'}</span>
  </div>
</article>`
}

export function cardList(site, opps, view) {
  return `<div class="card-list">${opps.map(o => card(site, o, view)).join('\n')}</div>`
}

export function results(site, filters, view = {}) {
  const r = filterOpportunities(site.opportunities, filters, site.today, site.names)
  const ctx = { ...filters }
  if (view.rankStrong) r.matches.sort((a, b) => isStrongMatch(b, ctx) - isStrongMatch(a, ctx))
  const v = { ...view, ctx }
  const total = r.matches.length + r.confirm.length
  let html = `<h2 class="search-section-head" aria-live="polite">${r.matches.length} open ${r.matches.length === 1 ? 'opportunity' : 'opportunities'}</h2>`
  if (r.matches.length) html += cardList(site, r.matches, v)
  if (r.confirm.length) html += `<h2 class="search-section-head">Confirm eligibility first (${r.confirm.length})</h2>
    <p class="hint">These funders do not say whether your applicant type can apply.</p>${cardList(site, r.confirm, v)}`
  if (!total) html += `<div class="empty"><div class="empty-icon">🔍</div>No open listings match all of that. Try removing a filter, or <a href="/submit-request/">suggest a grant or funder</a>.</div>`
  if (r.unknownSize) html += `<p class="hint">${r.unknownSize} more ${r.unknownSize === 1 ? 'listing does' : 'listings do'} not state a grant size and ${r.unknownSize === 1 ? 'is' : 'are'} hidden by the size filter.</p>`
  return html
}

export function updates(site, list) {
  if (!list.length) return ''
  return `<div class="card-list">${list.map(s => `<article class="opp-card sig-card${s.window === 'announced' ? ' announced' : ''}" data-url="${esc(s.url)}">
    <div class="card-header"><div class="card-heading"><h3 class="card-title">${esc(s.title)}</h3><div class="card-org">${esc(s.donor)}</div></div>
    ${s.window === 'open' ? '<span class="pill pill-open">Currently accepting applications</span>' : '<span class="pill pill-ann">📢 Opening later</span>'}</div>
    <p class="card-desc">${esc(s.desc)}</p>
    <div class="card-footer"><a class="pill pill-cause" href="${causePath(s.cause)}">${esc(site.names[s.cause] || s.cause)}</a>
    <a class="link-btn ml-auto" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Funder page ↗</a></div>
  </article>`).join('\n')}</div>`
}

// Signals whose related listing has closed are not repeated as "open"
export function liveSignals(site) {
  const closedUrls = new Set(site.opportunities.filter(o => !isOpen(o, site.today)).map(o => o.url))
  return site.signals.filter(s => !closedUrls.has(s.url))
}

// ─── Shared chrome ───────────────────────────────────────────────────────────
const option = (value, label, selected, disabled) =>
  `<option value="${esc(value)}"${value === selected ? ' selected' : ''}${disabled ? ' disabled' : ''}>${esc(label)}</option>`

function placeOptions(selected, anyLabel) {
  return option('', anyLabel, selected) + option('us', 'United States', selected) + option('intl', 'Outside the U.S.', selected) +
    Object.entries(STATES).map(([code, name]) => option(code, name, selected)).join('')
}
const causeOptions = (site, selected, anyLabel) =>
  option('', anyLabel, selected) + site.causes.map(c => option(c.slug, `${c.name} (${site.counts[c.slug] || 0})`, selected)).join('')
const article = label => (/^[aeio]/i.test(label) ? 'an ' : 'a ') + label

export function wizard(site, f = {}) {
  return `<form class="wizard" id="wizard" action="/why-you-might-match/" method="get" aria-label="Smart Match">
  <span class="wizard-label">Smart Match</span>
  <span>I represent</span>
  <select name="who" class="filter-select" aria-label="Applicant type">${option('', 'choose who you are', f.who)}${APPLICANTS.map(a => option(a.key, article(a.label), f.who)).join('')}</select>
  <span>in</span>
  <select name="place" class="filter-select" aria-label="Your location">${placeOptions(f.place, 'choose a location')}</select>
  <span>seeking funding for</span>
  <select name="cause" class="filter-select" aria-label="Cause area">${causeOptions(site, f.cause, 'any cause')}</select>
  <button type="submit" class="btn btn-sm btn-primary">Show matches</button>
</form>`
}

export function filterBar(site, f = {}) {
  return `<form class="filter-bar" id="filters" aria-label="Filter opportunities">
  <label>Cause Area<select name="cause" class="filter-select">${causeOptions(site, f.cause, 'All causes')}</select></label>
  <label>Where They Fund<select name="place" class="filter-select">${placeOptions(f.place, 'Anywhere')}</select></label>
  <label>Who Can Apply<select name="who" class="filter-select">${option('', 'Anyone', f.who)}${APPLICANTS.map(a => option(a.key, a.label, f.who)).join('')}</select></label>
  <label>Typical Grant Size<select name="size" class="filter-select">${option('', 'Any size', f.size)}${SIZES.map(s => option(s.key, s.label, f.size)).join('')}</select></label>
  <label>Deadline Status<select name="status" class="filter-select">${option('', 'Any open', f.status)}${option('dated', 'Open, with a deadline', f.status)}${option('rolling', 'Rolling', f.status)}</select></label>
  <button type="reset" class="btn btn-sm js-only">Clear all</button>
</form>`
}

const NAV = [
  ['Discover', [['/', '🏠', 'Home', 'home'], ['/opportunities/', '🎯', 'Open Opportunities', 'opps'], ['/why-you-might-match/', '✨', 'Why You Might Match', 'why'],
    ['/causes/', '🗂️', 'Browse Causes', 'causes'], ['/questions/', '❓', 'Funding Questions', 'questions']]],
  ['Act', [['/shortlist/', '⭐', 'My Shortlist', 'shortlist'], ['/letter-of-inquiry/', '✉️', 'Write an LOI', 'loi'], ['/submit-request/', '💬', 'Share Feedback or a Testimonial', 'feedback'], ['/pricing/', '💎', 'Upgrade to Pro', 'pricing']]]
]

// In every page footer, so it is always in the static HTML. The About dialog copies it when first opened,
// which keeps the text from appearing twice in views that ignore styling.
const ABOUT = `<h2 class="about-title" id="about-footer-title">About Philanthropy Connect</h2>
<p>Finding the right funding shouldn't require a full-time grant researcher. Philanthropy Connect helps you find real, active funding opportunities without wading through confusing grant jargon. Search by voice or keyword and see the foundations ready to support your work.</p>
<figure class="pull-quote"><blockquote><p>"Do not withhold good from those who deserve it when it's in your power to help them."</p></blockquote><figcaption>— Proverbs 3:27 (NLT)</figcaption></figure>`

function shell(site, page) {
  const nav = NAV.map(([label, items]) => `<div class="nav-section"><div class="nav-label">${label}</div>${items.map(([href, icon, text, key]) =>
    `<a class="nav-item${page.nav === key ? ' active' : ''}" href="${href}"${page.nav === key ? ' aria-current="page"' : ''}><span class="nav-icon">${icon}</span><span class="nav-text">${text}</span>${
      key === 'opps' ? `<span class="nav-badge">${site.open.length}</span>` : key === 'shortlist' ? '<span class="nav-badge" id="shortlist-count" hidden></span>' : ''}</a>`).join('')}</div>`).join('')
  const crumbs = page.crumbs ? `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${[['Home', '/'], ...page.crumbs].map(([text, href], i, all) =>
    i === all.length - 1 ? `<li aria-current="page">${esc(text)}</li>` : `<li><a href="${href}">${esc(text)}</a></li>`).join('')}</ol></nav>` : ''
  return `<div id="app" class="visible">
  <nav class="sidebar sidebar-rel" id="sidebar" aria-label="Main">
    <div class="sidebar-top"><a class="sidebar-brand" href="/">Philanthropy<span>Connect</span></a><span class="pro-badge" hidden>💎 Pro Active</span></div>
    <button type="button" class="sidebar-toggle" id="sidebar-toggle" title="Toggle sidebar" aria-label="Toggle sidebar">⟨</button>
    ${nav}
    <div class="sidebar-footer"><a class="sidebar-contact" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></div>
  </nav>
  <div class="sidebar-backdrop" id="sidebar-backdrop" aria-hidden="true"></div>
  <div class="main">
    <header class="topbar">
      <button type="button" class="menu-btn" id="menu-btn" aria-label="Open navigation menu" aria-expanded="false" aria-controls="sidebar">☰</button>
      <form class="request-bar" id="request-bar" role="search" action="/opportunities/" method="get">
        <span class="search-icon" aria-hidden="true">🔍</span>
        <input class="search-bar" id="global-search" name="q" type="search" maxlength="160" autocomplete="off" aria-label="Describe the funding you need" placeholder="Try: veterans arts grants for a nonprofit in Ohio">
        <button type="button" class="mic-btn" id="mic-btn" aria-label="Search by voice" aria-pressed="false" title="Search by voice. Your browser may send audio to its speech service." hidden>🎤</button>
        <button type="submit" class="btn btn-primary">Find funding</button>
      </form>
      <a class="about-link" id="about-link" href="#about">About</a>
      <a class="pro-link" href="/pricing/" aria-label="Upgrade to Pro">💎 <span>Upgrade to Pro</span></a>
      <div class="request-status" id="request-status" aria-live="polite"></div>
    </header>
    <main class="content" id="content-area" data-page="${page.kind}" data-topic="${esc(JSON.stringify(page.topic || {}))}">
      ${page.noWizard ? '' : wizard(site, page.topic?.causes ? { cause: page.topic.causes[0], who: page.topic.who, place: page.topic.place } : page.topic)}
      ${crumbs}
      <h1 class="page-h1">${esc(page.h1)}</h1>
      ${page.lead ? `<p class="lead">${esc(page.lead)}</p>` : ''}
      ${page.body}
      <footer class="page-footer">
        <section class="about-block" id="about" aria-labelledby="about-footer-title">${ABOUT}</section>
        <p>Listings are summaries. Always confirm dates, amounts and eligibility in the funder's own grant guidelines.</p>
        <p><a href="/questions/">Funding questions</a> · <a href="/causes/">Cause areas</a> · <a href="/submit-request/">Share Feedback or a Testimonial</a></p>
      </footer>
    </main>
  </div>
</div>
<dialog class="about-dialog" id="about-dialog" aria-labelledby="about-dialog-title" hidden>
  <div class="about-panel">
    <form method="dialog"><button type="submit" class="about-close" aria-label="Close">✕</button></form>
  </div>
</dialog>
<div class="toast" id="toast" role="status"></div>`
}

export function head(page) {
  const url = SITE_URL + page.path
  const ld = (page.jsonld || []).concat(page.crumbs ? [{
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'], ...page.crumbs].map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_URL + href }))
  }] : [])
  return `<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex, follow">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
${ld.map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}`
}

export const body = (site, page) => shell(site, page)

// ─── Pages ───────────────────────────────────────────────────────────────────
const title = text => `${text} | ${SITE_NAME}`
const clip = (text, n = 158) => text.length <= n ? text : text.slice(0, text.lastIndexOf(' ', n - 1)) + '…'
const questionLinks = list => `<ul class="link-list">${list.map(q => `<li><a href="${questionPath(q)}">${esc(q.question)}</a></li>`).join('')}</ul>`
const textOf = q => [q.summary, ...q.body.map(b => typeof b === 'string' ? b : b.h ? b.h + ':' : b.list.join(' '))].join(' ')

function homePage(site) {
  const soon = filterOpportunities(site.opportunities, {}, site.today).matches
  const funded = site.causes.filter(c => site.counts[c.slug])
  return {
    path: '/', kind: 'home', nav: 'home',
    title: title('Grant & Donor Matching for Nonprofits and Researchers'),
    description: 'Find open grants for nonprofits and researchers, see why you might match, check eligibility and deadlines, and draft a letter of inquiry. Free to use.',
    h1: 'Find grants you can actually apply for',
    lead: 'Grant & Donor Matching for nonprofits, schools and researchers. Say or type what you need, and see why each funder might fit.',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL + '/' },
      { '@context': 'https://schema.org', '@type': 'Organization', name: SITE_NAME, url: SITE_URL + '/', email: CONTACT_EMAIL }],
    body: `<div class="stats-strip">
      <div class="stat-card"><div class="stat-num green">${site.open.length}</div><div class="stat-label">Open opportunities</div></div>
      <div class="stat-card"><div class="stat-num amber">${site.open.filter(hasDate).length}</div><div class="stat-label">With a closing date</div></div>
      <div class="stat-card"><div class="stat-num green">${site.open.filter(isRolling).length}</div><div class="stat-label">Rolling</div></div>
      <div class="stat-card"><div class="stat-num">${funded.length}</div><div class="stat-label">Cause areas funded</div></div></div>
    <h2 class="search-section-head">Closing soonest</h2>${cardList(site, soon.slice(0, 4))}
    <p><a class="btn btn-primary" href="/opportunities/">See all open opportunities</a></p>
    <h2 class="search-section-head">Causes with open funding</h2>
    <ul class="chip-list">${funded.map(c => `<li><a class="donor-chip" href="${causePath(c.slug)}">${esc(c.name)}</a></li>`).join('')}</ul>
    <h2 class="search-section-head">Browse funding questions by topic</h2>
    <ul class="chip-list">${Object.entries(CATEGORIES).map(([key, c]) => `<li><a class="donor-chip" href="/${key}/">${esc(c.title)}</a></li>`).join('')}</ul>
    <h2 class="search-section-head">Common funding questions</h2>${questionLinks(QUESTIONS.filter(q => ['individual-or-startup-without-501c3', 'what-is-a-fiscal-sponsor', 'letter-of-inquiry', 'find-local-funders', 'mental-health-and-neurodevelopmental-research', 'california-nonprofit-grants', 'matching-grants-no-match', 'unsolicited-loi-foundations'].includes(q.slug)))}
    <p><a href="/questions/">See all ${QUESTIONS.length} funding questions</a></p>
    ${feedbackForm({ hidden: true })}`
  }
}

function opportunitiesPage(site) {
  return {
    path: '/opportunities/', kind: 'results', nav: 'opps', crumbs: [['Open Opportunities', '/opportunities/']],
    title: title('Open Grant Opportunities'),
    description: `${site.open.length} open grant opportunities with deadlines, grant sizes and eligibility. Filter by cause, location, applicant type and size.`,
    h1: 'Open Grant Opportunities',
    lead: 'Filter by cause, location, who can apply and grant size. Expired deadlines are hidden.',
    body: `${filterBar(site)}<div data-results="list">${results(site, {})}</div>`
  }
}

function whyPage(site) {
  return {
    path: '/why-you-might-match/', kind: 'results', nav: 'why', crumbs: [['Why You Might Match', '/why-you-might-match/']],
    title: title('Why You Might Match: Grant Fit for Your Organization'),
    description: 'Tell us who you are, where you work and your cause, and see plain-English reasons each open funder might fit, built from the listing details.',
    h1: 'Why You Might Match',
    lead: 'Fill in the blanks above or use the filters. Each reason comes from the listing: cause, location, grant size, eligibility and deadline.',
    body: `${filterBar(site)}<div data-results="why">${results(site, {})}</div>
    <h2 class="search-section-head">Funding Updates</h2>${updates(site, liveSignals(site))}`
  }
}

function causesPage(site) {
  return {
    path: '/causes/', kind: 'page', nav: 'causes', crumbs: [['Cause Areas', '/causes/']],
    title: title('Browse Grants by Cause Area'),
    description: 'Browse grant opportunities by cause area, from arts and education to veterans, water, workforce development and more.',
    h1: 'Browse Grants by Cause Area',
    body: `<ul class="cause-index">${site.causes.map(c => `<li><a href="${causePath(c.slug)}">${esc(c.name)}</a> <span>${site.counts[c.slug] ? `${site.counts[c.slug]} open` : 'no open listing'}</span></li>`).join('')}</ul>`
  }
}

function causePage(site, c) {
  const opps = filterOpportunities(site.opportunities, { cause: c.slug }, site.today).matches
  const news = liveSignals(site).filter(s => s.cause === c.slug)
  const related = QUESTIONS.filter(q => q.topic.causes?.includes(c.slug))
  const general = QUESTIONS.filter(q => ['find-local-funders', 'unsolicited-proposals', 'letter-of-inquiry'].includes(q.slug))
  const lead = opps.length
    ? `${opps.length} open ${c.name} funding ${opps.length === 1 ? 'opportunity' : 'opportunities'} with deadlines, grant sizes and eligibility.`
    : `We have no verified open ${c.name} listing right now. Listings are added as funders open new cycles.`
  return {
    path: causePath(c.slug), kind: 'topic', nav: 'causes', topic: { cause: c.slug },
    crumbs: [['Cause Areas', '/causes/'], [c.name, causePath(c.slug)]],
    title: title(`${c.name} Grants`), description: clip(`${lead} See why you might match and how to apply.`), h1: `${c.name} Grants`, lead,
    // Pages with nothing to show are kept out of search results until a listing or update exists
    noindex: !opps.length && !news.length,
    jsonld: opps.length || news.length ? [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${c.name} Grants`, url: SITE_URL + causePath(c.slug) }] : [],
    body: `${opps.length ? `<h2 class="search-section-head">Open opportunities</h2>${cardList(site, opps, { ctx: { cause: c.slug } })}`
      : '<p><a class="btn btn-primary" href="/opportunities/">See all open opportunities</a> <a class="btn" href="/submit-request/">Suggest a grant or funder</a></p>'}
    ${news.length ? `<h2 class="search-section-head">Funding Updates</h2>${updates(site, news)}` : ''}
    <h2 class="search-section-head">Related Funding Questions</h2>${questionLinks([...related, ...general].slice(0, 4))}`
  }
}

function opportunityPage(site, o) {
  const path = oppPath(site, o)
  const same = site.open.filter(x => x.cause === o.cause && x.id !== o.id).slice(0, 3)
  const related = QUESTIONS.filter(q => q.topic.causes?.includes(o.cause))
  const general = QUESTIONS.filter(q => ['letter-of-inquiry', 'documents-needed-to-apply', 'why-applications-get-rejected'].includes(q.slug))
  const when = hasDate(o) ? `Deadline ${fmtDate(o.deadline)}.` : isRolling(o) ? 'Rolling deadline.' : ''
  return {
    path, kind: 'opportunity', nav: 'opps', topic: { cause: o.cause }, oppId: o.id,
    crumbs: [['Open Opportunities', '/opportunities/'], [o.title, path]],
    title: title(o.title), h1: o.title, lead: `${o.org}. ${o.amount ? `Up to ${fmtAmount(o.amount)}. ` : ''}${when}`,
    description: clip(`${o.org}: ${o.amount ? `up to ${fmtAmount(o.amount)}. ` : ''}${when} ${o.desc}`),
    jsonld: [{ '@context': 'https://schema.org', '@type': 'MonetaryGrant', name: o.title, description: o.desc, url: SITE_URL + path,
      funder: { '@type': 'Organization', name: o.org, url: o.url },
      ...(o.amount ? { amount: { '@type': 'MonetaryAmount', currency: 'USD', maxValue: o.amount } } : {}) }],
    body: `<div class="closed-banner" id="closed-banner" hidden>This deadline has passed. <a href="/opportunities/">See open opportunities</a>.</div>
    ${card(site, o, { ctx: { cause: o.cause }, expanded: true })}
    ${same.length ? `<h2 class="search-section-head">More in ${esc(site.names[o.cause])}</h2>${cardList(site, same, { ctx: { cause: o.cause } })}` : ''}
    <h2 class="search-section-head">Related Funding Questions</h2>${questionLinks([...related, ...general].slice(0, 4))}`
  }
}

function questionsPage(site) {
  return {
    path: '/questions/', kind: 'page', nav: 'questions', crumbs: [['Funding Questions', '/questions/']],
    title: title('Funding Questions Nonprofits and Researchers Ask'),
    description: 'Clear answers on grant eligibility, fiscal sponsorship, letters of inquiry, budgets, causes and international funding.',
    h1: 'Funding Questions',
    body: `<ul class="chip-list">${Object.entries(CATEGORIES).map(([key, c]) => `<li><a class="donor-chip" href="/${key}/">${esc(c.title)}</a></li>`).join('')}</ul>` + Object.entries(CATEGORIES).map(([key, c]) => `<h2 class="search-section-head"><a href="/${key}/">${esc(c.title)}</a></h2>${questionLinks(QUESTIONS.filter(q => q.category === key))}`).join('')
  }
}

function categoryPage(site, key) {
  const c = CATEGORIES[key]
  return {
    path: `/${key}/`, kind: 'page', nav: 'questions', crumbs: [['Funding Questions', '/questions/'], [c.title, `/${key}/`]],
    title: title(c.title), description: c.blurb, h1: c.title, lead: c.blurb,
    body: questionLinks(QUESTIONS.filter(q => q.category === key))
  }
}

// Listings shown under an answer
const NO_MATCH = /no (match|matching|cost[- ]shar)/i
export function topicListings(site, topic) {
  if (topic.causes) return { matches: site.open.filter(o => topic.causes.includes(o.cause)), confirm: [] }
  if (topic.noMatch) return { matches: site.open.filter(o => NO_MATCH.test(o.desc)).slice(0, 4), confirm: [] }
  const r = filterOpportunities(site.opportunities, { who: topic.who, place: topic.place }, site.today)
  // A preferred cause goes first; the sort is stable, so deadline order is kept otherwise
  const matches = [...r.matches].sort((a, b) => (b.cause === topic.prefer) - (a.cause === topic.prefer))
  return { matches: matches.slice(0, 4), confirm: r.matches.length ? [] : r.confirm.slice(0, 4) }
}

function questionPage(site, q) {
  const path = questionPath(q)
  const c = CATEGORIES[q.category]
  const { matches, confirm } = topicListings(site, q.topic)
  const ctx = { cause: q.topic.causes?.[0], who: q.topic.who, place: q.topic.place }
  // Bullets speak to the topic of the card's own cause when the page covers several
  const list = opps => `<div class="card-list">${opps.map(o => card(site, o, { ctx: q.topic.causes?.includes(o.cause) ? { ...ctx, cause: o.cause } : ctx })).join('\n')}</div>`
  const bodyHtml = q.body.map(b => typeof b === 'string' ? `<p>${esc(b)}</p>` : b.h ? `<h2>${esc(b.h)}</h2>` : `<ul>${b.list.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')
  return {
    path, kind: 'topic', nav: 'questions', topic: q.topic,
    crumbs: [['Funding Questions', '/questions/'], [c.title, `/${q.category}/`], [q.question, path]],
    title: title(q.question), description: clip(q.summary), h1: q.question, lead: q.summary,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', url: SITE_URL + path, mainEntity: [{ '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: textOf(q) } }] }],
    body: `<div class="answer">${bodyHtml}${q.slug === 'letter-of-inquiry' ? '<p><a class="btn btn-primary" href="/letter-of-inquiry/">Open the LOI tool</a></p>' : ''}</div>
    ${q.fiscalSponsorNote ? `<aside class="callout"><strong>Applying as an individual?</strong> Most listings here require an eligible organization, so you would usually need a <a href="/eligibility-and-requirements/what-is-a-fiscal-sponsor/">fiscal sponsor</a>. Check each program's rules, because some do not accept sponsored applications.</aside>` : ''}
    ${q.pro ? '<aside class="callout">Need help drafting your Letter of Inquiry or exporting a custom shortlist? <a href="/pricing/">Upgrade to Philanthropy Connect Pro</a>.</aside>' : ''}
    ${matches.length ? `<h2 class="search-section-head">Matching funding open now</h2>${list(matches)}` : ''}
    ${confirm.length ? `<h2 class="search-section-head">Confirm eligibility first</h2><p class="hint">No listing states that it accepts your applicant type. These are open to 501(c)(3)s or do not say: ask the funder.</p>${list(confirm)}` : ''}
    ${!matches.length && !confirm.length ? '<p class="hint">No matching listing is open right now. <a href="/opportunities/">See all open opportunities</a>.</p>' : ''}
    <h2 class="search-section-head">Related Funding Questions</h2>${questionLinks(q.related.map(slug => QUESTIONS.find(x => x.slug === slug)).filter(Boolean))}`
  }
}

function shortlistPage() {
  return {
    path: '/shortlist/', kind: 'shortlist', nav: 'shortlist', noindex: true, noWizard: true, crumbs: [['My Shortlist', '/shortlist/']],
    title: title('My Shortlist'), description: 'Your saved funding opportunities.', h1: 'My Shortlist',
    lead: 'Saved on this device only. Pro members can export it as a spreadsheet file or print a checklist.',
    body: `<div class="filter-bar js-only"><button type="button" class="btn btn-sm btn-primary" id="export-csv">⬇ Download CSV</button>
      <button type="button" class="btn btn-sm" id="print-list">🖨 Print checklist</button></div>
    <div id="print-checklist"></div><div data-results="shortlist"><div class="empty">Nothing saved yet. Use ☆ Save on any opportunity.</div></div>
    <noscript><p>The shortlist needs JavaScript.</p></noscript>`
  }
}

function loiPage(site) {
  const field = (name, label, rows) => `<div class="form-row"><label class="field-label" for="loi-${name}">${label}</label>${rows
    ? `<textarea class="field-textarea" id="loi-${name}" name="${name}" rows="${rows}" maxlength="900"></textarea>`
    : `<input class="field-input" id="loi-${name}" name="${name}" maxlength="160">`}</div>`
  return {
    path: '/letter-of-inquiry/', kind: 'loi', nav: 'loi', noWizard: true, crumbs: [['Letter of Inquiry Tool', '/letter-of-inquiry/']],
    title: title('Letter of Inquiry (LOI) Template Builder'),
    description: 'Build a letter of inquiry draft for a grant in your browser. Nothing is uploaded: copy it, download it or open it in your email app.',
    h1: 'Letter of Inquiry Template Builder',
    lead: 'Answer a few questions to get a draft. It is built in your browser and nothing is sent anywhere.',
    body: `<form class="req-form" id="loi-form">
      <div class="form-row"><label class="field-label" for="loi-opp">Opportunity</label><select class="field-select" id="loi-opp" name="opp">${option('', 'Another funder')}${site.open.map(o => option(String(o.id), o.title)).join('')}</select></div>
      ${field('funder', 'Funder name (if not listed above)')}${field('org', 'Your organization')}${field('mission', 'Mission, in one sentence', 2)}
      ${field('need', 'The need', 3)}${field('approach', 'Your approach', 3)}${field('results', 'Expected results', 2)}
      ${field('amount', 'Amount requested')}${field('budget', 'Total project budget')}${field('name', 'Your name and title')}${field('contact', 'Your email and phone')}
    </form>
    <h2 class="search-section-head">Your draft</h2>
    <p class="hint">Free includes one letter per session. <a href="/pricing/">Pro</a> has no limit.</p>
    <div class="letter-box" id="loi-output">The draft appears here when JavaScript is enabled.</div>
    <div class="letter-actions js-only"><button type="button" class="btn btn-sm btn-primary" id="loi-copy">⎘ Copy letter</button>
      <button type="button" class="btn btn-sm" id="loi-download">⬇ Download .txt</button><a class="btn btn-sm" id="loi-mail" href="mailto:">Open in email app</a></div>
    <p class="hint">Check the funder's grant guidelines for length limits and required questions before sending.</p>`
  }
}

// Netlify registers a form from the built HTML, so the field names here are what it accepts.
// The home page carries a hidden copy so the form is also present in dist/index.html.
const FEEDBACK_FORM = 'feedback-testimonials'
const feedbackForm = ({ hidden } = {}) => `<form ${hidden ? 'hidden' : 'class="req-form" id="feedback-form"'} name="${FEEDBACK_FORM}" method="POST" data-netlify="true" netlify-honeypot="bot-field">
      <input type="hidden" name="form-name" value="${FEEDBACK_FORM}" />
      <p hidden><label>Leave this field empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
      <div class="form-row"><label class="field-label" for="fb-name">Name (optional)</label><input class="field-input" id="fb-name" name="name" type="text" maxlength="120" placeholder="Your name or organization"></div>
      <div class="form-row"><label class="field-label" for="fb-type">Submission Type</label><select class="field-select" id="fb-type" name="submission-type">
        <option>General Feedback</option><option>Success Story / Testimonial</option><option>Suggest a Grant or Funder</option></select></div>
      <div class="form-row"><label class="field-label" for="fb-message">Your Message</label><textarea class="field-textarea" id="fb-message" name="message" rows="6" maxlength="3000" required placeholder="Tell us how Philanthropy Connect helped you, or share suggestions to improve the site..."></textarea></div>
      <div class="form-row" id="fb-permission-row"><label class="check-label"><input type="checkbox" id="fb-permission" name="feature-permission" value="yes"> You may feature my testimonial on Philanthropy Connect</label></div>
      <button type="submit" class="btn btn-primary">Send</button>
      <div class="form-result" role="status" aria-live="polite"></div>
    </form>`

function feedbackPage() {
  return {
    path: '/submit-request/', kind: 'feedback', nav: 'feedback', noWizard: true, crumbs: [['Share Feedback or a Testimonial', '/submit-request/']],
    title: title('Share Feedback or a Testimonial'),
    description: 'Tell us how Philanthropy Connect helped you, suggest a grant or funder, or share ideas to improve the site.',
    h1: 'Share Feedback or a Testimonial',
    lead: 'Tell us what helped, what could be better, or which funder we are missing.',
    body: feedbackForm()
  }
}

const PRICING_FAQ = [
  ['What are the cancellation and refund terms?', `Pro Annual and Corporate & Team plans are covered by a 7-day money-back guarantee from your initial purchase: email us at ${CONTACT_EMAIL} within 7 days for a full refund. After 7 days, canceling stops future automatic renewals and keeps access active until the year ends. Pro Monthly is non-refundable for the current month, and canceling via Manage Billing stops future renewals immediately. Manage Billing is shown on this page once Pro is active.`],
  ['How do Corporate & Team plans work?', `One annual purchase covers 1 to 5 team members. After checkout, email us at ${CONTACT_EMAIL} for your shared team access code. Each colleague enters it on this page to turn on Pro in their own browser, and saved grants stay on each person's device. Need more than 5 seats? Email us. Organizations with 10 or more seats can request a custom bundle.`],
  ['How are new grants verified?', "Each listing is checked against the funder's own page or official notice before it is added, and shows the month it was last checked. We aim to re-check listings every week. Always confirm dates and eligibility with the funder."],
  ['What can I use for free?', 'Voice and keyword search, Smart Match, "Why You Might Match" insights, "Are You Ready to Apply?" checklists, up to 3 saved grants and 1 letter of inquiry draft per session. No account is needed.']
]
const checkout = (period, url, label, hidden) => url
  ? `<a class="btn btn-primary plan-cta" data-period="${period}" href="${esc(url)}"${hidden ? ' hidden' : ''}>${label}</a>`
  : `<button type="button" class="btn btn-primary plan-cta" data-period="${period}" disabled${hidden ? ' hidden' : ''}>Checkout opening soon</button>`
const mail = subject => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
const teamCheckout = () => STRIPE_TEAM_ANNUAL_URL
  ? `<a class="btn btn-primary plan-cta" href="${esc(STRIPE_TEAM_ANNUAL_URL)}">Get Team — $249/year</a>`
  : `<a class="btn btn-primary plan-cta" href="${esc(mail('Corporate & Team plan'))}">Email us to set up your team</a>`
const features = list => `<ul class="plan-features">${list.map(f => `<li>${f}</li>`).join('')}</ul>`

function pricingPage() {
  const path = '/pricing/'
  return {
    path, kind: 'pricing', nav: 'pricing', noWizard: true, crumbs: [['Pricing', path]],
    title: title('Pricing: Free and Pro Grant Finder Plans'),
    description: 'Search grants free. Pro is $99 a year or $9.99 a month, and a Corporate & Team plan covers up to 5 people for $249 a year.',
    h1: 'Pricing',
    lead: 'Finding grants is free. Pro is for teams that apply often.',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', url: SITE_URL + path, mainEntity: PRICING_FAQ.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) }],
    body: `<div class="pricing">
    <div class="pro-active-note" id="pro-active-note" hidden>💎 Pro is active in this browser.</div>
    <div class="billing-toggle js-only" role="group" aria-label="Billing period">
      <button type="button" data-billing="monthly" aria-pressed="false">Monthly</button>
      <button type="button" data-billing="annual" aria-pressed="true">Annual</button>
    </div>
    <div class="plans">
      <section class="plan" aria-labelledby="plan-free">
        <h2 id="plan-free">Free Explorer</h2>
        <p class="plan-price">$0<span>/forever</span></p>
        <p class="plan-note">No account needed</p>
        <a class="btn plan-cta" href="/opportunities/">Start searching</a>
        ${features(['Unlimited voice &amp; keyword search', 'Smart Match', '"Why You Might Match" insights', '"Are You Ready to Apply?" checklists', 'Up to 3 saved grants in My Shortlist', '1 LOI draft per session'])}
      </section>
      <section class="plan plan-pro" aria-labelledby="plan-pro">
        <span class="popular" data-period="annual">Most Popular</span>
        <h2 id="plan-pro">Philanthropy Connect Pro</h2>
        <div data-period="annual"><p class="plan-price">$99<span>/year</span></p><p class="plan-note">Equivalent to $8.25/mo — Save $20.88/yr</p>
          <div class="guarantee"><span class="guarantee-badge">7-Day Money-Back Guarantee</span><p>Try Pro Annual risk-free for 7 days. If it's not the right fit, email us within 7 days of purchase for a full refund. After 7 days, canceling via Manage Billing stops future automatic renewals while keeping your access through the end of the annual period.</p></div></div>
        <div data-period="monthly" hidden><p class="plan-price">$9.99<span>/month</span></p><p class="plan-note">Billed monthly • Non-refundable • Canceling stops future automatic renewals</p></div>
        <div id="checkout-box">
        ${checkout('annual', STRIPE_ANNUAL_URL, 'Get Pro — $99/year')}
        ${checkout('monthly', STRIPE_MONTHLY_URL, 'Get Pro — $9.99/month', true)}
        <p class="trust-line">Supports Credit/Debit Card, Apple Pay &amp; Google Pay • Cancel anytime.</p>
        </div>
        <div id="current-plan" hidden>
          <button type="button" class="btn btn-primary plan-cta" disabled>✓ Current Plan (Pro Active)</button>
          <p class="trust-line"><a href="${esc(billingUrl)}">Manage Billing</a></p>
        </div>
        ${features(['Everything in Free', 'Unlimited My Shortlist saves', 'One-click CSV &amp; Printable Checklist export', 'Unlimited tailored LOI drafts'])}
      </section>
      <section class="plan" aria-labelledby="plan-team">
        <span class="popular team">Best for Teams</span>
        <h2 id="plan-team">Corporate &amp; Team</h2>
        <p class="plan-price">$249<span>/year</span></p>
        <p class="plan-note">Up to 5 team members • Save 50% per seat</p>
        ${teamCheckout()}
        <p class="trust-line"><a href="${esc(mail('Custom team quote (10+ seats)'))}">Need 10+ seats? Request a custom team quote</a></p>
        ${features(['Everything in Philanthropy Connect Pro for up to 5 colleagues', 'Shared team access code', 'Consolidated annual billing receipt for accounting', '7-Day Money-Back Guarantee'])}
      </section>
    </div>
    <div class="member-code js-only">
      <button type="button" class="link-like" id="code-toggle" aria-expanded="false" aria-controls="code-form">Already a Pro member? Enter access code</button>
      <form id="code-form" hidden>
        <label class="field-label" for="code-input">Access code</label>
        <div class="code-row"><input class="field-input" id="code-input" type="text" autocomplete="off" maxlength="80" required><button type="submit" class="btn btn-sm btn-primary">Unlock Pro</button></div>
        <p class="hint" id="code-result" role="status"></p>
      </form>
    </div>
    <h2 class="search-section-head">Pricing questions</h2>
    <div class="faq">${PRICING_FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
    <p class="trust-note">"Your membership keeps core grant discovery free for grassroots nonprofits."<span>In the spirit of Proverbs 3:27</span></p>
  </div>`
  }
}

function notFoundPage() {
  return {
    path: '/404.html', kind: 'page', noindex: true, noWizard: true,
    title: title('Page not found'), description: 'That page does not exist.', h1: 'Page not found',
    body: '<p>It may have been a listing that has closed. <a href="/opportunities/">See open opportunities</a> or <a href="/questions/">read funding questions</a>.</p>'
  }
}

export function allPages(site) {
  return [
    homePage(site), opportunitiesPage(site), whyPage(site), causesPage(site),
    ...site.causes.map(c => causePage(site, c)),
    ...site.open.map(o => opportunityPage(site, o)),
    questionsPage(site), ...Object.keys(CATEGORIES).map(k => categoryPage(site, k)), ...QUESTIONS.map(q => questionPage(site, q)),
    shortlistPage(), loiPage(site), feedbackPage(), pricingPage(), notFoundPage()
  ]
}
