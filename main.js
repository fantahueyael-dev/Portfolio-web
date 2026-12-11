/* Eyael Fantahun Woldemichael · portfolio interactions (vanilla JS, no dependencies) */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- navigation ---------- */
  const nav = $('.nav');
  const toggle = $('.nav-toggle');
  const menu = $('#menu');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const links = new Map($$('a[href^="#"]', menu).map(a => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const navObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.classList.remove('on'));
        const a = links.get(en.target.id);
        if (a) a.classList.add('on');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach(s => navObs.observe(s));
  }

  /* ---------- scroll: nav rule + hero parallax ---------- */
  const layers = $$('.hero [data-depth]');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 8);
    if (!reduced && innerWidth > 960 && y < innerHeight * 1.4) {
      layers.forEach(el => { el.style.transform = `translate3d(0, ${(y * parseFloat(el.dataset.depth)).toFixed(1)}px, 0)`; });
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', () => { if (innerWidth <= 960) layers.forEach(el => { el.style.transform = ''; }); });
  onScroll();

  /* ---------- scroll-triggered reveals (only for content below the first screen) ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    const revObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('rv'); revObs.observe(el); }
    });
  }

  /* ---------- education: 149 participants, 2nd place marked ---------- */
  const dots = $('.dots149');
  if (dots) dots.innerHTML = Array.from({ length: 149 }, (_, i) => `<i${i === 1 ? ' class="me"' : ''}></i>`).join('');

  /* ---------- experience timeline ---------- */
  const Y0 = 2021, SPAN = 6;
  $$('.tl-row').forEach(row => {
    const bar = $('.tl-bar', row);
    if (bar && row.dataset.s) {
      const s = +row.dataset.s, e = +row.dataset.e;
      bar.style.setProperty('--l', `${((s - Y0) / SPAN) * 100}%`);
      bar.style.setProperty('--w', `${((e - s + 1) / SPAN) * 100}%`);
    }
    const btn = $('.tl-btn', row);
    btn.addEventListener('click', () => {
      const open = !row.classList.contains('open');
      row.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  const hint = $('.tl-hint');
  $$('.filters .chip').forEach(chip => chip.addEventListener('click', () => {
    const f = chip.dataset.f;
    $$('.filters .chip').forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    let shown = 0;
    $$('.tl-row').forEach(row => {
      const dim = f !== 'all' && row.dataset.k !== f;
      row.classList.toggle('dim', dim);
      const btn = $('.tl-btn', row);
      btn.disabled = dim;
      if (dim) { row.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } else shown++;
    });
    hint.textContent = f === 'all' ? 'Select a role to read more.' : `${shown} ${f === 'lead' ? 'leadership' : 'volunteering'} roles highlighted. Select one to read more.`;
  }));

  /* ---------- project illustrations, drawn from each project's own figures ---------- */
  const W = 480, H = 300;
  const C = { plum: '#43243F', plum2: '#704B68', olive: '#747B4C', oliveD: '#454B32', beige: '#E8E0D3' };
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const dotGrid = (n, cols, x0, y0, w, h, r, fill) => {
    const rows = Math.ceil(n / cols), dx = w / (cols - 1 || 1), dy = h / (rows - 1 || 1);
    return Array.from({ length: n }, (_, i) => `<circle cx="${(x0 + (i % cols) * dx).toFixed(1)}" cy="${(y0 + Math.floor(i / cols) * dy).toFixed(1)}" r="${typeof r === 'function' ? r(i) : r}" fill="${typeof fill === 'function' ? fill(i) : fill}"/>`).join('');
  };
  const guide = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.plum2}" stroke-width="1.2" stroke-dasharray="4 5"/>`;

  const ART = {
    research: {
      tag: '50+ studies · 200+ data points',
      svg: () => {
        const cx = 140, cy = 160, R = 70;
        const pts = Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
        const ring = `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${C.plum}" stroke-width="5" stroke-linejoin="round"/>`;
        const atoms = pts.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 0 ? 11 : 8}" fill="${i === 0 ? C.olive : C.plum}"/>`).join('');
        const papers = Array.from({ length: 50 }, (_, i) => `<rect x="${(40 + i * 3.4).toFixed(1)}" y="${(262 - (i % 2) * 3).toFixed(1)}" width="2" height="18" fill="${C.plum2}" opacity=".55"/>`).join('');
        const data = dotGrid(200, 20, 270, 50, 180, 190, i => (2 + rnd() * 3).toFixed(1), i => (i % 23 === 0 ? C.plum : C.olive));
        return `<rect x="252" y="32" width="216" height="226" fill="${C.beige}"/>` + ring + atoms + papers + data + guide(215, 160, 262, 160);
      }
    },
    tracker: {
      tag: 'Prototype · HTML, CSS, JavaScript',
      svg: () => {
        const line = Array.from({ length: 11 }, (_, i) => `${(118 + i * 15).toFixed(0)},${(150 - Math.sin(i * .9) * 26 - (i % 3) * 6).toFixed(0)}`).join(' ');
        const mods = [['Glucose', 46], ['Diet', 110], ['Medication', 174], ['Alerts', 238]];
        const tiles = mods.map(([t, y], i) => `<g transform="translate(${310 + (i % 2) * 22} ${y})"><rect width="140" height="44" fill="${i === 3 ? C.plum : '#fff'}" stroke="${C.plum}" stroke-width="1.5"/><circle cx="20" cy="22" r="6" fill="${i === 3 ? C.olive : C.plum2}"/><text x="36" y="28" font-family="Manrope, sans-serif" font-size="17" font-weight="600" fill="${i === 3 ? '#F5F1E8' : C.plum}">${t}</text></g>`).join('');
        const leaders = mods.map(([, y], i) => guide(272, 110 + i * 22, 310 + (i % 2) * 22, y + 22)).join('');
        return `<rect x="96" y="30" width="176" height="244" rx="22" fill="${C.plum}"/><rect x="106" y="52" width="156" height="200" rx="8" fill="#F5F1E8"/>` +
          `<rect x="118" y="66" width="70" height="8" fill="${C.plum2}"/><polyline points="${line}" fill="none" stroke="${C.olive}" stroke-width="4" stroke-linejoin="round"/>` +
          `<rect x="118" y="196" width="60" height="40" fill="${C.beige}"/><rect x="188" y="196" width="60" height="40" fill="${C.beige}"/>` + leaders + tiles;
      }
    },
    car: {
      tag: 'Low-fuel hydraulic model car',
      svg: () => {
        const body = `<path d="M90 170 Q100 120 170 112 L250 108 Q300 108 330 140 L390 148 Q408 152 408 172 L408 186 L90 186 Z" fill="${C.plum}"/><path d="M180 122 L246 118 Q280 120 300 140 L180 140 Z" fill="#F5F1E8" opacity=".9"/>`;
        const piston = `<g transform="translate(200 34)"><rect width="110" height="30" rx="4" fill="none" stroke="${C.plum}" stroke-width="3"/><rect x="8" y="7" width="58" height="16" fill="${C.olive}"/><rect x="66" y="12" width="70" height="6" fill="${C.plum2}"/></g>`;
        const wheel = x => `<g transform="translate(${x} 250)"><circle r="30" fill="${C.oliveD}"/><circle r="12" fill="#F5F1E8"/><circle r="4" fill="${C.oliveD}"/></g>`;
        const tank = `<rect x="56" y="58" width="56" height="34" rx="17" fill="${C.olive}"/>`;
        return body + piston + tank + wheel(150) + wheel(350) + guide(255, 66, 255, 108) + guide(150, 186, 150, 218) + guide(350, 186, 350, 218) + guide(84, 92, 110, 150);
      }
    },
    tutor: {
      tag: '80+ students supported',
      svg: () => `<rect x="40" y="40" width="400" height="220" fill="${C.beige}"/>` + dotGrid(80, 16, 70, 76, 340, 148, 8, C.olive) +
        `<text x="56" y="62" font-family="Cormorant Garamond, serif" font-size="22" font-style="italic" fill="${C.plum}">Mathematics · Chemistry</text>`
    },
    team: {
      tag: '12-member team',
      svg: () => {
        const cx = 240, cy = 152, R = 104;
        const nodes = Array.from({ length: 12 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 6; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
        const spokes = nodes.map(([x, y]) => `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${C.olive}" stroke-width="1.5"/>`).join('');
        const people = nodes.map(([x, y], i) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="15" fill="${i === 0 ? C.plum : '#F5F1E8'}" stroke="${C.plum}" stroke-width="2"/><circle cy="-5" r="4.5" fill="${i === 0 ? '#F5F1E8' : C.plum}"/><path d="M-8 11 Q-8 1 0 1 Q8 1 8 11 Z" fill="${i === 0 ? '#F5F1E8' : C.plum}"/></g>`).join('');
        return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.beige}" stroke-width="22"/>` + spokes + `<circle cx="${cx}" cy="${cy}" r="34" fill="${C.olive}"/>` + dotGrid(10, 5, 224, 144, 32, 16, 2.6, '#F5F1E8') + people;
      }
    },
    children: {
      tag: '200+ children · about five years',
      svg: () => {
        const cx = 290, cy = 160;
        const seeds = Array.from({ length: 200 }, (_, i) => {
          const r = 8.6 * Math.sqrt(i + 1), a = i * 2.39996;
          return `<circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="${(3.2 + (i / 200) * 2.4).toFixed(1)}" fill="${i % 9 === 0 ? C.plum : C.olive}"/>`;
        }).join('');
        return `<circle cx="${cx}" cy="${cy}" r="132" fill="${C.beige}"/>` + seeds;
      }
    }
  };

  $$('.art[data-art]').forEach(fig => {
    const a = ART[fig.dataset.art];
    if (!a) return;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.innerHTML = a.svg();
    fig.appendChild(svg);
    const tag = document.createElement('span');
    tag.className = 'art-tag';
    tag.textContent = a.tag;
    fig.appendChild(tag);
  });

  /* ---------- copy contact details ---------- */
  const toast = $('.toast');
  let tt;
  const say = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2400); };
  $$('.copy').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); say(`Copied ${b.dataset.copy}`); }
    catch { say(`Copy not available here: ${b.dataset.copy}`); }
  }));
}
