/* Logopedski centar SANO · nenametljiva obavijest o novom materijalu
   Pojavljuje se jednom, nakon ~10 s provedenih na stranici (zbraja se kroz
   stranice u istom posjetu), ne na stranici Materijali, ne dok je otvoren
   banner kolačića. Zatvaranjem ili klikom više se ne prikazuje.
   Za novu obavijest promijenite ID, tekst, sliku i DO (datum isteka). */
(function () {
  'use strict';
  var ID = 'gpp-2026-12';
  var DO = '2027-02-01';           // nakon ovog datuma obavijest se više ne prikazuje
  var SEK = 10;                      // sekunde na stranici prije prikaza
  var LINK = 'materijali.html#grad-pun-prica';
  var SLIKA = 'images/materijali/grad-pun-prica-logopedska-vjezbenica-400.webp';

  if (new Date() >= new Date(DO)) return;
  if (/materijali\.html$/.test(location.pathname)) return;
  var KEY = 'sano_obavijest';
  try { if (localStorage.getItem(KEY) === ID) return; } catch (e) { return; }

  var spent = 0;
  try { spent = +sessionStorage.getItem(KEY + '_t') || 0; } catch (e) {}
  var shown = false, box = null;

  function done() {
    try { localStorage.setItem(KEY, ID); } catch (e) {}
  }
  function close() {
    done();
    if (!box) return;
    box.style.opacity = '0'; box.style.transform = 'translateY(16px)';
    setTimeout(function () { if (box && box.parentNode) box.parentNode.removeChild(box); }, 300);
  }

  function show() {
    if (shown) return;
    if (document.getElementById('sano-ck')) return; // pričekaj dok posjetitelj ne odluči o kolačićima
    shown = true;
    var css = '#sano-ob{position:fixed;left:20px;bottom:20px;z-index:120;width:340px;max-width:calc(100vw - 40px);background:#fff;border:1px solid #E6EDF5;border-radius:22px 22px 22px 8px;box-shadow:0 18px 50px rgba(24,34,52,.22);padding:16px;display:flex;gap:14px;align-items:center;font-family:"Mulish",system-ui,sans-serif;color:#1A2E3B;opacity:0;transform:translateY(16px);transition:opacity .35s ease,transform .35s ease}' +
      '#sano-ob.on{opacity:1;transform:none}' +
      '#sano-ob img{flex:none;width:64px;height:auto;border-radius:6px;box-shadow:0 6px 14px rgba(60,50,30,.18)}' +
      '#sano-ob .ob-k{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;background:#F1E7D6;color:#42280a;padding:2px 8px;border-radius:5px}' +
      '#sano-ob strong{display:block;font-family:"Lora",Georgia,serif;font-size:18px;color:#2f3945;margin:6px 0 2px}' +
      '#sano-ob p{font-size:13px;line-height:1.45;color:#6B7A90;margin:0}' +
      '#sano-ob a.ob-a{display:inline-block;margin-top:8px;font-size:14px;font-weight:800;color:#0f7c8c;text-decoration:none}' +
      '#sano-ob a.ob-a:hover{text-decoration:underline}' +
      '#sano-ob button{position:absolute;top:6px;right:6px;width:32px;height:32px;border:none;background:none;border-radius:50%;font-size:20px;line-height:1;color:#8a8d80;cursor:pointer}' +
      '#sano-ob button:hover{background:#f1f5fa;color:#2f3945}' +
      '@media (max-width:680px){#sano-ob{left:12px;right:12px;width:auto;max-width:none;bottom:calc(80px + env(safe-area-inset-bottom))}}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    box = document.createElement('div');
    box.id = 'sano-ob';
    box.setAttribute('role', 'status');
    box.innerHTML =
      '<img src="' + SLIKA + '" alt="" width="64" height="90">' +
      '<div style="min-width:0;padding-right:18px">' +
        '<span class="ob-k">Novo</span>' +
        '<strong>Grad pun priča</strong>' +
        '<p>Nova vježbenica za čitanje i razumijevanje pročitanoga, za niže razrede osnovne škole.</p>' +
        '<a class="ob-a" href="' + LINK + '">Pogledajte vježbenicu →</a>' +
      '</div>' +
      '<button type="button" aria-label="Zatvori obavijest">×</button>';
    box.querySelector('button').addEventListener('click', close);
    box.querySelector('a').addEventListener('click', done);
    document.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('on'); }); });
  }

  var timer = setInterval(function () {
    if (document.hidden) return;
    spent++;
    try { sessionStorage.setItem(KEY + '_t', spent); } catch (e) {}
    if (spent >= SEK && document.body) { show(); if (shown) clearInterval(timer); }
  }, 1000);
})();
