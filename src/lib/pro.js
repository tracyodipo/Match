// Philanthropy Connect Pro, client side only. There are no accounts or server, so this is a
// gentle gate, not security: anyone who edits their browser storage can switch it on.
import { PRO_ACCESS_CODE_HASH } from './site.js'

export const FREE_SAVES = 3
const FLAG = 'pc_pro_active'
const DRAFT = 'pc.loiDraft'
let memory = false // keeps Pro on for this page when storage is unavailable
let draftMemory = null

export function isPro() {
  try { return memory || localStorage.getItem(FLAG) === 'true' } catch { return memory }
}

export function activatePro() {
  memory = true
  try { localStorage.setItem(FLAG, 'true') } catch { /* storage unavailable */ }
}

// True when the URL says checkout just finished. The parameter is removed so it is not shared on.
export function activateFromUrl() {
  const url = new URL(location.href)
  if (url.searchParams.get('pro') !== 'activated') return false
  activatePro()
  url.searchParams.delete('pro')
  history.replaceState(null, '', url.pathname + url.search + url.hash)
  return true
}

export async function redeemCode(code) {
  if (!PRO_ACCESS_CODE_HASH) return false
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code.trim()))
  const hex = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')
  if (hex !== PRO_ACCESS_CODE_HASH.toLowerCase()) return false
  activatePro()
  return true
}

// Free visitors get one letter per session, identified by who it is addressed to.
// Editing and re-copying that letter is fine; a letter to another funder is a new draft.
export function allowDraft(funderKey) {
  if (isPro()) return true
  let used = draftMemory
  try { used = sessionStorage.getItem(DRAFT) ?? used } catch { /* storage unavailable */ }
  if (used && used !== funderKey) return false
  draftMemory = funderKey
  try { sessionStorage.setItem(DRAFT, funderKey) } catch { /* storage unavailable */ }
  return true
}
