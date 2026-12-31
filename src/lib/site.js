// Site-wide settings. SITE_URL drives canonical links, sitemap.xml, robots.txt and JSON-LD:
// no trailing slash. If the domain changes, update the redirects in netlify.toml too.
export const SITE_URL = 'https://philanthropyconnect.org'
export const SITE_NAME = 'Philanthropy Connect'
export const CONTACT_EMAIL = 'lelandsllc@outlook.com'

// ─── Philanthropy Connect Pro ────────────────────────────────────────────────
// Paste the Stripe Payment Links here (https://buy.stripe.com/...). While one is empty,
// its button on /pricing/ reads "Checkout opening soon".
// In Stripe, set EVERY link to redirect after payment to https://philanthropyconnect.org
// with ?pro=activated on the end, or Pro will not switch on:
//   https://philanthropyconnect.org/?pro=activated
export const STRIPE_MONTHLY_URL = 'https://buy.stripe.com/9B6fZhfdcgqrczeblf3cc03' // $9.99 per month
export const STRIPE_ANNUAL_URL = 'https://buy.stripe.com/bJeaEX0iigqr1UAgFz3cc02'  // $99 per year
// Corporate & Team, $249 per year. While empty, its button on /pricing/ opens an email to CONTACT_EMAIL.
export const STRIPE_TEAM_ANNUAL_URL = 'https://buy.stripe.com/00wcN5d54b67fLq2OJ3cc06'
// Stripe customer portal login link (Stripe: Settings > Billing > Customer portal), so members can
// manage or cancel on their own. While empty, "Manage Billing" opens an email to CONTACT_EMAIL.
export const STRIPE_PORTAL_URL = 'https://billing.stripe.com/p/login/5kQ14nc102zB42I2OJ3cc00'
// SHA-256 (hex) of the access code you give members. Empty turns access codes off.
export const PRO_ACCESS_CODE_HASH = '38f4476a24da9c5ccc46651e46611160451abcfc1a17e99c337acecb2a4f0e19'
