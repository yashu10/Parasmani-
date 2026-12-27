// Vanilla replacement for the behaviour of the original React components.
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Logo splash: held for at least 1.3 s after the page starts, then fades out. Clicking an internal link brings it back at once,
// so the logo animation also covers the wait for the next page.
const splash = $('#splash');
if (splash) {
  const MIN = 1300;
  const hide = () => splash.classList.add('out');
  const done = () => { const wait = MIN - performance.now(); wait > 0 ? setTimeout(hide, wait) : hide(); };
  document.readyState === 'complete' ? done() : addEventListener('load', done);
  setTimeout(hide, 6000);
  if (document.readyState === 'complete' && performance.now() > MIN) hide();   // already late: hide before the failsafe is released
  root.classList.add('splash-js');
  addEventListener('pageshow', (e) => { if (e.persisted) hide(); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
    if (/\.[a-z0-9]{2,5}$/i.test(u.pathname)) return;            // files such as PDFs open on their own
    if (u.pathname === location.pathname && u.search === location.search) return;   // same page or an anchor
    splash.classList.remove('out');
    setTimeout(hide, 8000);                                        // navigation was cancelled
  });
}

// ---------- Theme ----------
const themeButtons = $$('[aria-label="Toggle light and dark theme"]');
function showTheme() {
  const light = root.dataset.theme === 'light';
  themeButtons.forEach((b) => {
    b.setAttribute('aria-pressed', String(light));
    const text = [...b.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    if (text) text.textContent = light ? 'DARK' : 'LIGHT';
  });
}
themeButtons.forEach((b) => b.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('pepl-theme', root.dataset.theme); } catch {}
  showTheme();
}));
showTheme();

// ---------- About dropdown ----------
const dropdown = $('.about-menu');
if (dropdown) {
  const holder = dropdown.parentElement;
  const trigger = $('a.nav-top', holder);
  const set = (open) => { dropdown.hidden = !open; trigger.setAttribute('aria-expanded', String(open)); };
  holder.addEventListener('mouseenter', () => set(true));
  holder.addEventListener('mouseleave', () => set(false));
  holder.addEventListener('focusin', () => set(true));
  holder.addEventListener('focusout', (e) => { if (!holder.contains(e.relatedTarget)) set(false); });
  holder.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}

// ---------- Full-screen menu and plant film ----------
function overlay(panel, opener) {
  if (!panel || !opener) return;
  const set = (open) => {
    panel.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (opener.hasAttribute('aria-expanded')) opener.setAttribute('aria-expanded', String(open));
    const video = $('video', panel);
    if (video) { if (open) video.play().catch(() => {}); else video.pause(); }
    (open ? $('[data-close]', panel) : opener).focus();
  };
  opener.addEventListener('click', () => set(true));
  $('[data-close]', panel).addEventListener('click', () => set(false));
  panel.addEventListener('click', (e) => { if (e.target === panel) set(false); });
  document.addEventListener('keydown', (e) => {
    if (panel.hidden) return;
    if (e.key === 'Escape') return set(false);
    if (e.key !== 'Tab') return;
    // keep keyboard focus inside the open dialog
    const items = $$('a[href], button, video', panel).filter((el) => el.offsetParent);
    const edge = e.shiftKey ? items[0] : items[items.length - 1];
    if (document.activeElement === edge) { e.preventDefault(); items[e.shiftKey ? items.length - 1 : 0].focus(); }
  });
  // widening past the mobile layout must not leave the page scroll-locked
  if (panel.id === 'mobile-menu') matchMedia('(min-width: 1200px)').addEventListener('change', (e) => { if (e.matches && !panel.hidden) set(false); });
}
overlay($('#mobile-menu'), $('[aria-label="Open menu"]'));
overlay($('#film'), $('.film-btn'));

$('#about-toggle')?.addEventListener('click', (e) => {
  const list = $('#about-list');
  list.hidden = !list.hidden;
  e.currentTarget.setAttribute('aria-expanded', String(!list.hidden));
});

