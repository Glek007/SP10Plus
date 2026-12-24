let curLang = localStorage.getItem('sp10_lang') || (navigator.language.startsWith('ru') ? 'ru' : 'en');
function toggleLang() {
  curLang = curLang === 'ru' ? 'en' : 'ru';
  localStorage.setItem('sp10_lang', curLang);
  location.reload();
}
if (curLang === 'en') {
  document.documentElement.lang = 'en';
  document.getElementById('main-title').textContent = 'SP-10+ TEST';
  document.querySelector('#gate-screen .note').textContent = 'Not a medical device, not intended for diagnosis, for informational purposes only.';
  const lbls = document.querySelectorAll('#gate-screen label');
  lbls[0].textContent = 'Your gender:';
  lbls[1].textContent = 'Your age (full years):';
  const opts = document.querySelectorAll('#user-gender option');
  opts[0].textContent = '-- Select gender --'; opts[1].textContent = 'Male'; opts[2].textContent = 'Female';
  document.getElementById('user-age').placeholder = 'Enter age';
  document.querySelector('#gate-screen button').textContent = 'Start test';
}
const EN_Q = [
  "I tend to trust people until they give me a reason not to.",
  "I enjoy helping others, even when there is nothing in it for me.",
  "I try to avoid conflicts.",
  "I believe most people are fundamentally good.",
  "I forgive grudges easily.",
  "I find it hard to say no.",
  "I often feel anxious for no reason.",
  "My mood changes frequently.",
  "I get upset easily over small things.",
  "I often feel tired and worn out.",
  "I find it hard to relax.",
  "I tend to be self-critical.",
  "It hurts me to see others suffer.",
  "I often feel for characters in movies or books.",
  "I feel other people's joy as if it were my own.",
  "It is hard for me to stay indifferent when someone cries.",
  "I often think about how other people feel.",
    "I am afraid of being abandoned.",
  "I find it hard to fully trust someone close to me.",
  "I often need reassurance that I am loved.",
  "I start worrying if a close person takes too long to reply.",
  "I connect with people easily.",
  "It is important to me that a close person is always around.",
  "I feel nervous talking to a stranger.",
  "I am afraid of being judged.",
  "I avoid making phone calls.",
  "I find it hard to speak in front of a group.",
  "I feel uncomfortable at social events.",
  "I prefer texting over talking.",
  "I felt tense.",
  "I had trouble falling asleep because of racing thoughts.",
  "I got irritated over minor things.",
  "I felt like I couldn't cope.",
  "I felt tired for no clear reason."
];
const EN_SIT = {
  kid: [
    { t: "S1. Another kid took your toy without asking and says it's theirs. What do you do?", opts: ["1) Stay quiet and walk away", "2) Ask them calmly to give it back", "3) Start yelling or snatching it back", "4) Tell an adult or teacher"] },
    { t: "S2. A friend asks to play with your favorite toy, and you know they might break or keep it.", opts: ["1) Let them play with it", "2) Say no", "3) Offer another toy instead", "4) Say I need it myself right now"] },
    { t: "S3. You see another kid fall down on the playground and cry.", opts: ["1) Go over to comfort them", "2) Walk past", "3) Call an adult for help", "4) Watch what others do"] }
  ],
  teen: [
    { t: "S1. A classmate copied your work and claimed it as their own. What do you do?", opts: ["1) Stay silent", "2) Talk to them privately", "3) Speak up in front of everyone", "4) Tell the teacher"] },
    { t: "S2. A friend asks to borrow something, and you know they won't return it.", opts: ["1) Lend it", "2) Refuse", "3) Lend half of it", "4) Say I don't have it"] },
    { t: "S3. You see a stranger crying on the street.", opts: ["1) Approach them", "2) Walk past", "3) Call someone for help", "4) Depends on the situation"] }
  ],
  adult: [
    { t: "S1. A coworker took your idea and claimed it as their own. What do you do?", opts: ["1) Stay silent", "2) Talk to them privately", "3) Speak up in front of everyone", "4) Report it to a manager"] },
    { t: "S2. An acquaintance asks to borrow money, and you know they won't pay it back.", opts: ["1) Lend the full amount", "2) Refuse", "3) Lend part of it", "4) Say I have no spare cash right now"] },
    { t: "S3. You see a stranger crying on the street.", opts: ["1) Approach them", "2) Walk past", "3) Call someone for help", "4) Depends on the situation"] }
  ]
};
if (curLang === 'en') {
  questions.forEach((q, i) => { if (EN_Q[i]) q.t = EN_Q[i]; });
  const origAdapt = adaptSit;
  adaptSit = function(age) {
    origAdapt(age);
    const src = age < 7 ? EN_SIT.kid : (age >= 18 ? EN_SIT.adult : EN_SIT.teen);
    src.forEach((item, i) => { sitQuestions[i].t = item.t; sitQuestions[i].opts = item.opts; });
  };
  if (userAge) adaptSit(userAge);
}
function syncResultScreen() {
  const res = document.getElementById('result-screen');
  if (!res || res.classList.contains('hidden')) return;
  if (curLang === 'en') {
    res.querySelector('h3').textContent = 'Feedback';
    const lbs = res.querySelectorAll('label');
    if (lbs[0]) lbs[0].textContent = 'Your city (for regional stats):';
    if (lbs[1]) lbs[1].textContent = 'Comment:';
    const ci = document.getElementById('fb-city');
    if (ci) ci.placeholder = 'e.g. New York';
    const sb = document.getElementById('send-btn');
    if (sb) sb.textContent = 'Submit feedback';
    const btns = res.querySelectorAll('button');
    if (btns[1]) btns[1].textContent = 'Take the test again';
  }
  if (!document.getElementById('res-scores-box')) {
    const sc = curLang === 'en' ? `Agreeableness: ${finalData.dobro}; Neuroticism: ${finalData.neuro}; Empathy: ${finalData.emocEmp}; Social Dependence: ${finalData.privyaz}; Anxiety: ${finalData.trevoga}; Stress: ${finalData.stress}` : finalData.scores;
    const box = document.createElement('div'); box.id = 'res-scores-box'; box.className = 'note'; box.style.marginTop = '12px';
    box.innerHTML = `<b>${curLang === 'en' ? 'Your results:' : 'Ваши результаты:'}</b><br>${sc}`;
    res.insertBefore(box, document.getElementById('fb-done'));
  }
}
new MutationObserver(syncResultScreen).observe(document.getElementById('result-screen'), { childList: true, attributes: true });
syncResultScreen();
if (curLang === 'en') {
  const cb = document.querySelector('#cookie-bar span');
  const cbs = document.querySelectorAll('#cookie-bar button');
  if (cb) cb.textContent = 'We use cookies and analytics to analyze traffic.';
  if (cbs[0]) cbs[0].textContent = 'Accept';
  if (cbs[1]) cbs[1].textContent = 'Decline';
  const origRender = renderTest;
  renderTest = function() {
    origRender();
    const n = document.querySelectorAll('#test-screen .note');
    if (n[0]) n[0].innerHTML = '<b>Part 1. Rate how much these statements describe you:</b><br><b>1</b> — not at all<br><b>2</b> — mostly not<br><b>3</b> — somewhat<br><b>4</b> — mostly yes<br><b>5</b> — definitely yes';
    if (n[1]) n[1].innerHTML = '<b>Part 2. How often do you experience these states (including the past month):</b><br><b>0</b> — never<br><b>1</b> — rarely<br><b>2</b> — sometimes<br><b>3</b> — often<br><b>4</b> — always';
    if (n[2]) n[2].innerHTML = '<b>Part 3. Situational questions</b><br>Choose the option closest to your real reaction.';
    const b = document.querySelector('#test-screen button');
    if (b) b.textContent = 'Finish test';
  };
  if (!document.getElementById('test-screen').classList.contains('hidden')) renderTest();
}
if (curLang === 'en') {
  loadCities = (q, inp, box) => fetch(`${CITY_API}?count=5&language=en&name=${encodeURIComponent(q)}`).then(r => r.json()).then(d => {
    box.innerHTML = "";
    (d.results || []).forEach(c => {
      const l = c.name + (c.admin1 ? ` (${c.admin1})` : ""), r = document.createElement("div");
      r.textContent = l; r.style.cssText = "padding:10px;border-bottom:1px solid #334155;color:#fff;cursor:pointer;";
      r.onpointerdown = e => { e.preventDefault(); inp.value = l; selectedCity = l; selectedTz = c.timezone || ""; box.style.display = "none"; };
      box.appendChild(r);
    });
    box.style.display = box.children.length ? "block" : "none";
  });
  const origChk = checkAccess; checkAccess = () => { origChk(); const m = document.getElementById('gate-msg'); if (m && m.textContent) m.textContent = 'Please select your gender and enter a valid age.'; };
  const origFin = finishTest;
  finishTest = () => { origFin(); const e = document.getElementById('test-err'); if (e && e.textContent) e.textContent = e.textContent.replace('Ответьте на вопрос №', 'Answer question #').replace('Ответьте на ситуационный вопрос С', 'Answer situational question S'); document.querySelectorAll('.err-hint').forEach(h => h.textContent = '⚠ You forgot to answer this question'); };
  const origSend = sendFeedback;
  sendFeedback = () => { if (!selectedCity) { alert('Please select a city from the list!'); return; } origSend(); const b = document.getElementById('send-btn'); if (b) b.textContent = 'Sending...'; };
  new MutationObserver(() => { const d = document.getElementById('fb-done'); if (d && d.textContent.includes('Спасибо')) d.innerHTML = '<p class="ok">Thank you! Your feedback and stats have been sent.</p>'; }).observe(document.getElementById('result-screen'), { childList: true, subtree: true });
}
