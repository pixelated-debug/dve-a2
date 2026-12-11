{
  const MODEL_SRC = 'HavenDaybed.glb'  // keep the .glb next to index.html;
  const mv = document.getElementById('mv');
  mv.src = MODEL_SRC;

  // ---- Colour / material variants (names as in the .glb)
  const COLORS = [
    { variant: 'v1', name: 'Oak & Cream',     desc: 'Oak and pine frame, cream upholstery',       wood: '#c49a63', wood2: '#ead3ac', fabric: '#eeeae2', code: 'OAK-CRM' },
    { variant: 'v2', name: 'Walnut & Sage',   desc: 'Walnut and dark wood frame, sage upholstery', wood: '#b27c5c', wood2: '#3a2318', fabric: '#c9d3bd', code: 'WAL-SGE' },
    { variant: 'v3', name: 'Heritage & Rust', desc: 'Herringbone and aged wood, rust upholstery',  wood: '#8c2a1c', wood2: '#6e5a3c', fabric: '#b98984', code: 'HER-RST' },
  ];
  const fill = c => `linear-gradient(135deg, ${c.wood} 0 34%, ${c.wood2} 34% 52%, ${c.fabric} 52% 100%)`;
  const tiles = document.getElementById('tiles');
  function pick(c, btn) {
    mv.variantName = c.variant;
    document.getElementById('matName').textContent = c.name;
    document.getElementById('matDesc').textContent = c.desc;
    document.getElementById('matSwatch').style.background = fill(c);
    document.querySelector('.sku').textContent = 'HVN-DB3-' + c.code;
    tiles.querySelectorAll('.tile').forEach(t => { t.classList.toggle('on', t === btn); t.setAttribute('aria-pressed', t === btn); });
  }
  COLORS.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'tile'; b.title = c.name; b.setAttribute('aria-label', c.name);
    b.innerHTML = `<i style="background:${fill(c)}"></i>`;
    b.onclick = () => pick(c, b);
    tiles.appendChild(b);
    if (i === 0) pick(c, b);
  });
  mv.addEventListener('load', () => { mv.variantName = 'v1'; });

  // ---- Animations: play once from hotspots and buttons
  let queue = [], playingAll = false;
  const animBtns = [...document.querySelectorAll('[data-play]')];
  const hotspots = [...document.querySelectorAll('.Hotspot')];
  function play(name) {
    if (!mv.loaded) return;
    mv.animationName = name; mv.currentTime = 0; mv.play({ repetitions: 1 });
  }
  function mark(name) {
    hotspots.forEach(h => h.classList.toggle('playing', h.dataset.anim === name));
    animBtns.forEach(b => b.classList.toggle('playing', b.dataset.play === name || (b.dataset.play === 'all' && playingAll)));
  }
  mv.addEventListener('play', () => mark(mv.animationName));
  mv.addEventListener('finished', () => { if (queue.length) play(queue.shift()); else { playingAll = false; mark(null); } });
  hotspots.forEach(h => h.addEventListener('click', e => { e.stopPropagation(); playingAll = false; queue = []; play(h.dataset.anim); }));
  animBtns.forEach(b => b.addEventListener('click', () => {
    if (b.dataset.play === 'all') { playingAll = true; queue = ['fold out + table lift', 'fold out + table flip', 'pull out']; play('exploded view'); }
    else { playingAll = false; queue = []; play(b.dataset.play); }
  }));

  // ---- Hotspots show / hide, camera views (the seat faces +Z)
  const setOn = (btns, active) => btns.forEach(b => { const on = b === active; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const hsBtns = [...document.querySelectorAll('[data-hotspots]')];
  hsBtns.forEach(b => b.addEventListener('click', () => { mv.classList.toggle('hotspots-off', b.dataset.hotspots === 'hide'); setOn(hsBtns, b); }));
  const zoom = () => innerWidth < 760 ? 1.25 : 1;
  const VIEW = { front: [20, 72, 92], top: [0, 1, 95], side: [90, 76, 95] };
  const view = k => { const [t, p, r] = VIEW[k]; return `${t}deg ${p}deg ${Math.round(r * zoom())}%`; };
  const viewBtns = [...document.querySelectorAll('[data-view]')];
  viewBtns.forEach(b => b.addEventListener('click', () => { mv.cameraTarget = 'auto auto auto'; mv.cameraOrbit = view(b.dataset.view); setOn(viewBtns, b); }));
  mv.addEventListener('camera-change', e => { if (e.detail.source === 'user-interaction') setOn(viewBtns, null); });
  mv.addEventListener('load', () => { mv.cameraOrbit = view('front'); mv.jumpCameraToGoal(); });

  // ---- Prototype-only buttons
  const toast = msg => { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); };
  let count = 0;
  document.getElementById('add').onclick = () => { count++; document.getElementById('count').textContent = count; toast(`${document.getElementById('matName').textContent} added (prototype, no real purchase)`); };
  document.getElementById('swatchBtn').onclick = () => toast('Swatches are not part of this prototype');
}
