const mapKeys = ['report','type','category','subcategory','status','municipality','age','q','archived','area','bbox','view','viewport','mine','improved','place','from','to','repeated','longstanding','new','help'];

/** A public reading link, deliberately independent of report/recovery URLs. */
export function occupationHistoryHref(lang: string): string {
  return '/?history=1&lang=' + (lang === 'en' ? 'en' : 'ka') + '#occupation-history';
}

export function legacyMapTarget(raw: string): string | null {
  const url = new URL(raw, 'https://tergi.invalid');
  const recovery = new URLSearchParams(url.hash.slice(1)).has('recover');
  return recovery || mapKeys.some(key => url.searchParams.has(key)) ? '/map' + url.search + url.hash : null;
}

/** Only public view parameters survive navigation; never store a recovery key. */
export function safeMapReturn(raw: string | null): string {
  if (!raw) return '/map';
  try {
    const url = new URL(raw, 'https://tergi.invalid');
    if (url.origin !== 'https://tergi.invalid' || url.pathname !== '/map') return '/map';
    const params = new URLSearchParams();
    for (const key of [...mapKeys.filter(k => !['new','help'].includes(k)), 'lang']) {
      const value = url.searchParams.get(key);
      if (value && value.length <= 250 && !/[\u0000-\u001f]/.test(value)) params.set(key, value);
    }
    return '/map' + (params.size ? '?' + params : '');
  } catch { return '/map'; }
}
