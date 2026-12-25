import {quotes, type Quote} from './quotes';

let documentQuote: Quote | null | undefined;
export function chooseQuote(list: readonly Quote[], previous: number | null, random = Math.random): Quote | null {
  const active = list.filter(q => q.verified);
  const pool = active.length > 1 ? active.filter(q => q.id !== previous) : active;
  if (!pool.length) return null;
  return pool[Math.min(pool.length - 1, Math.max(0, Math.floor(random() * pool.length)))];
}

/** Module memory survives client route changes and StrictMode remounts, never a full reload. */
export function quoteForDocument(): Quote | null {
  if (documentQuote !== undefined) return documentQuote;
  let previous: number | null = null;
  try { const value = sessionStorage.getItem('tergi-previous-quote'); previous = value ? Number(value) : null; } catch {}
  documentQuote = chooseQuote(quotes, previous);
  try { if (documentQuote) sessionStorage.setItem('tergi-previous-quote', String(documentQuote.id)); } catch {}
  return documentQuote;
}