// ---------- Scroll progress bar ----------
const bar = $('div[style*="width:0%"][style*="height:2px"]');
if (bar) {
  const update = () => {
    const max = document.scrollingElement.scrollHeight - innerHeight;
    bar.style.width = `${(max > 0 ? (scrollY / max) * 100 : 0).toFixed(1)}%`;
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

// ---------- Entrance animations ----------
const EASE = 'cubic-bezier(0.16,1,0.3,1)';
function onView(el, run, ratio) {
  const threshold = Math.min(ratio, (innerHeight / (el.offsetHeight || 1)) * 0.5);
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); run(); }
  }, { threshold });
  io.observe(el);
}
function countUp(el) {
  const text = el.textContent.trim();
  const end = /^[\d,]+$/.test(text) ? parseInt(text.replace(/,/g, ''), 10) : 0;
  if (end < 10) return;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / 1100);
    el.textContent = Math.round(end * (1 - (1 - p) ** 3)).toLocaleString('en-IN');
    if (p < 1) requestAnimationFrame(step); else el.textContent = text;
  };
  el.textContent = '0';
  requestAnimationFrame(step);
}
if (root.classList.contains('motion')) {
  $$('[data-words]').forEach((block) => onView(block, () => {
    $$('[data-word]', block).forEach((word, i) => {
      const a = word.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0%)' }], { duration: 750, delay: 45 * i, easing: EASE, fill: 'both' });
      a.finished.then(() => { word.setAttribute('data-risen', ''); a.cancel(); });
    });
  }, 0.3));
  $$('[data-count]').forEach((el) => onView(el, () => countUp(el), 0.6));
  $$('[data-anim="screen"]').forEach((screen) => {
    [...screen.children].slice(1).forEach((section) => {
      const grid = section.children.length >= 3 && getComputedStyle(section).display === 'grid';
      const targets = grid ? [...section.children] : [section];
      if (grid) { targets.forEach((t) => { t.style.opacity = '0'; }); section.setAttribute('data-revealed', ''); }
      onView(section, () => targets.forEach((t, i) => {
        const a = t.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0px)' }], { duration: 600, delay: grid ? 60 * i : 0, easing: EASE, fill: 'both' });
        a.finished.then(() => { t.style.opacity = ''; t.setAttribute('data-revealed', ''); a.cancel(); });
      }), 0.1);
    });
  });
}

// ---------- Home header video ----------
// Plays unless the visitor is on a data saver; the still photo stays underneath. The motion is a slow zoom and cross-fade, and there is a pause button.
const heroVideo = $('[data-hero-video]');
if (heroVideo && !navigator.connection?.saveData) {
  const ui = $('.hero-video-ui');
  const label = $('[data-hero-label]');
  const toggle = $('[data-hero-toggle]');
  const SERVICES = ['ENGINEERING & FABRICATION', 'DESIGN & DETAILING', 'CNC PROFILE CUTTING', 'CNC DRILLING', 'BEAM FIT-UP & ASSEMBLY', 'SUBMERGED ARC WELDING', 'PRECISION WELDING', 'FLANGE STRAIGHTENING', 'SHOT BLASTING & PAINTING', 'DISPATCH & ERECTION', 'SEND US YOUR DRAWINGS. GET A QUOTE.'];
  const STEP = 2.5; // seconds from one service to the next in the video
  let shown = -1;
  heroVideo.addEventListener('timeupdate', () => {
    const i = Math.floor((heroVideo.currentTime + 0.45) / STEP) % SERVICES.length;
    if (i !== shown) { shown = i; label.textContent = SERVICES[i]; }
  });
  heroVideo.addEventListener('playing', () => { heroVideo.classList.add('on'); ui.hidden = false; });
  toggle.addEventListener('click', () => {
    const play = heroVideo.paused;
    if (play) heroVideo.play().catch(() => {}); else heroVideo.pause();
    toggle.setAttribute('aria-label', play ? 'Pause background video' : 'Play background video');
    toggle.firstElementChild.innerHTML = play ? '&#10074;&#10074;' : '&#9654;';
  });
  heroVideo.src = heroVideo.dataset.src;
  heroVideo.play().catch(() => {}); // blocked autoplay just leaves the photo in place
}

