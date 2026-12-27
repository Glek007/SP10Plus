const LANGS = {
  ru: 'Русский', en: 'English', fr: 'Français', de: 'Deutsch',
  es: 'Español', it: 'Italiano', pt: 'Português', pl: 'Polski',
  cs: 'Čeština', id: 'Indonesia', tr: 'Türkçe', ar: 'العربية'
};
const navL = (navigator.language || 'en').slice(0, 2).toLowerCase();
const urlLang = new URLSearchParams(location.search).get('lang');
let curLang = (urlLang && LANGS[urlLang]) ? urlLang : (localStorage.getItem('sp10_lang') || (LANGS[navL] ? navL : 'en'));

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
sel.onchange = () => {
  localStorage.setItem('sp10_lang', sel.value);
  location.search = '?lang=' + sel.value;
};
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
    const origFetch = window.fetch;
  window.fetch = function(url, opts) {
    if (typeof url === 'string' && url.includes('language=ru')) {
      url = url.replace('language=ru', 'language=' + L.code);
    }
    return origFetch.call(this, url, opts);
  };
  const dict = {
    'Вы забыли ответить на этот вопрос': u.errHint || '⚠ Required',
    'Ответьте на вопрос №': u.errQ || 'Answer #',
    'Ответьте на ситуационный вопрос С': u.errQ || 'Answer #',
    'Спасибо! Ваш отзыв и статистика отправлены.': u.sentOk || 'Sent!',
    'Обратная связь': u.fbTitle || 'Feedback',
    'Отправка...': ({ en: 'Sending...', fr: 'Envoi...', de: 'Wird gesendet...', es: 'Enviando...', it: 'Invio...', pt: 'Enviando...', pl: 'Wysylanie...', cs: 'Odesilani...', id: 'Mengirim...', tr: 'Gonderiliyor...', ar: 'جارٍ الإرسال...' }[L.code] || 'Sending...'),
    'Ваш город:': u.cityLbl || 'City:',
    'Комментарий:': u.commLbl || 'Comment:',
    'Отправить отзыв и получить результаты теста': u.sendBtn || 'Send',
    'Пройти тест заново': u.againBtn || 'Restart',
    'Спасибо! Ваш отзыв и статистика отправлены.': u.sentOk || 'Sent!',
    'Ваши результаты': ({ en: 'Your Results', fr: 'Vos résultats', de: 'Ihre Ergebnisse', es: 'Tus resultados', it: 'I tuoi risultati', pt: 'Seus resultados', pl: 'Twoje wyniki', cs: 'Vaše výsledky', id: 'Hasil Anda', tr: 'Sonuçlarınız', ar: 'نتائجك' }[L.code] || 'Your Results'),
    'Доброжелательность:': ({ en: 'Agreeableness:', fr: 'Agréabilité :', de: 'Verträglichkeit:', es: 'Amabilidad:', it: 'Gradevolezza:', pt: 'Amabilidade:', pl: 'Ugodowość:', cs: 'Přívětivost:', id: 'Keramahan:', tr: 'Uyumluluk:', ar: 'الطيبة:' }[L.code] || 'Agreeableness:'),
    'Нейротизм:': ({ en: 'Neuroticism:', fr: 'Névrosisme :', de: 'Neurotizismus:', es: 'Neuroticismo:', it: 'Nevroticismo:', pt: 'Neuroticismo:', pl: 'Neurotyczność:', cs: 'Neuroticismus:', id: 'Neurotisisme:', tr: 'Nevrotiklik:', ar: 'العصابية:' }[L.code] || 'Neuroticism:'),
    'Эмпатия:': ({ en: 'Empathy:', fr: 'Empathie :', de: 'Empathie:', es: 'Empatía:', it: 'Empatia:', pt: 'Empatia:', pl: 'Empatia:', cs: 'Empatie:', id: 'Empati:', tr: 'Empati:', ar: 'التعاطف:' }[L.code] || 'Empathy:'),
    'Социозависимость:': ({ en: 'Social Dependence:', fr: 'Dépendance sociale :', de: 'Soziale Abhängigkeit:', es: 'Dependencia social:', it: 'Dipendenza sociale:', pt: 'Dependência social:', pl: 'Zależność społeczna:', cs: 'Sociální závislost:', id: 'Ketergantungan sosial:', tr: 'Sosyal Bağımlılık:', ar: 'الاعتماد الاجتماعي:' }[L.code] || 'Social Dependence:'),
    'Тревожность:': ({ en: 'Anxiety:', fr: 'Anxiété :', de: 'Angst:', es: 'Ansiedad:', it: 'Ansia:', pt: 'Ansiedade:', pl: 'Lęk:', cs: 'Úzkost:', id: 'Kecemasan:', tr: 'Kaygı:', ar: 'القلق:' }[L.code] || 'Anxiety:'),
    'Стресс:': ({ en: 'Stress:', fr: 'Stress :', de: 'Stress:', es: 'Estrés:', it: 'Stress:', pt: 'Estresse:', pl: 'Stres:', cs: 'Stres:', id: 'Stres:', tr: 'Stres:', ar: 'التوتر:' }[L.code] || 'Stress:'),
  };
  new MutationObserver(() => {
document.querySelectorAll('#result-screen div, #test-screen div, #result-screen h3, #result-screen label, #result-screen button, #result-screen p, #fb-done').forEach(el => {
      if (el.children.length === 0 && el.textContent) {
        for (const [ru, tr] of Object.entries(dict)) {
          if (el.textContent.includes(ru)) el.textContent = el.textContent.replace(ru, tr);
        }
      }
  const fc = document.getElementById('footer-copy');
if (fc && L.code !== 'ru') {
  const ft = {
    en: '© 2026 Glek007 (SP10Plus). All rights reserved. Terms of use: LICENSE.txt',
    fr: '© 2026 Glek007 (SP10Plus). Tous droits réservés. Conditions d\'utilisation : LICENSE.txt',
    de: '© 2026 Glek007 (SP10Plus). Alle Rechte vorbehalten. Nutzungsbedingungen: LICENSE.txt',
    es: '© 2026 Glek007 (SP10Plus). Todos los derechos reservados. Términos de uso: LICENSE.txt',
    it: '© 2026 Glek007 (SP10Plus). Tutti i diritti riservati. Termini di utilizzo: LICENSE.txt',
    pt: '© 2026 Glek007 (SP10Plus). Todos os direitos reservados. Termos de uso: LICENSE.txt',
    pl: '© 2026 Glek007 (SP10Plus). Wszelkie prawa zastrzeżone. Warunki korzystania: LICENSE.txt',
    cs: '© 2026 Glek007 (SP10Plus). Všechna práva vyhrazena. Podmínky použití: LICENSE.txt',
    id: '© 2026 Glek007 (SP10Plus). Hak cipta dilindungi. Ketentuan penggunaan: LICENSE.txt',
    tr: '© 2026 Glek007 (SP10Plus). Tüm hakları saklıdır. Kullanım koşulları: LICENSE.txt',
    ar: '© 2026 Glek007 (SP10Plus). جميع الحقوق محفوظة. شروط الاستخدام: LICENSE.txt'
  };
  fc.textContent = ft[L.code] || ft.en;
}

    });
    const ci = document.getElementById('fb-city');
    if (ci && u.cityPh) ci.placeholder = u.cityPh;
  }).observe(document.body, { childList: true, subtree: true });
    const origFinish = finishTest;
  finishTest = function() {
    origFinish();
    const r = document.getElementById('result-screen');
    if (r.classList.contains('hidden')) return;
    const h3 = r.querySelector('h3'); if (h3) h3.textContent = u.fbTitle || 'Feedback';
    const ls = r.querySelectorAll('label');
    if (ls[0]) ls[0].textContent = u.cityLbl || 'City:';
    if (ls[1]) ls[1].textContent = u.commLbl || 'Comment:';
    const ci = document.getElementById('fb-city'); if (ci) ci.placeholder = u.cityPh || '';
    const sb = document.getElementById('send-btn'); if (sb) sb.textContent = u.sendBtn || 'Send';
    const bs = r.querySelectorAll('button');
    if (bs[1]) bs[1].textContent = u.againBtn || 'Restart';
  };
}
