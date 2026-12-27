const LANGS = {
  ru: 'Русский', en: 'English', fr: 'Français', de: 'Deutsch',
  es: 'Español', it: 'Italiano', pt: 'Português', pl: 'Polski',
  cs: 'Čeština', id: 'Indonesia', tr: 'Türkçe', ar: 'العربية'
};
const navL = (navigator.language || 'en').slice(0, 2).toLowerCase();
let curLang = localStorage.getItem('sp10_lang') || (LANGS[navL] ? navL : 'en');

(function initPicker() {
  const btn = document.querySelector('button[onclick="toggleLang()"]');
  if (!btn) return;
  const sel = document.createElement('select');
  sel.id = 'lang-select';
  sel.style.cssText = 'width:auto;padding:6px 10px;margin:0;background:#333;color:#fff;border-radius:6px;font-size:14px;';
  Object.entries(LANGS).forEach(([k, v]) => {
    const o = document.createElement('option');
    o.value = k; o.textContent = v;
    if (k === curLang) o.selected = true;
    sel.appendChild(o);
  });
  sel.onchange = () => { localStorage.setItem('sp10_lang', sel.value); location.reload(); };
  btn.replaceWith(sel);
})();
if (curLang !== 'ru') {
  const s = document.createElement('script');
  s.src = 'lang-' + curLang + '.js';
  s.onload = () => { if (window.SP10_LANG) applyLang(window.SP10_LANG); };
  document.head.appendChild(s);
}
function applyLang(L) {
  const u = L.ui;
  document.documentElement.lang = L.code;
  if (L.code === 'ar') document.documentElement.dir = 'rtl';
  document.getElementById('main-title').textContent = u.title;
  document.querySelector('#gate-screen .note').textContent = u.note;
  const lbls = document.querySelectorAll('#gate-screen label');
  lbls[0].textContent = u.genderLbl; lbls[1].textContent = u.ageLbl;
  const opts = document.querySelectorAll('#user-gender option');
  u.genderOpts.forEach((t, i) => { if (opts[i]) opts[i].textContent = t; });
  document.getElementById('user-age').placeholder = u.agePh;
  document.querySelector('#gate-screen button').textContent = u.startBtn;
  const cb = document.querySelector('#cookie-bar span'), cbs = document.querySelectorAll('#cookie-bar button');
  if (cb) cb.textContent = u.cookieTxt;
  if (cbs[0]) cbs[0].textContent = u.cookieOk;
  if (cbs[1]) cbs[1].textContent = u.cookieNo;
  questions.forEach((q, i) => { if (L.q[i]) q.t = L.q[i]; });
  const origAdapt = adaptSit;
  adaptSit = function(age) {
    origAdapt(age);
    const src = age < 7 ? L.sit.kid : (age >= 18 ? L.sit.adult : L.sit.teen);
    src.forEach((it, i) => { sitQuestions[i].t = it.t; sitQuestions[i].opts = it.opts; });
  };
  if (userAge) adaptSit(userAge);
  const origRender = renderTest;
  renderTest = function() {
    origRender();
    const n = document.querySelectorAll('#test-screen .note');
    [u.part1, u.part2, u.part3].forEach((html, i) => { if (n[i]) n[i].innerHTML = html; });
    const b = document.querySelector('#test-screen button');
    if (b) b.textContent = u.finishBtn;
  };
  if (!document.getElementById('test-screen').classList.contains('hidden')) renderTest();
}
