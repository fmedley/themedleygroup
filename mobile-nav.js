/* Superseded by site-nav.js on 2026-12-22. Kept so cached copies of older pages still work; safe to delete after January 2027. */
/* The Medley Group — accessible mobile navigation.
   Builds a hamburger menu from the existing primary nav. No dependencies.
   Desktop navigation is untouched above 900px. */
(function () {
  'use strict';

  var CSS = '' +
    '.mnav-toggle{display:none;align-items:center;justify-content:center;width:44px;height:44px;border:0;background:transparent;color:#fff;cursor:pointer;padding:10px;margin-left:10px;border-radius:8px;-webkit-tap-highlight-color:transparent}' +
    '.mnav-toggle:focus-visible{outline:3px solid #f2c431;outline-offset:2px}' +
    '.mnav-bars{display:block;width:24px;height:16px;position:relative;pointer-events:none}' +
    '.mnav-bars span{position:absolute;left:0;width:100%;height:2px;background:currentColor;border-radius:2px;transition:transform .25s ease,opacity .2s ease}' +
    '.mnav-bars span:nth-child(1){top:0}.mnav-bars span:nth-child(2){top:7px}.mnav-bars span:nth-child(3){top:14px}' +
    '.mnav-toggle[aria-expanded="true"] .mnav-bars span:nth-child(1){transform:translateY(7px) rotate(45deg)}' +
    '.mnav-toggle[aria-expanded="true"] .mnav-bars span:nth-child(2){opacity:0}' +
    '.mnav-toggle[aria-expanded="true"] .mnav-bars span:nth-child(3){transform:translateY(-7px) rotate(-45deg)}' +
    '.mnav-backdrop{position:fixed;inset:0;background:rgba(10,16,22,.55);z-index:1000;opacity:0;transition:opacity .25s ease}' +
    '.mnav-backdrop.is-open{opacity:1}.mnav-backdrop[hidden]{display:none}' +
    '.mnav-panel{position:fixed;top:0;right:0;bottom:0;width:min(84vw,330px);max-width:100vw;background:#16222d;z-index:1001;padding:78px 22px 34px;overflow-y:auto;-webkit-overflow-scrolling:touch;box-shadow:-10px 0 44px rgba(0,0,0,.45);transform:translateX(100%);visibility:hidden;transition:transform .28s ease,visibility .28s ease}' +
    '.mnav-panel.is-open{transform:translateX(0);visibility:visible}' +
    '.mnav-list{list-style:none;margin:0;padding:0}' +
    '.mnav-list a{display:block;color:#fff;text-decoration:none;font-weight:600;font-size:15px;letter-spacing:.08em;text-transform:uppercase;padding:14px 10px;border-bottom:1px solid rgba(255,255,255,.09)}' +
    '.mnav-list a:hover,.mnav-list a.active{color:#f2c431}' +
    '.mnav-list a:focus-visible{outline:3px solid #f2c431;outline-offset:-2px}' +
    '.mnav-list a.mnav-call{color:#f2c431;font-weight:700;border-bottom:0;margin-top:16px;letter-spacing:.02em}' +
    'body.mnav-lock{overflow:hidden}' +
    '@media (max-width:900px){' +
      'html.mnav-ready .nav .links{display:none}' +
      'html.mnav-ready header.hd nav>a:not(.callbtn){display:none}' +
      'html.mnav-ready .mnav-toggle{display:inline-flex}' +
      'html.mnav-ready .callbtn .callnum{display:none}' +
      'html.mnav-ready .callbtn{min-width:44px;min-height:44px;justify-content:center;gap:0;padding-left:0;padding-right:0;margin-left:10px}' +
      'html.mnav-ready .callbtn svg{width:22px;height:22px}' +
      'html.mnav-ready header.hd nav{flex-wrap:nowrap;gap:0;align-items:center}' +
    '}' +
    '@media (prefers-reduced-motion:reduce){.mnav-panel,.mnav-backdrop,.mnav-bars span{transition:none}}';

  function build() {
    var nav = document.querySelector('nav[aria-label="Main"]');
    if (!nav || document.querySelector('.mnav-toggle')) return;
    var anchors = Array.prototype.slice.call(nav.querySelectorAll('a'));
    if (!anchors.length) return;

    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    document.documentElement.classList.add('mnav-ready');

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mnav-toggle';
    btn.setAttribute('aria-label', 'Open menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'mnav-panel');
    btn.innerHTML = '<span class="mnav-bars"><span></span><span></span><span></span></span>';
    nav.appendChild(btn);

    var panel = document.createElement('nav');
    panel.className = 'mnav-panel';
    panel.id = 'mnav-panel';
    panel.setAttribute('aria-label', 'Site menu');
    var ul = document.createElement('ul');
    ul.className = 'mnav-list';
    anchors.forEach(function (a) {
      var li = document.createElement('li');
      var na = document.createElement('a');
      na.setAttribute('href', a.getAttribute('href'));
      na.textContent = a.textContent.replace(/\s+/g, ' ').trim();
      if (a.classList.contains('callbtn')) {
        na.className = 'mnav-call';
        var al = a.getAttribute('aria-label');
        if (al) na.setAttribute('aria-label', al);
      } else if (a.classList.contains('active')) {
        na.className = 'active';
        na.setAttribute('aria-current', 'page');
      }
      li.appendChild(na);
      ul.appendChild(li);
    });
    panel.appendChild(ul);

    var back = document.createElement('div');
    back.className = 'mnav-backdrop';
    back.hidden = true;
    document.body.appendChild(back);
    document.body.appendChild(panel);

    var open = false;
    function setOpen(o) {
      if (o === open) return;
      open = o;
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      if (o) {
        back.hidden = false;
        back.classList.add('is-open');
        panel.classList.add('is-open');
        document.body.classList.add('mnav-lock');
        var first = panel.querySelector('a');
        if (first) first.focus();
      } else {
        back.classList.remove('is-open');
        panel.classList.remove('is-open');
        document.body.classList.remove('mnav-lock');
        setTimeout(function () { if (!open) back.hidden = true; }, 300);
      }
    }

    btn.addEventListener('click', function () { setOpen(!open); });
    back.addEventListener('click', function () { setOpen(false); btn.focus(); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') { setOpen(false); btn.focus(); return; }
      if (e.key === 'Tab') {
        var links = panel.querySelectorAll('a');
        if (!links.length) return;
        var first = links[0], last = links[links.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('resize', function () { if (open && window.innerWidth > 900) { setOpen(false); } });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
