// 其他页面共用的动效：与首页脚本同一套写法（字体就绪后入场、滚动出现、导航变实底、汉堡菜单、晕染首屏分区轮播），
// 另加：三栏分区上滑时从晕染变成照片、预订表单示意计算。
(document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(() => document.body.classList.add('go'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18 });
document.querySelectorAll('[data-r]').forEach(el => io.observe(el));
const nv = document.querySelector('.nav'), hero = document.querySelector('.w4');
addEventListener('scroll', () => nv.classList.toggle('solid', scrollY > (hero ? hero.offsetHeight * .5 : innerHeight * .5)), { passive: true });
document.querySelector('.burger').onclick = () => document.body.classList.toggle('open');

// 首屏：分区轮播（颜色写在 data-z 上；标志不轮换时只切文字和晕染）
document.querySelectorAll('.w4[data-z]').forEach(sec => {
  const Z = JSON.parse(sec.dataset.z), bl = [...sec.querySelectorAll('.wash i')], tb = [...sec.querySelectorAll('.tabs button')], bar = sec.querySelector('.tabs .bar'), ms = [...sec.querySelectorAll('.zm')], ts = [...sec.querySelectorAll('.zt p')];
  let cur = 0, hold = 0;
  const go = i => {
    cur = i; sec.style.backgroundColor = Z[i].base; bl.forEach((b, j) => (b.style.backgroundColor = Z[i].blobs[j % Z[i].blobs.length]));
    if (ms.length > 1) ms.forEach((el, j) => el.classList.toggle('a', j === (Z[i].m ?? i)));
    [tb, ts].forEach(g => g.forEach((el, j) => el.classList.toggle('a', j === i)));
    if (bar && tb[i]) { const b = tb[i]; bar.style.transform = 'translateX(' + (b.offsetLeft + (b.offsetWidth - bar.offsetWidth) / 2) + 'px)'; }
  };
  const select = i => { hold = Date.now() + 12000; go(i); };
  tb.forEach((b, i) => (b.onclick = () => select(i)));
  go(0);
  if (Z.length > 1) setInterval(() => { if (Date.now() > hold) go((cur + 1) % Z.length); }, 4200);
  addEventListener('resize', () => go(cur));
});

// 结尾晕染条：颜色同样写在 data-z 上（只取第一组）
document.querySelectorAll('.cta[data-z]').forEach(sec => { const Z = JSON.parse(sec.dataset.z)[0]; sec.style.backgroundColor = Z.base; sec.querySelectorAll('.wash i').forEach((b, j) => (b.style.backgroundColor = Z.blobs[j % Z.blobs.length])); });

// 分区上滑：从晕染变成照片（--p 0 → 1，宽屏三栏依次错开）
const zps = [...document.querySelectorAll('.zpi')];
function zimg() {
  const vh = innerHeight, wide = innerWidth > 700;
  zps.forEach(z => {
    const i = [...z.parentNode.children].indexOf(z), t = z.getBoundingClientRect().top;
    let p = (vh * .85 - t) / (vh * .6); if (wide) p = p * 1.25 - i * .12;
    z.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
  });
}
if (zps.length) { addEventListener('scroll', zimg, { passive: true }); addEventListener('resize', zimg); zimg(); }

// 预订表单（示意：不发送任何内容）
const f = document.querySelector('.bookf');
if (f) {
  const price = [2800, 4600, 9800], names = [...f.querySelectorAll('.rn')].map(n => n.textContent);
  const day = v => new Date(v + 'T00:00'), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fmt = v => { const d = day(v); return isNaN(d) ? '—' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const d0 = new Date(); d0.setDate(d0.getDate() + 30); const d1 = new Date(d0); d1.setDate(d1.getDate() + 3);
  f.a.value = iso(d0); f.d.value = iso(d1);
  const q = new URLSearchParams(location.search).get('room'); if (q !== null && f.r[+q]) f.r[+q].checked = true;
  const set = (k, v) => (f.querySelector(`[data-s="${k}"]`).textContent = v);
  const upd = () => {
    const r = +f.r.value, n = Math.max(0, Math.round((day(f.d.value) - day(f.a.value)) / 864e5) || 0);
    set('room', names[r]); set('a', fmt(f.a.value)); set('d', fmt(f.d.value)); set('n', n || '—'); set('g', f.g.value);
    set('t', n ? '¥' + (price[r] * n).toLocaleString('en-US') : '—'); f.classList.remove('sent');
  };
  f.addEventListener('input', upd); f.addEventListener('change', upd); upd();
  f.addEventListener('submit', e => { e.preventDefault(); f.classList.add('sent'); });
}
