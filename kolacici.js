/* Logopedski centar SANO · pristanak na kolačiće i Google Analytics
   Google Analytics (G-9LFF1YM5NT) učitava se TEK nakon što posjetitelj
   prihvati analitičke kolačiće. Izbor se pamti u localStorage ('sano_consent').
   Javno sučelje: window.sanoConsent.get() / set({a, m}) / open()
   Događaj 'sano-consent' (detail = {a, m}) javlja promjenu izbora. */
(function () {
  'use strict';
  var GA_ID = 'G-9LFF1YM5NT';
  var KEY = 'sano_consent';
  var OLD = 'sano_cookies'; // stari ključ: početna ga koristi za kartu
  var gaLoaded = false;

  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && typeof v === 'object') return { a: !!v.a, m: !!v.m }; } catch (e) {}
    return null;
  }
  function write(c) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ a: !!c.a, m: !!c.m, t: new Date().toISOString().slice(0, 10) }));
      localStorage.setItem(OLD, c.m ? 'accepted' : 'declined');
    } catch (e) {}
  }

  // Google consent mode: sve odbijeno dok posjetitelj ne odluči drugačije
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });

  function loadGA() {
    window['ga-disable-' + GA_ID] = false;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    if (gaLoaded) return;
    gaLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
  }
  function stopGA() {
    window['ga-disable-' + GA_ID] = true;
    gtag('consent', 'update', { analytics_storage: 'denied' });
    // obriši postojeće _ga kolačiće
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n === '_ga' || n.indexOf('_ga_') === 0) {
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
          document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  function apply(c, prev) {
    if (c.a) loadGA(); else if (prev && prev.a) stopGA();
  }

  function set(c) {
    var prev = read() || { a: false, m: false };
    var next = { a: c.a !== undefined ? !!c.a : prev.a, m: c.m !== undefined ? !!c.m : prev.m };
    write(next);
    apply(next, prev);
    hide();
    try { window.dispatchEvent(new CustomEvent('sano-consent', { detail: next })); } catch (e) {}
    return next;
  }

  /* ---------- banner ---------- */
  var box = null;
  var css = '' +
    '#sano-ck{position:fixed;left:20px;right:20px;bottom:20px;z-index:130;max-width:560px;margin:0 auto;background:#fff;border:1px solid #E6EDF5;border-radius:18px;box-shadow:0 18px 50px rgba(24,34,52,.22);padding:24px;font-family:"Mulish",system-ui,sans-serif;color:#1A2E3B;max-height:calc(100vh - 40px);overflow:auto}' +
    '#sano-ck .ck-top{display:flex;gap:16px;align-items:flex-start}' +
    '#sano-ck .ck-ico{flex:none;width:42px;height:42px;border-radius:12px;background:#e7f6f8;display:flex;align-items:center;justify-content:center;font-size:24px}' +
    '#sano-ck strong.ck-t{display:block;font-size:16px;font-weight:700}' +
    '#sano-ck p{font-size:12px;line-height:1.6;color:#6B7A90;margin:8px 0 0}' +
    '#sano-ck a{color:#0f7c8c;text-decoration:underline}' +
    '#sano-ck .ck-btns{display:flex;gap:12px;margin-top:16px;flex-wrap:wrap}' +
    '#sano-ck button{flex:1;min-width:130px;height:46px;border-radius:12px;font-family:inherit;font-size:16px;cursor:pointer}' +
    '#sano-ck .ck-yes{border:none;background:#14A0B7;color:#fff;font-weight:800;box-shadow:0 8px 18px rgba(20,160,183,.28)}' +
    '#sano-ck .ck-yes:hover{background:#0f7c8c}' +
    '#sano-ck .ck-no{border:1.5px solid #E6EDF5;background:#fff;color:#4b5563;font-weight:700}' +
    '#sano-ck .ck-no:hover{background:#f5f9fe}' +
    '#sano-ck .ck-set{flex:0 0 100%;height:auto;min-width:0;border:none;background:none;color:#0f7c8c;font-weight:800;font-size:14px;padding:4px 0;text-decoration:underline}' +
    '#sano-ck .ck-opts{margin-top:16px;border:1px solid #E6EDF5;border-radius:14px;overflow:hidden}' +
    '#sano-ck label{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;cursor:pointer}' +
    '#sano-ck label+label{border-top:1px solid #E6EDF5}' +
    '#sano-ck input{flex:none;width:20px;height:20px;margin:1px 0 0;accent-color:#14A0B7}' +
    '#sano-ck .ck-l{font-size:14px;font-weight:800}' +
    '#sano-ck .ck-d{display:block;font-size:12px;line-height:1.5;color:#6B7A90;font-weight:400;margin-top:2px}' +
    '@media (max-width:520px){#sano-ck{left:12px;right:12px;bottom:12px;padding:18px}}';

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }

  function show(withOptions) {
    if (!document.body) { document.addEventListener('DOMContentLoaded', function () { show(withOptions); }); return; }
    hide();
    if (!document.getElementById('sano-ck-css')) {
      var st = document.createElement('style'); st.id = 'sano-ck-css'; st.textContent = css; document.head.appendChild(st);
    }
    var cur = read() || { a: false, m: false };
    box = el('<div id="sano-ck" role="dialog" aria-live="polite" aria-label="Postavke kolačića">' +
      '<div class="ck-top"><span class="ck-ico" aria-hidden="true">🍪</span><div>' +
      '<strong class="ck-t">Kolačići (cookies)</strong>' +
      '<p>Nužni kolačići potrebni su za rad stranice. Uz Vaš pristanak koristimo i Google Analytics, kako bismo vidjeli koje su stranice roditeljima korisne, te ugrađenu Google kartu. Možete prihvatiti sve, odbiti ili odabrati sami. <a href="politika-privatnosti.html">Više o kolačićima</a></p>' +
      '</div></div>' +
      '<div class="ck-opts" hidden>' +
      '<label><input type="checkbox" checked disabled><span><span class="ck-l">Nužni</span><span class="ck-d">Pamte Vaš izbor o kolačićima. Uvijek uključeni.</span></span></label>' +
      '<label><input type="checkbox" data-k="a"' + (cur.a ? ' checked' : '') + '><span><span class="ck-l">Analitički</span><span class="ck-d">Google Analytics: anonimna statistika posjeta (koje stranice se čitaju i odakle posjetitelji dolaze).</span></span></label>' +
      '<label><input type="checkbox" data-k="m"' + (cur.m ? ' checked' : '') + '><span><span class="ck-l">Google karta</span><span class="ck-d">Prikaz karte s lokacijom centra. Google pri tome postavlja svoje kolačiće.</span></span></label>' +
      '</div>' +
      '<div class="ck-btns">' +
      '<button type="button" class="ck-yes" data-act="all">Prihvaćam sve</button>' +
      '<button type="button" class="ck-no" data-act="none">Odbijam</button>' +
      '<button type="button" class="ck-set" data-act="opts">Odaberi sam</button>' +
      '</div></div>');
    var opts = box.querySelector('.ck-opts');
    var setBtn = box.querySelector('[data-act="opts"]');
    function openOpts() { opts.hidden = false; setBtn.textContent = 'Spremi odabir'; setBtn.setAttribute('data-act', 'save'); }
    if (withOptions) openOpts();
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'all') set({ a: true, m: true });
      else if (act === 'none') set({ a: false, m: false });
      else if (act === 'opts') openOpts();
      else if (act === 'save') set({ a: box.querySelector('[data-k="a"]').checked, m: box.querySelector('[data-k="m"]').checked });
    });
    document.body.appendChild(box);
  }
  function hide() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }

  window.sanoConsent = {
    get: read,
    set: set,
    open: function () { show(true); }
  };

  // pokretanje
  var c = read();
  if (c) apply(c, null);
  else show(false);

  // bilo koji element s data-sano-cookies otvara postavke
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-sano-cookies]');
    if (t) { e.preventDefault(); show(true); }
  });
})();
