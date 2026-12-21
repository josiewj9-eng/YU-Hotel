// 其他页面共用的动效：与首页脚本同一套写法（字体就绪后入场、滚动出现、导航变实底、汉堡菜单、晕染首屏分区轮播），
// 另加：三栏分区上滑时从晕染变成照片、预订表单示意计算。
(document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(() => document.body.classList.add('go'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18 });
document.querySelectorAll('[data-r]').forEach(el => io.observe(el));
const nv = document.querySelector('.nav'), hero = document.querySelector('.w4');
const compact = matchMedia('(max-width: 820px), (max-width: 1024px) and (max-height: 500px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const updateNav = () => nv.classList.toggle('solid', scrollY > (hero ? hero.offsetHeight * .5 : innerHeight * .5));
addEventListener('scroll', updateNav, { passive: true });
addEventListener('resize', updateNav);
updateNav();

const menu = document.querySelector('#mobile-menu');
const menuButton = document.querySelector('.burger');
const pageContent = document.querySelectorAll('body > section, body > footer');
function setMenu(open) {
  document.body.classList.toggle('open', open);
  menu.inert = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  pageContent.forEach(section => { section.inert = open; });
}
menuButton.addEventListener('click', () => setMenu(menu.inert));
menu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || menu.inert) return;
  setMenu(false);
  menuButton.focus({ preventScroll: true });
});
compact.addEventListener('change', event => {
  if (!event.matches) setMenu(false);
});
addEventListener('pageshow', event => {
  if (event.persisted) setMenu(false);
});

// 首屏：分区轮播（颜色写在 data-z 上；标志不轮换时只切文字和晕染）
document.querySelectorAll('.w4[data-z]').forEach(sec => {
  const Z = JSON.parse(sec.dataset.z), bl = [...sec.querySelectorAll('.wash i')], tb = [...sec.querySelectorAll('.tabs button')], bar = sec.querySelector('.tabs .bar'), ms = [...sec.querySelectorAll('.zm')], ts = [...sec.querySelectorAll('.zt p')];
  let cur = 0, hold = 0;
  const go = i => {
    cur = i; sec.style.backgroundColor = Z[i].base; bl.forEach((b, j) => (b.style.backgroundColor = Z[i].blobs[j % Z[i].blobs.length]));
    ms.forEach((el, j) => {
      const active = ms.length === 1 || j === (Z[i].m ?? i);
      el.classList.toggle('a', active);
      el.setAttribute('aria-hidden', String(!active));
    });
    tb.forEach((button, j) => {
      button.classList.toggle('a', j === i);
      button.setAttribute('aria-pressed', String(j === i));
    });
    ts.forEach((text, j) => {
      text.classList.toggle('a', j === i);
      text.setAttribute('aria-hidden', String(j !== i));
    });
    if (bar && tb[i]) { const b = tb[i]; bar.style.transform = 'translateX(' + (b.offsetLeft + (b.offsetWidth - bar.offsetWidth) / 2) + 'px)'; }
  };
  const select = i => { hold = Date.now() + 12000; go(i); };
  tb.forEach((b, i) => (b.onclick = () => select(i)));
  go(0);
  if (Z.length > 1) setInterval(() => {
    if (!compact.matches && !reducedMotion.matches && Date.now() > hold && !sec.contains(document.activeElement)) go((cur + 1) % Z.length);
  }, 4200);
  addEventListener('resize', () => go(cur));
});

// 结尾晕染条：颜色同样写在 data-z 上（只取第一组）
document.querySelectorAll('.cta[data-z]').forEach(sec => { const Z = JSON.parse(sec.dataset.z)[0]; sec.style.backgroundColor = Z.base; sec.querySelectorAll('.wash i').forEach((b, j) => (b.style.backgroundColor = Z.blobs[j % Z.blobs.length])); });

// 分区上滑：从晕染变成照片（--p 0 → 1，宽屏三栏依次错开）
const zps = [...document.querySelectorAll('.zpi')];
function zimg() {
  if (compact.matches) return;
  const vh = innerHeight;
  zps.forEach(z => {
    const i = [...z.parentNode.children].indexOf(z), t = z.getBoundingClientRect().top;
    const p = (vh * .85 - t) / (vh * .6) * 1.25 - i * .12;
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
  const today = new Date();
  const d0 = new Date(today); d0.setDate(d0.getDate() + 30); const d1 = new Date(d0); d1.setDate(d1.getDate() + 3);
  f.a.min = iso(today);
  f.a.value = iso(d0); f.d.value = iso(d1);
  const q = new URLSearchParams(location.search).get('room'); if (q !== null && f.r[+q]) f.r[+q].checked = true;
  const set = (k, v) => (f.querySelector(`[data-s="${k}"]`).textContent = v);
  const upd = () => {
    const nextDay = day(f.a.value);
    nextDay.setDate(nextDay.getDate() + 1);
    f.d.min = f.a.value ? iso(nextDay) : '';
    const r = +f.r.value, n = Math.max(0, Math.round((day(f.d.value) - day(f.a.value)) / 864e5) || 0);
    set('room', names[r]); set('a', fmt(f.a.value)); set('d', fmt(f.d.value)); set('n', n || '—'); set('g', f.g.value);
    set('t', n ? '¥' + (price[r] * n).toLocaleString('en-US') : '—'); f.classList.remove('sent');
  };
  f.addEventListener('input', upd); f.addEventListener('change', upd); upd();
  f.addEventListener('submit', event => {
    event.preventDefault();
    if (f.reportValidity()) f.classList.add('sent');
  });
}