// ---------- Request for quote ----------
const form = $('#rfq');
if (form) {
  const MAX = 4 * 1024 * 1024;
  const file = $('input[type=file]', form);
  const chooser = $('[aria-controls="rfq-drawing"]', form);
  const status = $('#rfq-status', form);
  const submit = $('[type=submit]', form);

  const chip = document.createElement('div');
  chip.style.cssText = 'margin-top:14px;font-size:12px;font-weight:600;color:var(--mute)';
  chooser.addEventListener('click', () => file.click());
  file.addEventListener('change', () => {
    const f = file.files[0];
    if (!f) return chip.remove();
    // say so now, not after the visitor presses submit
    message(f.size > MAX ? 'The drawing file is larger than 4 MB. Please email it to info@parasmaniengineering.com instead.' : '');
    chip.textContent = `${f.name} · ${f.size >= 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1024))} KB`}`;
    chooser.after(chip);
  });

  const message = (text, ok) => {
    status.innerHTML = '';
    if (!text) return;
    const box = document.createElement('div');
    box.setAttribute('role', ok ? 'status' : 'alert');
    box.style.cssText = `margin-top:18px;padding:16px 20px;border:2px solid var(${ok ? '--ink' : '--acc'});font-size:13px;font-weight:600;${ok ? 'background:var(--bg2)' : 'color:var(--acc)'}`;
    box.textContent = text;
    status.append(box);
  };
  // After a request goes through, offer the quickest ways to reach the team directly.
  let sent = '';
  const summarise = () => {
    const v = (n) => form.elements[n]?.value.trim() || '';
    return `Hello, I have sent a quote request from your website.\nName: ${v('name')}\nCompany: ${v('company')}\nMobile: ${v('mobile')}\nScope: ${v('scope').slice(0, 300)}`;
  };
  const followUp = (text) => {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;margin-top:14px';
    const link = (label, href, out) => {
      const a = document.createElement('a');
      a.className = 'btn btn-sm btn-out lift';
      a.href = href; a.textContent = label;
      if (out) { a.target = '_blank'; a.rel = 'noopener'; }
      row.append(a);
    };
    link('MESSAGE ON WHATSAPP', `https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(text)}`, true);
    link('CALL NOW', `tel:+${form.dataset.wa}`);
    status.firstChild?.append(row);
  };
  const setError = (input, text) => {
    input.setAttribute('aria-invalid', String(Boolean(text)));
    input.parentElement.querySelector('.field-error')?.remove();
    if (!text) return;
    const span = document.createElement('span');
    span.className = 'field-error';
    span.textContent = text;
    input.after(span);
  };
  const check = (input) => {
    const value = input.value.trim();
    if (input.getAttribute('aria-required') !== 'true') return '';
    if (!value) return input.name === 'scope' ? 'Scope of work is required.' : 'This field is required.';
    if (input.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.';
    if (input.name === 'mobile' && value.replace(/\D/g, '').length < 10) return 'Enter a valid mobile number.';
    return '';
  };
  $$('.field', form).forEach((input) => input.addEventListener('input', () => setError(input, '')));
  const date = $('input[type=date]', form);
  if (date) date.min = new Date().toLocaleDateString('en-CA'); // no delivery dates in the past

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let first = null;
    $$('.field', form).forEach((input) => {
      const error = check(input);
      setError(input, error);
      if (error && !first) first = input;
    });
    if (first) { message('Please check the highlighted fields and try again.'); return first.focus(); }
    if (file.files[0]?.size > MAX) return message('The drawing file is larger than 4 MB. Please email it to info@parasmaniengineering.com instead.');
    message('');
    submit.disabled = true;
    submit.textContent = 'SENDING…';
    try {
      const res = await fetch('/contact', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const data = await res.json();
      if (data.ok) { sent = summarise(); form.reset(); chip.remove(); }
      else Object.entries(data.fields || {}).forEach(([name, text]) => { const input = form.elements[name]; if (input?.classList.contains('field')) setError(input, text); });
      message(data.fields?.drawing || data.message, data.ok);
      if (data.ok) followUp(sent);
    } catch {
      message('Could not send. Please try again or email info@parasmaniengineering.com.');
    }
    submit.disabled = false;
    submit.textContent = 'SUBMIT RFQ';
  });
}
