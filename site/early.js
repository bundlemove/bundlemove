// Runs before the page is drawn, so that nothing jumps later: the line that offers the visitor's own language,
// and the display settings a visitor chose and allowed us to remember.
document.documentElement.classList.add('js');
try {
  const root = document.documentElement, own = navigator.languages.map((l) => l.slice(0, 2)).find((l) => root.dataset.langs.split(' ').includes(l));
  let closed = false; try { closed = JSON.parse(localStorage.getItem('bundlemove-settings')).offer; } catch { /* nothing kept */ }
  if (own && own !== root.lang && !closed && !document.referrer.startsWith(location.origin)) root.classList.add(`offer-${own}`);
} catch { /* an old browser */ }
try {
  if (JSON.parse(localStorage.getItem('bundlemove-consent')).look) {
    const s = JSON.parse(localStorage.getItem('bundlemove-settings')).look;
    for (const k of s.on) if (/^[a-z]+$/.test(k)) document.documentElement.classList.add(`a-${k}`);
    if (s.size >= 80 && s.size <= 200 && s.size !== 100) document.documentElement.style.fontSize = `${s.size}%`;
  }
} catch { /* nothing kept, or storage switched off */ }
