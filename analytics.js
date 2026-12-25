/* The Medley Group — GA4 event tracking (centralized, site-wide)
 * -----------------------------------------------------------------
 * This file owns the DELEGATED click events that apply across every page:
 *   - phone_click            (any tel: link)
 *   - email_click            (any mailto: link)
 *   - consultation_cta_click (any CTA that links to the contact section)
 *
 * Page-specific, timing-sensitive flows are wired inline on their own pages:
 *   - consultation_start / consultation_step / generate_lead  -> index.html form script
 *   - calculator_start, calculator_used, calculator_currency_select, calculator_pdf_download, calculator_reset -> calculators/*.js
 *
 * Privacy: only predefined, non-identifying categories are sent. No names,
 * emails, phone numbers, company names, addresses, or free-text are transmitted.
 * Every call is wrapped so analytics can never break page functionality.
 */
(function () {
  'use strict';
  if (window.__tmgAnalytics) return;      // idempotent guard
  window.__tmgAnalytics = true;

  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
    } catch (e) { /* analytics must never throw into the page */ }
  }
  // Expose for inline page scripts (form, calculator) to share one entry point.
  window.tmgTrack = track;

  // Broad, non-identifying area of the page an element sits in.
  function locationOf(el) {
    try {
      if (el.closest('header, .hd')) return 'header';
      if (el.closest('footer, .foot')) return 'footer';
      if (el.closest('#contact')) return 'contact_section';
      return 'page_body';
    } catch (e) { return 'page_body'; }
  }

  // Broad service category derived from the current page (predefined set only).
  function serviceCategory() {
    var p = (location.pathname || '').toLowerCase();
    var map = {
      /* calculators first: their names contain the names of service pages */
      'mezzanine-financing-calculator': 'calculator',
      'commercial-loan-payment-calculator': 'calculator',
      'dscr-calculator': 'calculator',
      'financial-calculators': 'calculator',
      'commercial-debt-financing': 'debt_financing',
      'capital-structuring-advisory': 'capital_advisory',
      'equity-placement': 'equity_placement',
      'mezzanine-financing': 'mezzanine',
      'construction-loans': 'construction',
      'bridge-loans': 'bridge',
      'acquisition-financing': 'acquisition',
      'refinance-recapitalization': 'refinance',
      'multifamily-financing': 'multifamily',
      'hotel-financing': 'hospitality',
      'healthcare-financing': 'healthcare',
      'casino-gaming-financing': 'casino_gaming',
      'sports-venue-financing': 'sports_venue',
      'capital-stack-calculator': 'calculator'
    };
    for (var k in map) { if (map.hasOwnProperty(k) && p.indexOf(k) !== -1) return map[k]; }
    return 'general';
  }

  // Button/label text, stripped of arrows and clamped. Labels are not PII.
  function cleanText(t) {
    return (t || '')
      .replace(/&rarr;|&#8594;/g, '')
      .replace(/[→←➜>]+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80);
  }

  // Single delegated listener (capture phase so it runs before navigation).
  document.addEventListener('click', function (e) {
    var a = (e.target && e.target.closest) ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';

    if (href.indexOf('tel:') === 0) {
      track('phone_click', {
        contact_method: 'phone',
        link_location: locationOf(a),
        transport_type: 'beacon'
      });
      return;
    }

    if (href.indexOf('mailto:') === 0) {
      track('email_click', {
        contact_method: 'email',
        link_location: locationOf(a),
        contact_purpose: /careers@/i.test(href) ? 'careers' : 'financing_inquiry',
        transport_type: 'beacon'
      });
      return;
    }

    // Consultation CTA = any link to the contact section, excluding the plain
    // "Contact" / "Home" navigation links (which are wayfinding, not CTAs).
    if (href.indexOf('#contact') !== -1) {
      var txt = cleanText(a.textContent);
      if (/^(contact|home)$/i.test(txt)) return;
      var cls = a.className || '';
      var loc = /herocta|hcta/.test(cls) ? 'hero'
              : (a.closest('footer, .foot') ? 'footer'
              : (a.id === 'ctaBtn' ? 'calculator' : 'inline'));
      track('consultation_cta_click', {
        cta_text: txt || 'consultation',
        cta_location: loc,
        service_category: serviceCategory(),
        transport_type: 'beacon'
      });
    }
  }, true);
})();
