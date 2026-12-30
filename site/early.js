// Runs before the page is drawn: puts back the display settings a visitor chose and allowed us to remember.
try {
  if (JSON.parse(localStorage.getItem('bundlemove-consent')).look) {
    const s = JSON.parse(localStorage.getItem('bundlemove-settings')).look;
    for (const k of s.on) if (/^[a-z]+$/.test(k)) document.documentElement.classList.add(`a-${k}`);
    if (s.size >= 80 && s.size <= 200 && s.size !== 100) document.documentElement.style.fontSize = `${s.size}%`;
  }
} catch { /* nothing kept, or storage switched off */ }
