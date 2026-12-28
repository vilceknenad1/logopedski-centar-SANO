/* Logopedski centar SANO · nenametljive obavijesti (jedna po jedna)
   Popis OBAVIJESTI ide redom: prikazuje se prva koja je aktivna i koju
   posjetitelj još nije zatvorio. Nikad dvije odjednom, ne dok je otvoren
   banner kolačića. Zatvaranjem ili klikom obavijest se više ne prikazuje.
   Za novu obavijest dodajte stavku s novim id-jem i datumima od/do. */
(function () {
  'use strict';
  var OBAVIJESTI = [
    {
      id: 'cestitka-2027',
      od: '2026-12-24', do: '2027-01-07',
      sek: 3,
      ikona: '✨',
      oznaka: 'Sretni blagdani',
      naslov: 'Sretna nova 2027.!',
      tekst: 'Hvala svim obiteljima na povjerenju u protekloj godini. Želimo vam zdravu i radosnu novu godinu, punu malih koraka i velikih uspjeha.',
      potpis: 'Vaš tim Logopedskog centra SANO'
    },
    {
      id: 'gpp-2026-12',
      od: '2026-12-14', do: '2027-02-01',
      sek: 10,
      slika: 'images/materijali/grad-pun-prica-logopedska-vjezbenica-400.webp',
      oznaka: 'Novo',
      naslov: 'Grad pun priča',
      tekst: 'Nova vježbenica za čitanje i razumijevanje pročitanoga, za niže razrede osnovne škole.',
      link: 'materijali.html#grad-pun-prica',
      linkTekst: 'Pogledajte vježbenicu →',
      nijeNa: /materijali\.html$/
    }
  ];

  var KEY = 'sano_obavijest';
  var seen = [];
  try { seen = JSON.parse(localStorage.getItem(KEY + 'i') || '[]'); } catch (e) { return; }
  try { var old = localStorage.getItem(KEY); if (old && seen.indexOf(old) < 0) seen.push(old); } catch (e) {}

  var now = new Date();
  var ob = null;
  for (var i = 0; i < OBAVIJESTI.length; i++) {
    var o = OBAVIJESTI[i];
    if (now < new Date(o.od) || now >= new Date(o.do)) continue;
    if (seen.indexOf(o.id) >= 0) continue;
    if (o.nijeNa && o.nijeNa.test(location.pathname)) continue;
    ob = o; break;
  }
  if (!ob) return;

  var TK = KEY + '_t_' + ob.id;
  var spent = 0;
  try { spent = +sessionStorage.getItem(TK) || 0; } catch (e) {}
  var shown = false, box = null;

  function done() {
    if (seen.indexOf(ob.id) < 0) seen.push(ob.id);
    try { localStorage.setItem(KEY + 'i', JSON.stringify(seen)); } catch (e) {}
  }
  function close() {
    done();
    if (!box) return;
    box.style.opacity = '0'; box.style.transform = 'translateY(16px)';
    setTimeout(function () { if (box && box.parentNode) box.parentNode.removeChild(box); }, 300);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function show() {
    if (shown) return;
    if (document.getElementById('sano-ck')) return; // pričekaj odluku o kolačićima
    shown = true;
    var css = '#sano-ob{position:fixed;left:20px;bottom:20px;z-index:120;width:350px;max-width:calc(100vw - 40px);background:#fff;border:1px solid #E6EDF5;border-radius:22px 22px 22px 8px;box-shadow:0 18px 50px rgba(24,34,52,.22);padding:16px;display:flex;gap:14px;align-items:center;font-family:"Mulish",system-ui,sans-serif;color:#1A2E3B;opacity:0;transform:translateY(16px);transition:opacity .35s ease,transform .35s ease}' +
      '#sano-ob.on{opacity:1;transform:none}' +
      '#sano-ob img{flex:none;width:64px;height:auto;border-radius:6px;box-shadow:0 6px 14px rgba(60,50,30,.18)}' +
      '#sano-ob .ob-i{flex:none;width:56px;height:56px;border-radius:16px;background:linear-gradient(135deg,#e7f6f8,#F6EEDF);display:flex;align-items:center;justify-content:center;font-size:30px}' +
      '#sano-ob .ob-k{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;background:#F1E7D6;color:#42280a;padding:2px 8px;border-radius:5px}' +
      '#sano-ob strong{display:block;font-family:"Lora",Georgia,serif;font-size:18px;color:#2f3945;margin:6px 0 2px}' +
      '#sano-ob p{font-size:13px;line-height:1.45;color:#6B7A90;margin:0}' +
      '#sano-ob a.ob-a{display:inline-block;margin-top:8px;font-size:14px;font-weight:800;color:#0f7c8c;text-decoration:none}' +
      '#sano-ob a.ob-a:hover{text-decoration:underline}' +
      '#sano-ob button{position:absolute;top:6px;right:6px;width:32px;height:32px;border:none;background:none;border-radius:50%;font-size:20px;line-height:1;color:#8a8d80;cursor:pointer}' +
      '#sano-ob button:hover{background:#f1f5fa;color:#2f3945}' +
      '@media (max-width:680px){#sano-ob{left:12px;right:12px;width:auto;max-width:none;bottom:calc(80px + env(safe-area-inset-bottom))}}';
    if (!document.getElementById('sano-ob-css')) {
      var st = document.createElement('style'); st.id = 'sano-ob-css'; st.textContent = css; document.head.appendChild(st);
    }
    box = document.createElement('div');
    box.id = 'sano-ob';
    box.setAttribute('role', 'status');
    box.innerHTML =
      (ob.slika ? '<img src="' + esc(ob.slika) + '" alt="" width="64" height="90">' : '<span class="ob-i" aria-hidden="true">' + ob.ikona + '</span>') +
      '<div style="min-width:0;padding-right:18px">' +
        '<span class="ob-k">' + esc(ob.oznaka) + '</span>' +
        '<strong>' + esc(ob.naslov) + '</strong>' +
        '<p>' + esc(ob.tekst) + '</p>' +
        (ob.potpis ? '<p style="margin-top:6px;font-weight:700;color:#2f3945">' + esc(ob.potpis) + '</p>' : '') +
        (ob.link ? '<a class="ob-a" href="' + esc(ob.link) + '">' + esc(ob.linkTekst) + '</a>' : '') +
      '</div>' +
      '<button type="button" aria-label="Zatvori obavijest">×</button>';
    box.querySelector('button').addEventListener('click', close);
    var a = box.querySelector('a'); if (a) a.addEventListener('click', done);
    document.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('on'); }); });
  }

  var timer = setInterval(function () {
    if (document.hidden) return;
    spent++;
    try { sessionStorage.setItem(TK, spent); } catch (e) {}
    if (spent >= ob.sek && document.body) { show(); if (shown) clearInterval(timer); }
  }, 1000);
})();
