/* Șabloanele de animație. Fiecare primește datele reelului și dă:
   { svg, cadru(radacina, scena, f, t) }  f = 0..1 în scenă, t = secunde de la începutul scenei.
   Totul depinde numai de timp, deci pauza și reluarea sunt exacte. Pânza: 390 x 440. */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lin = x => { x = lim(x); return x * x * (3 - 2 * x); };
const intre = (t, a, b) => lin((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const pune = (r, sel, o) => r.querySelectorAll(sel).forEach(e => { for (const k in o) k === 'text' ? e.textContent !== o[k] && (e.textContent = o[k]) : e.setAttribute(k, o[k]); });
const svg = x => `<svg viewBox="0 0 390 440" aria-hidden="true">${x}</svg>`;
const txt = (x, y, t, m = 18, extra = '') => `<text x="${x}" y="${y}" font-size="${m}" ${extra}>${esc(t)}</text>`;
/* text pe cel mult două rânduri, centrat */
function randuri(x, y, t, m, max, extra = '') {
  const r = ['']; for (const c of String(t ?? '').split(' ')) { if ((r.at(-1) + ' ' + c).trim().length > max && r.at(-1) && r.length < 2) r.push(c); else r[r.length - 1] = (r.at(-1) + ' ' + c).trim(); }
  return r.map((v, i) => txt(x, y + (i - (r.length - 1) / 2) * m * 1.15 + m * .35, v, m, extra)).join('');
}

/* 1. SCHEMĂ: circuit cu sursă, rezistor și LED. Punctele sunt curentul. */
function schema(d) {
  const drum = [[70, 330], [70, 110], [320, 110], [320, 330], [70, 330]], L = [0]; for (let i = 1; i < 5; i++) L.push(L[i - 1] + Math.abs(drum[i][0] - drum[i - 1][0]) + Math.abs(drum[i][1] - drum[i - 1][1]));
  const pe = s => { s = ((s % L[4]) + L[4]) % L[4]; let i = 0; while (s > L[i + 1]) i++; const k = (s - L[i]) / (L[i + 1] - L[i]); return [mix(drum[i][0], drum[i + 1][0], k), mix(drum[i][1], drum[i + 1][1], k)]; };
  const N = 26;
  return {
    svg: svg(`<path d="M70 330V110H320V330Z" fill="none" stroke="var(--k)" stroke-width="7" stroke-linejoin="round"/>
      ${Array.from({ length: N }, () => '<circle class="e" r="6.5" fill="var(--a)"/>').join('')}
      <g class="rez"><rect x="136" y="82" width="118" height="56" rx="16" fill="var(--g)" stroke="var(--k)" stroke-width="7"/><path d="M160 82v56M184 82v56M208 82v56M232 82v56" stroke="var(--a)" stroke-width="8"/>${txt(195, 66, d.rezistor, 18, 'text-anchor="middle"')}</g>
      <g><rect x="38" y="176" width="64" height="104" rx="12" fill="var(--k)"/><rect x="56" y="164" width="28" height="14" rx="4" fill="var(--k)"/><text x="70" y="235" font-size="19" text-anchor="middle" fill="var(--g)">${esc(d.sursa)}</text></g>
      <g transform="translate(320 222)"><circle class="halo" r="70" fill="var(--a)"/><path class="bec" d="M-30 34V-8a30 30 0 0 1 60 0V34z" stroke="var(--k)" stroke-width="7" stroke-linejoin="round"/><rect x="-38" y="32" width="76" height="14" rx="6" fill="var(--k)"/><g class="fum" fill="none" stroke="var(--k)" stroke-width="6" stroke-linecap="round"><path d="M-14-52q-10-12 0-24t0-24M12-52q-10-12 0-24t0-24"/></g><path class="x" d="M-13-14L13 12M13-14L-13 12" stroke="var(--k)" stroke-width="7" stroke-linecap="round"/></g>
      <text class="nota" x="195" y="392" font-size="24" text-anchor="middle"></text>`),
    cadru(r, s, f, t) {
      const c = d.scene[s], p = d.scene[Math.max(0, s - 1)], k = intre(t, 0, .7), u = lim((t - 2.5) / 2.5), cur = mix(p.creste ?? p.curent, c.curent, k) + (c.creste ? (c.creste - c.curent) * lin(u) : 0), ars = c.led === 'ars' && t > (c.dupa ?? 2.6), real = ars ? 0 : cur;
      const sp = [0, 1, 2, 3].slice(0, s).reduce((a, i) => a + d.scene[i].curent * 7, 0) + (ars ? (c.dupa ?? 2.6) : t) * c.curent + (c.creste ? (c.creste - c.curent) * (2.5 * (u ** 3 - u ** 4 / 2) + Math.max(0, t - 5)) : 0);
      r.querySelectorAll('.e').forEach((e, i) => { const [x, y] = pe(i * L[4] / N + sp * 70); e.setAttribute('cx', x); e.setAttribute('cy', y); e.setAttribute('opacity', real > .02 ? 1 : .25); });
      pune(r, '.rez', { opacity: mix(p.rezistor === false ? 0 : 1, c.rezistor === false ? 0 : 1, k) });
      pune(r, '.halo', { opacity: lim(real * .42), r: 46 + real * 26 }); pune(r, '.bec', { fill: ars ? 'var(--g)' : real > .05 ? 'var(--a)' : 'var(--g)' });
      pune(r, '.fum', { opacity: ars ? lim(1 - (t - 2.6) / 5) : 0, transform: `translate(0 ${ars ? -(t % 3) * 4 : 0})` }); pune(r, '.x', { opacity: ars ? 1 : 0 });
      pune(r, '.nota', { text: ars ? c.notaDupa || c.nota : c.nota || '' });
    }
  };
}

/* 2. SEMNAL: urme digitale pe aceeași axă de timp. niveluri = [[moment 0..1, 0|1], ...] */
export const fronturi = n => n.reduce((a, [, v], i) => a + (v === 1 && (i === 0 ? 0 : n[i - 1][1]) === 0 ? 1 : 0), 0);
function semnal(d) {
  const n = d.urme.length, h = 360 / n, x = q => 26 + q * 338;
  const cale = (u, y) => { let p = `M26 ${y}`, v = 0; for (const [q, w] of u.niveluri) { if (w === v) continue; p += `H${x(q).toFixed(1)}V${w ? y - h * .42 : y}`; v = w; } return p + 'H364'; };
  return {
    svg: svg(`${d.urme.map((u, i) => { const y = 24 + h * i + h * .78; return `<g class="u${i}"><clipPath id="c${i}-${d.id}"><rect class="clip" x="0" y="${y - h}" width="0" height="${h * 1.2}"/></clipPath>${txt(26, y - h * .56, u.nume, 18)}<text class="nr" x="364" y="${y - h * .56}" font-size="18" text-anchor="end" fill="var(--a)"></text><path d="M26 ${y}H364" stroke="var(--k)" stroke-width="3" opacity=".25"/><path d="${cale(u, y)}" fill="none" stroke="var(--k)" stroke-width="6" stroke-linejoin="round" clip-path="url(#c${i}-${d.id})"/><circle class="cap" r="9" cy="${y}" fill="var(--a)"/></g>`; }).join('')}
      <g class="ev"><rect class="evr" y="30" height="364" rx="10" fill="var(--a)" opacity=".28"/></g>${txt(364, 424, d.axa, 16, 'text-anchor="end"')}${txt(26, 424, 'timp →', 16)}`),
    cadru(r, s, f, t) {
      d.urme.forEach((u, i) => {
        const de = d.scene.findIndex(c => c.arata.includes(i)), viz = d.scene[s].arata.includes(i), q = s > de ? 1 : lim((t - .3) / 3.2);
        const ap = s > de ? 1 : intre(t, 0, .4), g = r.querySelector('.u' + i); g.setAttribute('opacity', !viz ? 0 : d.scene[s].tare === undefined || d.scene[s].tare === i ? ap : ap * .45);
        g.querySelector('.clip').setAttribute('width', q >= 1 ? 390 : x(q)); const v = u.niveluri.filter(z => z[0] <= q);
        const y = 24 + h * i + h * .78; pune(g, '.cap', { cx: x(q), cy: v.at(-1)?.[1] ? y - h * .42 : y, opacity: q < 1 ? 1 : 0 });
        const c = fronturi(v); pune(g, '.nr', { text: u.eticheta ? (q >= 1 ? u.eticheta : '') : `${c} ${c === 1 ? 'apăsare' : 'apăsări'}` });
      });
      const e = d.scene[s].fereastra; pune(r, '.ev', { opacity: e ? intre(t, .6, 1.2) : 0 }); if (e) pune(r, '.evr', { x: x(e[0]), width: (x(e[1]) - x(e[0])) * intre(t, .6, 2.6) });
    }
  };
}

/* 3. COMPARAȚIE: puncte dintr-un total sau bare la aceeași scară. */
function comparatie(d) {
  if (d.fel === 'bare') {
    const m = Math.max(...d.bare.map(b => b.valoare)), n = d.bare.length, h = 340 / n;
    return {
      svg: svg(`${txt(26, 34, d.titlu, 18)}${d.bare.map((b, i) => `<g class="b${i}">${txt(26, 66 + h * i + 18, b.nume, 20)}<text class="v" x="364" y="${84 + h * i}" font-size="24" text-anchor="end"></text><rect x="26" y="${96 + h * i}" width="338" height="${h * .4}" rx="12" fill="var(--k)" opacity=".16"/><rect class="bara" x="26" y="${96 + h * i}" width="0" height="${h * .4}" rx="12" fill="${i === d.accent ? 'var(--a)' : 'var(--k)'}"/></g>`).join('')}`),
      cadru(r, s, f, t) { d.bare.forEach((b, i) => { const de = d.scene.findIndex(c => c.arata.includes(i)), viz = d.scene[s].arata.includes(i), k = s > de ? 1 : intre(t, .3, 2.2), g = r.querySelector('.b' + i); g.setAttribute('opacity', viz ? 1 : .0); g.querySelector('.bara').setAttribute('width', Math.max(6, 338 * b.valoare / m * k)); g.querySelector('.v').textContent = d.ascunde && s < d.ascunde ? '?' : `${Math.round(b.valoare * k * 100) / 100}`.replace('.', ',') + (b.unitate ? ' ' + b.unitate : ''); }); }
    };
  }
  const poz = i => [47 + (i % 10) * 33, 92 + Math.floor(i / 10) * 33], rar = new Set(d.rare);
  return {
    svg: svg(`<text class="titlu" x="195" y="44" font-size="22" text-anchor="middle"></text><g class="pct">${Array.from({ length: 100 }, (_, i) => { const [x, y] = poz(i); return `<g class="p" transform="translate(${x} ${y})"><circle r="12" fill="var(--k)"/><path d="M-5 0l4 4 7-8" fill="none" stroke="var(--g)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`; }).join('')}</g>
      <text class="mare" x="195" y="262" font-size="150" text-anchor="middle">${esc(d.mare)}</text><circle class="inel" r="24" fill="none" stroke="var(--a)" stroke-width="6"/>`),
    cadru(r, s, f, t) {
      const c = d.scene[s]; pune(r, '.titlu', { text: c.nota }); pune(r, '.mare', { opacity: s === 0 ? 1 : 1 - intre(t, 0, .4) * (s === 1 ? 1 : 0) - (s > 1 ? 1 : 0) }); pune(r, '.pct', { opacity: s === 0 ? .12 : s === 1 ? mix(.12, 1, intre(t, 0, .6)) : 1 });
      r.querySelectorAll('.p').forEach((g, i) => {
        const ra = rar.has(i), [ci, ch] = g.children; ci.setAttribute('fill', ra && c.arataRar ? 'var(--a)' : 'var(--k)');
        ch.setAttribute('opacity', c.verdict ? (s > 2 || t > .3 + i * .025 ? 1 : 0) : 0); const m = s === 1 ? intre(t, .1 + i * .008, .4 + i * .008) : 1; g.setAttribute('transform', `translate(${poz(i)}) scale(${ra && c.arataRar ? 1.15 + .12 * Math.sin(t * 4) : mix(.6, 1, m)})`);
      });
      const [x, y] = poz(d.rare[0]); pune(r, '.inel', { cx: x, cy: y, r: mix(60, 24, intre(t, .2, 1)), opacity: c.inel ? intre(t, .2, .6) : 0 });
    }
  };
}

/* 4. PAȘI: carduri legate, cu un semn care trece de la unul la altul. ciclu = se întoarce. */
function pasi(d) {
  const n = d.pasi.length, sus = d.desen ? 168 : 14, h = (426 - sus) / n, y = i => sus + h * i, hc = Math.min(h - 16, 78);
  const D = d.desen === 'roata' ? `<g class="roata"><path d="M0 138H390" stroke="var(--k)" stroke-width="7"/><g class="dr">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${i * 90} 148h44" stroke="var(--k)" stroke-width="5" opacity=".5"/>`).join('')}</g><g transform="translate(195 76)"><circle r="58" fill="var(--k)"/><circle r="36" fill="var(--g)"/><g class="sp"><path d="M0-34V34M-34 0H34M-24-24L24 24M24-24L-24 24" stroke="var(--k)" stroke-width="8"/></g><circle r="11" fill="var(--k)"/><path class="fr" d="M34-46a57 57 0 0 1 22 34" fill="none" stroke="var(--a)" stroke-width="15" stroke-linecap="round"/></g><text class="st" x="376" y="36" font-size="18" text-anchor="end"></text></g>` : '';
  return {
    svg: svg(`${D}<path d="M52 ${y(0) + hc / 2}V${y(n - 1) + hc / 2}" stroke="var(--k)" stroke-width="5" opacity=".35"/>${d.ciclu ? `<path class="inapoi" d="M352 ${y(n - 1) + hc / 2}h14q10 0 10-10V${y(d.ciclu) + hc / 2 + 10}q0-10-10-10h-14" fill="none" stroke="var(--a)" stroke-width="5" stroke-dasharray="10 8"/>` : ''}
      ${d.pasi.map((p, i) => `<rect x="26" y="${y(i)}" width="326" height="${hc}" rx="18" fill="var(--g)"/><g class="c${i}"><rect x="26" y="${y(i)}" width="326" height="${hc}" rx="18" fill="var(--p)"/><circle cx="60" cy="${y(i) + hc / 2}" r="18" fill="var(--g)"/><text x="60" y="${y(i) + hc / 2 + 6}" font-size="17" text-anchor="middle">${i + 1}</text><g fill="var(--pk)">${randuri(92, y(i) + hc / 2, p, 18, 25, 'fill="var(--pk)"')}</g></g>`).join('')}<rect class="semn" x="22" width="334" height="${hc + 8}" rx="21" fill="none" stroke="var(--a)" stroke-width="6"/>`),
    cadru(r, s, f, t) {
      const c = d.scene[s], a = c.activ, pas = c.ritm || 2.4, k = Math.floor(Math.max(0, t - .4) / pas), i = c.ritm ? a[k % a.length] : a[Math.min(a.length - 1, k)], prev = k === 0 ? (s ? d.scene[s - 1].activ.at(-1) : i) : c.ritm ? a[(k - 1) % a.length] : a[Math.min(a.length - 1, k - 1)];
      const u = lin((Math.max(0, t - .4) - k * pas) / Math.min(.45, pas * .5)); pune(r, '.semn', { y: mix(y(prev), y(i), u) - 4, opacity: s === 0 && !c.semn ? 0 : 1 });
      d.pasi.forEach((_, j) => pune(r, '.c' + j, { opacity: c.arata && !c.arata.includes(j) ? .25 : 1 })); pune(r, '.inapoi', { opacity: c.ritm ? 1 : .3, 'stroke-dashoffset': t * 40 });
      if (d.desen === 'roata') { const B = c.roata || 'merge', puls = B === 'abs' && Math.floor(t * 5) % 2; const v = B === 'merge' ? 190 : B === 'abs' ? 120 : 0; pune(r, '.sp', { transform: `rotate(${(v * t) % 360})` }); pune(r, '.dr', { transform: `translate(${-((t * (B === 'merge' ? 180 : 130)) % 90)} 0)` }); pune(r, '.fr', { opacity: B === 'merge' ? .25 : B === 'abs' && puls ? .2 : 1 }); pune(r, '.st', { text: c.stare || '' }); }
    }
  };
}

/* 5. CRONOLOGIE: ani la scară, distanțe măsurate. Anii î.Hr. sunt negativi; nu există anul 0. */
export const aniIntre = (a, b) => b - a - (a < 0 && b > 0 ? 1 : 0);
export const anText = a => a < 0 ? `${-a} î.Hr.` : `${a}`;
function cronologie(d) {
  const A = d.ev[0].an, B = d.ev.at(-1).an, y = a => 46 + (a - A) / (B - A) * 344;
  return {
    svg: svg(`<path class="ax" d="M120 46V390" stroke="var(--k)" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>
      ${d.arce.map((q, i) => { const a = y(d.ev[q[0]].an), b = y(d.ev[q[1]].an); return `<g class="a${i}"><path d="M104 ${a + 8}Q30 ${(a + b) / 2} 104 ${b - 8}" fill="none" stroke="var(--a)" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/><rect x="4" y="${(a + b) / 2 - 27}" width="104" height="54" rx="14" fill="var(--a)"/><text class="n" x="56" y="${(a + b) / 2 + 1}" font-size="22" text-anchor="middle" fill="var(--g)"></text><text x="56" y="${(a + b) / 2 + 18}" font-size="14" text-anchor="middle" fill="var(--g)">de ani</text></g>`; }).join('')}
      ${d.ev.map((e, i) => `<g class="e${i}"><g transform="translate(120 ${y(e.an)})"><g class="z"><circle r="15" fill="var(--k)"/><circle r="6" fill="var(--g)"/></g></g>${txt(150, y(e.an) - 4, anText(e.an), 24)}${txt(150, y(e.an) + 19, e.nume, 17)}</g>`).join('')}`),
    cadru(r, s, f, t) {
      const c = d.scene[s]; pune(r, '.ax', { 'stroke-dashoffset': s ? 0 : 1 - intre(t, .2, 1.6) });
      d.ev.forEach((_, i) => { const de = d.scene.findIndex(z => z.ev.includes(i)), k = c.ev.includes(i) ? (s > de ? 1 : intre(t, .3 + i * .35, .8 + i * .35)) : 0; pune(r, '.e' + i, { opacity: k }); pune(r, `.e${i} .z`, { transform: `scale(${c.tare === i ? 1.25 + .1 * Math.sin(t * 4) : 1})` }); });
      d.arce.forEach((q, i) => { const de = d.scene.findIndex(z => z.arce?.includes(i)), k = c.arce?.includes(i) ? (s > de ? 1 : intre(t, 1.6, 3.4)) : 0, g = r.querySelector('.a' + i); g.setAttribute('opacity', k ? 1 : 0); g.children[0].setAttribute('stroke-dashoffset', 1 - k); g.querySelector('.n').textContent = String(Math.round(aniIntre(d.ev[q[0]].an, d.ev[q[1]].an) * k)); });
    }
  };
}

/* 6. ALEGE: o figură, variante de răspuns, apoi dovada. Răspunsul se poate atinge. */
const FIGURI = {
  linii: {
    svg: `<g stroke="var(--k)" stroke-width="8" stroke-linecap="round" fill="none"><path d="M95 90H295M95 200H295"/><g class="cod"><path d="M95 90l-30-30M95 90l-30 30M295 90l30-30M295 90l30 30M95 200l30-30M95 200l30 30M295 200l-30-30M295 200l-30 30"/></g></g><g class="rig" stroke="var(--a)" stroke-width="5" stroke-dasharray="8 8"><path d="M95 50V240M295 50V240"/></g><g class="eg">${txt(195, 151, 'aceeași lungime', 20, 'text-anchor="middle"')}</g>`,
    cadru(r, c, t, p) { const k = intre(t, .3, 1.3), v = mix(p.coduri ?? 1, c.coduri ?? 1, k); pune(r, '.cod', { opacity: v }); pune(r, '.rig,.eg', { opacity: mix(p.rigla ? 1 : 0, c.rigla ? 1 : 0, intre(t, 1.2, 2.2)) }); }
  }
};
function alege(d) {
  const F = FIGURI[d.figura], n = d.variante.length, hv = 46, y = i => 432 - (n - i) * (hv + 9);
  return {
    svg: svg(`${F.svg}${d.variante.map((v, i) => `<g class="var" data-alege="${i}" role="button"><rect x="45" y="${y(i)}" width="300" height="${hv}" rx="23" fill="var(--p)"/><text x="195" y="${y(i) + 30}" font-size="19" text-anchor="middle" fill="var(--pk)">${esc(v)}</text></g>`).join('')}`),
    cadru(r, s, f, t) {
      const c = d.scene[s], p = d.scene[Math.max(0, s - 1)], ales = r.dataset.ales; F.cadru(r, c, s ? t : 9, p);
      r.querySelectorAll('.var').forEach((g, i) => { const gata = !!c.raspuns; g.setAttribute('opacity', gata && i !== d.corect ? .35 : 1); g.children[0].setAttribute('stroke', gata && i === d.corect || !gata && ales === String(i) ? 'var(--a)' : 'none'); g.children[0].setAttribute('stroke-width', 7); });
    }
  };
}

/* Desen propriu: capacul de borcan. */
function borcan() {
  return {
    svg: svg(`<g class="apa" fill="none" stroke="#1d7fd1" stroke-width="9" stroke-linecap="round"><path class="j" d="M150 6V96M195 6V84M240 6V96" stroke-dasharray="16 16"/></g>
      <path d="M96 150h198v36q32 14 32 48v150q0 36-36 36H100q-36 0-36-36V234q0-34 32-48z" fill="var(--p)" opacity=".92"/><path d="M84 262q111 34 222 0v116q0 24-24 24H108q-24 0-24-24z" fill="#d8543a"/><circle cx="140" cy="330" r="22" fill="#f0836b"/><circle cx="212" cy="356" r="26" fill="#f0836b"/><circle cx="254" cy="318" r="18" fill="#f0836b"/>
      <g class="ct" stroke="var(--k)" stroke-width="6"><path d="M96 150V186M294 150V186"/></g><g transform="translate(195 130)"><g class="cap"><rect class="cr" x="-112" y="-32" width="224" height="62" rx="12"/><path d="M-90-22v42M-60-22v42M-30-22v42M0-22v42M30-22v42M60-22v42M90-22v42" stroke="var(--g)" stroke-width="5" opacity=".55"/></g></g>
      <g class="sg" fill="none" stroke="var(--k)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M62 130H30M42 118L30 130L42 142M328 130H360M348 118L360 130L348 142"/></g><text class="nm" x="195" y="222" font-size="18" text-anchor="middle" fill="var(--pk)"></text>`),
    cadru(r, s, f, t) {
      const cald = s === 0 ? .35 : s === 1 ? .35 : s === 2 ? intre(t, .3, 4) : 1, apa = s === 0 || s === 2 || (s === 3 && t < 3.6);
      pune(r, '.apa', { opacity: apa ? 1 : 0 }); pune(r, '.j', { 'stroke-dashoffset': -t * 90 }); pune(r, '.cr', { fill: `color-mix(in srgb, #e0386f ${Math.round(cald * 100)}%, #5d6b76)` });
      const lat = s === 1 ? .5 * intre(t, 1, 2.5) : s >= 2 ? cald : 0, rot = s === 3 && t > 4 ? Math.sin(Math.min(1, (t - 4) / 1.6) * 1.57) : 0;
      pune(r, '.cap', { transform: `translate(0 ${-rot * 34}) rotate(${-rot * 9}) scale(${1 + lat * .07} 1)` }); pune(r, '.sg', { opacity: s >= 1 && s < 3 ? lat : 0 });
      pune(r, '.nm', { text: s === 2 ? 'sticla: încă rece' : s === 1 ? 'desen mult exagerat' : '' });
    }
  };
}

/* Scene simple pentru reels scrise pe loc de AI. */
function liber(d) {
  const sc = d.scene.map((x, i) => {
    let c;
    if (x.tip === 'numar') c = txt(195, 235, x.numar, Math.min(110, 620 / Math.max(3, String(x.numar).length)), 'text-anchor="middle"') + randuri(195, 300, x.eticheta, 22, 28, 'text-anchor="middle"');
    else if (x.tip === 'comparatie') c = randuri(195, 60, x.eticheta, 22, 28, 'text-anchor="middle"') + [[x.emoji_a, x.a, 20], [x.emoji_b, x.b, 201]].map(([e, n, X]) => `<rect x="${X}" y="110" width="169" height="230" rx="24" fill="var(--p)"/><text x="${X + 84}" y="225" font-size="76" text-anchor="middle">${esc(e || '•')}</text>${randuri(X + 84, 292, n, 17, 16, 'text-anchor="middle" fill="var(--pk)"')}`).join('');
    else if (x.tip === 'pasi') c = randuri(195, 40, x.eticheta, 22, 28, 'text-anchor="middle"') + x.pasi.slice(0, 3).map((p, k) => `<g class="q" data-q="${k}"><rect x="26" y="${86 + k * 112}" width="338" height="92" rx="20" fill="var(--p)"/>${txt(56, 140 + k * 112, k + 1, 24, 'fill="var(--pk)"')}${randuri(92, 132 + k * 112, p, 19, 25, 'fill="var(--pk)"')}</g>`).join('');
    else c = `<text class="em" x="195" y="240" font-size="150" text-anchor="middle">${esc(x.emoji || '💡')}</text>${randuri(195, 320, x.eticheta, 24, 26, 'text-anchor="middle"')}`;
    return `<g class="s${i}">${c}</g>`;
  }).join('');
  return { svg: svg(sc), cadru(r, s, f, t) { for (let i = 0; i < 4; i++) pune(r, '.s' + i, { opacity: i === s ? intre(t, 0, .35) : 0 }); pune(r, '.em', { transform: `translate(0 ${Math.sin(t * 2.4) * 8})` }); r.querySelectorAll('.q').forEach(q => q.setAttribute('opacity', Math.floor(t / 1.6) % 3 === +q.dataset.q ? 1 : .55)); } };
}
export const SABLOANE = { schema, semnal, comparatie, pasi, cronologie, alege, borcan, liber };
