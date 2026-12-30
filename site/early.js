// Runs before the page is drawn: puts back the display settings a visitor chose and allowed us to remember.
try {
  if (localStorage.getItem('bundlemove-consent') === 'yes') {
    const s = JSON.parse(localStorage.getItem('bundlemove-settings') || '{}').look || {};
    for (const k of ['contrast', 'links', 'space', 'motion']) if (s[k]) document.documentElement.classList.add(`a-${k}`);
    if (+s.size) document.documentElement.classList.add(`a-size${+s.size}`);
  }
} catch { /* storage switched off */ }
