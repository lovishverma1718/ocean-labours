/* Worker types: the id used in links and image names, then the name shown */
window.ROLES = {
  "warehouse-associate": "Warehouse associate",
  "forklift-operator": "Forklift operator",
  "mover": "Mover",
  "greenhouse-worker": "Greenhouse worker",
  "greenhouse-harvester": "Greenhouse harvester",
  "nursery-worker": "Nursery worker",
  "blueberry-picker": "Blueberry picker",
  "strawberry-picker": "Strawberry picker",
  "farm-labourer": "Farm labourer",
  "construction-worker": "Construction worker",
  "general-labourer": "General labourer",
  "handyman": "Handyman",
  "yard-shop-helper": "Yard or shop helper",
  "factory-worker": "Factory worker",
  "production-worker": "Production worker",
  "meat-fish-processing": "Meat or fish processing worker",
  "cleaner": "Cleaner",
  "landscaper": "Landscaper",
  "snow-removal": "Snow removal worker",
  "restaurant-service": "Restaurant service staff",
  "waiter-kitchen-helper": "Waiter or kitchen helper",
  "cashier": "Cashier or customer service rep",
  "van-driver": "Van driver",
  "truck-driver": "Truck driver",
  "security-guard": "Security guard",
  "other": "Other"
};

{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Contact details from config.js */
  const { phone, email } = window.SITE;
  const digits = phone.replace(/\D/g, ''), tel = 'tel:+' + (digits.length === 10 ? '1' : '') + digits;
  $$('[data-phone]').forEach(a => { a.textContent = phone; a.href = tel; });
  $$('[data-phone-call]').forEach(a => { a.href = tel; });
  $$('[data-phone-text]').forEach(s => { s.textContent = phone; });
  $$('[data-email]').forEach(a => { a.textContent = email; a.href = 'mailto:' + email; });
  $$('[data-year]').forEach(s => { s.textContent = new Date().getFullYear(); });

  /* Mobile menu */
  const menu = $('.menu'), nav = $('#nav');
  const toggle = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? 'Close' : 'Menu';
  };
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && nav.classList.contains('open')) { toggle(false); menu.focus(); }
  });

  /* The crew list, remembered between pages */
  const KEY = 'ocean-crew', MAX = 99;
  let list = {};
  const load = () => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return; }
    list = {};
    for (const id in saved) {
      if (Object.hasOwn(ROLES, id) && saved[id] >= 1) list[id] = Math.min(MAX, Math.floor(saved[id]));
    }
  };
  const listeners = [];
  const changed = () => listeners.forEach(fn => fn());
  window.Crew = {
    all: () => Object.entries(list),
    get: id => list[id] || 0,
    total: () => Object.values(list).reduce((a, b) => a + b, 0),
    set(id, n) {
      if (!Object.hasOwn(ROLES, id)) return;
      n = Math.max(0, Math.min(MAX, n));
      if (n) list[id] = n; else delete list[id];
      try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
      changed();
    },
    clear() {
      list = {};
      try { localStorage.removeItem(KEY); } catch {}
      changed();
    },
    onChange(fn) { listeners.push(fn); fn(); },
    stepper(id) {
      const n = Crew.get(id);
      return `<span class="step" role="group" aria-label="${ROLES[id]}: number needed"><button type="button" data-id="${id}" data-d="-1" aria-label="${n > 1 ? 'One fewer' : 'Remove'}">−</button><output>${n}</output><button type="button" data-id="${id}" data-d="1" aria-label="One more">+</button></span>`;
    }
  };
  load();
  addEventListener('storage', ev => { if (ev.key === KEY || ev.key === null) { load(); changed(); } });
  addEventListener('pageshow', ev => { if (ev.persisted) { load(); changed(); } });

  /* Home page: "I need 2 ..." */
  const quick = $('#quick');
  if (quick) {
    const out = $('#q-n');
    let n = 2;
    quick.addEventListener('click', ev => {
      const b = ev.target.closest('[data-d]');
      if (!b) return;
      n = Math.max(1, Math.min(MAX, n + +b.dataset.d));
      out.textContent = n;
    });
    quick.addEventListener('submit', ev => {
      ev.preventDefault();
      Crew.set($('#q-role').value, n);
      location.href = 'request.html';
    });
  }

  /* Workers page: add buttons, and the bar at the bottom */
  const cards = $$('.card');
  if (cards.length) {
    const bar = document.createElement('div');
    bar.className = 'crewbar';
    bar.hidden = true;
    bar.innerHTML = '<div class="wrap"><div class="what" role="status"><b></b><span></span></div><a class="btn" href="request.html">Request crew</a></div>';
    document.body.append(bar);
    const shown = {};
    Crew.onChange(() => {
      for (const c of cards) {
        const id = c.dataset.role, n = Crew.get(id);
        if (shown[id] === n) continue;
        const active = c.contains(document.activeElement) ? document.activeElement.dataset.d || '1' : null;
        shown[id] = n;
        c.classList.toggle('on', n > 0);
        $('.pick', c).innerHTML = n ? Crew.stepper(id) : `<button type="button" class="add" data-id="${id}" data-d="1" aria-label="Add ${ROLES[id]}">Add</button>`;
        if (active) ($(`[data-d="${active}"]`, c) || $('button', c)).focus();
      }
      const t = Crew.total();
      bar.hidden = !t;
      document.body.classList.toggle('has-crew', t > 0);
      $('b', bar).textContent = t + (t === 1 ? ' worker' : ' workers');
      $('span', bar).textContent = Crew.all().map(([id, n]) => `${n} × ${ROLES[id]}`).join(', ');
    });
    document.addEventListener('click', ev => {
      const b = ev.target.closest('.pick [data-d]');
      if (b) Crew.set(b.dataset.id, Crew.get(b.dataset.id) + +b.dataset.d);
    });
  }
}
