(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Mobile menu
  const menuBtn = $('.menu-btn'), mnav = $('#mnav');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      mnav.hidden = open;
    });
    $$('#mnav a').forEach(a => a.addEventListener('click', () => { mnav.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }));
  }

  // Category chips. "Everything" shows the first 8 until "Show more" is tapped.
  const tagsEl = $('#tags'), moreWrap = $('#moreWrap'), LIMIT = 8;
  const cards = $$('.tag-card');
  cards.forEach((t, n) => t.classList.toggle('extra', n >= LIMIT));
  if (moreWrap) moreWrap.hidden = cards.length <= LIMIT;
  $('#morePicks') && $('#morePicks').addEventListener('click', () => { tagsEl.classList.remove('clipped'); moreWrap.hidden = true; });
  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.chip').forEach(c => c.classList.toggle('on', c === chip));
    const f = chip.dataset.filter;
    cards.forEach(t => { t.hidden = f !== 'all' && t.dataset.cat !== f; });
    if (f !== 'all') { tagsEl.classList.remove('clipped'); moreWrap.hidden = true; }
  }));

  // Same-day cutoff: noon Mon-Fri, 9am Sat, no Sunday delivery (Eastern time)
  const cutoffEl = $('#cutoff');
  function eastern() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date()).map(x => [x.type, x.value]));
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), mins: (+p.hour) * 60 + (+p.minute) };
  }
  function updateCutoff() {
    if (!cutoffEl) return;
    const head = $('#cutoffHead'), text = $('#cutoffText'), hand = $('#clockHand');
    const off = document.body.dataset.samedayOff === '1';
    const note = document.body.dataset.samedayNote;
    const { day, mins } = eastern();
    hand && hand.setAttribute('transform', `rotate(${(mins % 720) / 2} 24 24)`);
    if (off) {
      cutoffEl.classList.add('closed');
      head.textContent = 'Same-day is paused';
      text.textContent = note || 'Order now for the next delivery day, or call the shop.';
      return;
    }
    const cut = day >= 1 && day <= 5 ? 12 * 60 : day === 6 ? 9 * 60 : -1;
    if (cut > 0 && mins < cut) {
      const left = cut - mins, h = Math.floor(left / 60), m = left % 60;
      cutoffEl.classList.remove('closed');
      head.textContent = `${h ? h + 'h ' : ''}${m}m left for same-day delivery`;
      text.textContent = `Order by ${day === 6 ? '9am' : 'noon'} today and it goes out this afternoon.`;
    } else {
      cutoffEl.classList.add('closed');
      const next = day === 6 || day === 0 ? 'Monday' : day === 5 ? 'Saturday' : 'tomorrow';
      head.textContent = `Next delivery: ${next}`;
      text.textContent = 'Same-day cutoff is noon on weekdays, 9am on Saturday.';
    }
  }
  updateCutoff();
  setInterval(updateCutoff, 30000);

  // Wedding package toggle
  $$('.pkg-toggle button').forEach(b => b.addEventListener('click', () => {
    $$('.pkg-toggle button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)); });
    $$('[data-pkg-list]').forEach(l => l.classList.toggle('on', l.dataset.pkgList === b.dataset.pkg));
  }));

  // File picker label
  $$('.drop input[type=file]').forEach(inp => inp.addEventListener('change', () => {
    const files = [...inp.files];
    const list = inp.closest('.drop').querySelector('.drop-list');
    if (files.length > 3) { list.textContent = 'Only the first 3 photos will be sent.'; return; }
    list.textContent = files.map(f => f.name).join(', ');
  }));

  // Forms
  $$('form.form').forEach(form => form.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('.form-msg', form), btn = $('button[type=submit]', form);
    msg.className = 'form-msg'; msg.textContent = '';
    const fd = new FormData(form);
    fd.append('type', form.dataset.type);
    const fileInput = $('input[type=file]', form);
    if (fileInput && fileInput.files.length > 3) {
      fd.delete('photos');
      [...fileInput.files].slice(0, 3).forEach(f => fd.append('photos', f));
    }
    btn.disabled = true; const label = btn.textContent; btn.textContent = 'Sending...';
    try {
      const r = await fetch('/api/request', { method: 'POST', body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Something went wrong. Please call 207-571-9074.');
      form.reset();
      $$('.drop-list', form).forEach(l => { l.textContent = ''; });
      msg.classList.add('ok');
      msg.textContent = form.dataset.type === 'wedding'
        ? 'Got it! Zoë & Liz will be in touch soon.'
        : 'Thanks! We got your note and will get back to you.';
    } catch (err) {
      msg.classList.add('err'); msg.textContent = err.message;
    } finally { btn.disabled = false; btn.textContent = label; }
  }));

  // Gallery: first 12, then the rest
  const mg = $('#moreGallery');
  mg && mg.addEventListener('click', () => { $('#gGrid').classList.remove('clipped'); mg.parentElement.hidden = true; });

  // Gallery lightbox
  const lb = $('#lightbox');
  if (lb) {
    const items = $$('.g-item'), img = $('img', lb);
    let i = 0;
    const show = n => { i = (n + items.length) % items.length; img.src = items[i].dataset.full; };
    items.forEach((b, n) => b.addEventListener('click', () => { show(n); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb-close', lb).focus(); }));
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; items[i] && items[i].focus(); };
    $('.lb-close', lb).addEventListener('click', close);
    $('.lb-prev', lb).addEventListener('click', () => show(i - 1));
    $('.lb-next', lb).addEventListener('click', () => show(i + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
  }

  // Tap counts for the dashboard
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-tap]');
    if (a) navigator.sendBeacon && navigator.sendBeacon('/api/tap', new Blob([JSON.stringify({ kind: a.dataset.tap })], { type: 'application/json' }));
  });
})();
