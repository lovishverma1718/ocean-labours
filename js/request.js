{
  const $ = s => document.querySelector(s);
  const form = $('#request'), crew = $('#crew'), add = $('#add-role'), fail = $('#fail'), done = $('#done');
  const DEMO = /@example\.com$/i.test(SITE.email);

  /* A link such as request.html?role=cleaner adds that worker */
  const asked = new URLSearchParams(location.search).get('role');
  if (asked) {
    if (!Crew.get(asked)) Crew.set(asked, 1);
    history.replaceState(null, '', location.pathname);
  }

  const today = new Date();
  $('#start').min = [today.getFullYear(), today.getMonth() + 1, today.getDate()].map(n => String(n).padStart(2, '0')).join('-');

  /* Crew list */
  Crew.onChange(() => {
    const at = crew.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
    crew.innerHTML = Crew.all().map(([id]) => {
      const img = id === 'other' ? 'src="images/logo/icon.svg" style="object-fit:contain"' : `src="images/roles/${id}.webp"`;
      return `<li><img ${img} alt=""><b>${ROLES[id]}</b>${Crew.stepper(id)}</li>`;
    }).join('');
    $('#crew-empty').hidden = Crew.total() > 0;
    if (at) (crew.querySelector(`[data-id="${at.id}"][data-d="${at.d}"]`) || add).focus();
  });
  crew.addEventListener('click', ev => {
    const b = ev.target.closest('[data-d]');
    if (b) Crew.set(b.dataset.id, Crew.get(b.dataset.id) + +b.dataset.d);
  });

  /* Checks */
  const mark = (el, msg) => {
    const p = document.getElementById(el.id + '-err');
    p.textContent = msg;
    p.hidden = !msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !msg;
  };
  add.addEventListener('change', () => {
    if (!add.value) return;
    Crew.set(add.value, Crew.get(add.value) + 1);
    add.value = '';
    mark(add, '');
  });
  const rules = {
    location: v => v ? '' : 'Enter the city or address of the job.',
    start: () => $('#start').validity.valid ? '' : 'Choose today or a later date.',
    details: v => Crew.get('other') && !v ? 'Describe the “Other” job you need filled.' : '',
    name: v => v ? '' : 'Enter your name.',
    company: v => v ? '' : 'Enter your company name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter an email address like name@company.com.',
    phone: v => v.replace(/\D/g, '').length >= 10 ? '' : 'Enter a phone number with area code.'
  };
  const val = id => document.getElementById(id).value.trim();
  const check = id => mark(document.getElementById(id), rules[id](val(id)));
  for (const id in rules) {
    document.getElementById(id).addEventListener('input', ev => {
      if (ev.target.hasAttribute('aria-invalid')) check(id);
    });
  }

  /* What goes in the email */
  const message = () => {
    const d = val('start');
    return {
      'Workers needed': Crew.all().map(([id, n]) => `${n} × ${ROLES[id]}`).join('\n'),
      'Total workers': String(Crew.total()),
      'Work location': val('location'),
      'Start date': d ? new Date(d + 'T12:00').toLocaleDateString('en-CA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Not given',
      'How long': val('duration'),
      'Shift': val('shift'),
      'Details': val('details') || 'None',
      'Name': val('name'),
      'Company': val('company'),
      'email': val('email'),   /* lower case so that Reply goes to the customer */
      'Phone': val('phone')
    };
  };
  const subject = d => `Worker request from ${d.Company} (${d['Total workers']} needed)`;

  /* FormSubmit (formsubmit.co) turns the form into an email, so no server is needed */
  const send = async data => {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
    try {
      const res = await fetch('https://formsubmit.co/ajax/' + SITE.email, {
        method: 'POST',
        signal: stop.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, _subject: subject(data), _template: 'table' })
      });
      const body = await res.json();
      if (!res.ok || String(body.success) !== 'true') throw new Error(body.message || 'Not sent');
    } finally { clearTimeout(timer); }
  };

  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const finish = data => {
    done.replaceChildren();
    const h = el('h2', DEMO ? 'This is the email you’ll receive' : 'Request sent');
    h.tabIndex = -1;
    done.append(h, el('p', DEMO
      ? 'When the site is live, each request arrives in your inbox like this.'
      : `Thanks, ${data.Name}. We have your request and will contact you at ${data.email} or ${data.Phone}.`, 'lead'));
    if (DEMO) done.append(el('p', 'Demo mode: nothing was sent.', 'demo'));
    const mail = el('div', '', 'mail'), head = el('header'), dl = el('dl');
    head.append(el('b', DEMO ? subject(data) : 'Your request'));
    for (const k in data) {
      const row = el('div');
      row.append(el('dt', k === 'email' ? 'Email' : k), el('dd', data[k]));
      dl.append(row);
    }
    mail.append(head, dl);
    const again = el('a', 'Start another request', 'btn');
    again.href = 'workers.html';
    done.append(mail, again);
    form.hidden = true;
    done.hidden = false;
    Crew.clear();
    form.reset();
    h.focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: 'instant' });
  };

  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    fail.hidden = true;
    const ok = [mark(add, Crew.total() ? '' : 'Add at least one worker.'), ...Object.keys(rules).map(check)];
    if (ok.includes(false)) { form.querySelector('[aria-invalid=true]').focus(); return; }
    if ($('#website').value) return;   /* only bots fill this in */
    const btn = form.querySelector('[type=submit]'), data = message();
    btn.disabled = true;
    btn.textContent = 'Sending…';
    try {
      if (!DEMO) await send(data);
      finish(data);
    } catch {
      fail.textContent = `Your request wasn’t sent. Check your connection and try again, or contact us at ${SITE.phone} or ${SITE.email}.`;
      fail.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Send request';
    }
  });
}
