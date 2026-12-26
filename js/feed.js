/* Regulile feedului: ce reel urmează. Funcții pure, testate în teste/feed.test.mjs. */
export const DOMENII = ['AI', 'Psihologie', 'Electronică', 'Embedded', 'Automotive', 'Cultură generală', 'Politică', 'Life hacks'];
export const ZI = 864e5;
export const REVINE_DUPA = 3 * ZI;

export const domeniiActive = st => st.unul ? [st.unul] : st.domenii;

export function candidati(reels, st, acum) {
  const active = new Set(domeniiActive(st)), ascunse = new Set([...st.stiam, ...st.ascunse]);
  return reels.filter(r => {
    if (!active.has(r.domeniu) || ascunse.has(r.id)) return false;
    if (st.relaxare && !r.usor) return false;
    if (r.expira && Date.parse(r.expira) <= acum) return false;
    if (st.revin[r.id]) return st.revin[r.id] <= acum;
    return !st.vazute[r.id];
  });
}

/* dupa = domeniile din feed, de la primul la ultimul; inFeed = id-urile deja puse în feed. */
export function urmatorul(reels, st, { dupa = [], inFeed = new Set(), acum = Date.now() } = {}) {
  let c = candidati(reels, st, acum).filter(r => !inFeed.has(r.id));
  const altul = c.filter(r => r.domeniu !== dupa.at(-1));
  if (altul.length) c = altul;
  if (!c.length) return null;
  const scor = r => [st.rare[r.tema] || 0, dupa.lastIndexOf(r.domeniu), st.revin[r.id] ? 0 : 1];
  return c.map((r, i) => [scor(r), i, r]).sort((a, b) => {
    for (let k = 0; k < 3; k++) if (a[0][k] !== b[0][k]) return a[0][k] - b[0][k];
    return a[1] - b[1];
  })[0][2];
}
