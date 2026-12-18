/* Einfacher Editor für die Vorschau der Bezahlseite.
 * - Button "Seite bearbeiten" öffnet ein Seitenpanel
 * - Beschreibung visuell (oder als HTML) bearbeiten, Änderungen erscheinen sofort auf der Seite
 * - Banner-Bild per URL oder Datei austauschen
 * - Alles wird automatisch im Browser (localStorage) gespeichert
 * - "HTML kopieren" liefert den Text zum Einfügen in den Editor der echten Bezahlseite
 */
(function () {
  'use strict';

  var STORE_KEY = 'lb-payment-editor-v1';
  var desc = document.querySelector('.header-description');
  if (!desc) return;
  var banner = document.querySelector('.custom-shop__content .fr-view img');

  var DEFAULT_DESC = desc.innerHTML;
  var DEFAULT_BANNER = banner ? banner.getAttribute('src') : '';
  var DEFAULT_SRCSET = banner ? banner.getAttribute('srcset') : null;

  var COLORS = [
    ['Text', '#333333'], ['Rot', '#ed5a3a'], ['Grün', '#41a85f'], ['Salbei', '#839082'], ['Grau', '#6b6b6b']
  ];
  var MARKERS = [
    ['Rot', '#ed5a3a'], ['Rosa', '#f7c6cf'], ['Beige', '#f5f1e9'], ['Gelb', '#fff3b0']
  ];

  var SNIPPETS = {
    facts:
      '<table style="width: 100%; border-collapse: separate; border-spacing: 8px 0; margin: 8px -8px 24px;"><tbody><tr>' +
      cell('📅 <strong>Start: TT.MM.JJJJ</strong>', 'kurzer Zusatz') +
      cell('🛡️ <strong>14 Tage Geld-zurück</strong>', 'ohne Wenn und Aber') +
      cell('💳 <strong>Ratenzahlung möglich</strong>', 'unten Klarna oder PayPal wählen') +
      '</tr></tbody></table><p><br></p>',
    good:
      box('rgb(237, 245, 239)', 'rgb(65, 168, 95)', '🛡️ <strong>Überschrift.</strong> Dein Text hier.'),
    info:
      box('rgb(245, 241, 233)', 'rgb(131, 144, 130)', '💡 <strong>Überschrift.</strong> Dein Text hier.'),
    rating:
      '<p style="font-size: 15px; color: rgb(51, 51, 51);"><span style="color: rgb(0, 182, 122);">★★★★★</span>&nbsp; ' +
      '<strong>„Hervorragend“ auf Trustpilot</strong> · über 1.600 Bewertungen</p>',
    quote:
      '<p style="font-size: 15px; font-style: italic; border-left: 3px solid rgb(237, 90, 58); padding-left: 14px; color: rgb(51, 51, 51);">' +
      '„Zitat einer Absolventin oder eines Absolventen.“<br><span style="font-style: normal; font-size: 13px; color: rgb(102, 102, 102);">– Name, Ort</span></p>',
    line: '<hr style="border: 0; border-top: 1px solid rgb(229, 224, 214); margin: 20px 0;"><p><br></p>'
  };

  function cell(title, sub) {
    return '<td style="width: 33%; background-color: rgb(245, 241, 233); border-radius: 8px; padding: 14px 16px; font-size: 15px; vertical-align: top;">' +
      title + '<br><span style="font-size: 13px; color: rgb(102, 102, 102);">' + sub + '</span></td>';
  }
  function box(bg, border, html) {
    return '<table style="width: 100%; border-collapse: collapse; margin-bottom: 12px;"><tbody><tr>' +
      '<td style="background-color: ' + bg + '; border-left: 4px solid ' + border + '; border-radius: 6px; padding: 16px 18px; font-size: 15px; line-height: 1.5;">' +
      html + '</td></tr></tbody></table><p><br></p>';
  }

  /* ---------- state ---------- */
  var state = load() || {};
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { return null; }
  }
  var saveTimer;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
        setStatus('Gespeichert in diesem Browser · ' + new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }));
      } catch (e) {
        setStatus('⚠️ Konnte nicht speichern (Bild zu groß?). Lieber eine Bild-URL verwenden.');
      }
    }, 300);
  }

  function applyDesc(html) { desc.innerHTML = html; }
  function applyBanner(src) {
    if (!banner) return;
    if (src && src !== DEFAULT_BANNER) {
      banner.removeAttribute('srcset');
      banner.removeAttribute('sizes');
      banner.src = src;
    } else {
      banner.src = DEFAULT_BANNER;
      if (DEFAULT_SRCSET) banner.setAttribute('srcset', DEFAULT_SRCSET);
    }
  }
  if (state.desc) applyDesc(state.desc);
  if (state.banner) applyBanner(state.banner);

  /* ---------- UI ---------- */
  var root = el('div', 'lbe-root');
  root.innerHTML =
    '<button type="button" class="lbe-fab">✏️ Seite bearbeiten</button>' +
    '<aside class="lbe-panel" aria-label="Seite bearbeiten" role="dialog">' +
    '  <div class="lbe-head"><div><p class="lbe-title">Bezahlseite bearbeiten</p>' +
    '    <p class="lbe-sub">Änderungen erscheinen sofort links auf der Seite.</p></div>' +
    '    <button type="button" class="lbe-close" title="Schließen" aria-label="Schließen">×</button></div>' +
    '  <div class="lbe-tabs" role="tablist">' +
    '    <button type="button" class="lbe-tab" role="tab" data-tab="text" aria-selected="true">Beschreibung</button>' +
    '    <button type="button" class="lbe-tab" role="tab" data-tab="banner" aria-selected="false">Banner</button>' +
    '    <button type="button" class="lbe-tab" role="tab" data-tab="html" aria-selected="false">HTML</button>' +
    '  </div>' +
    '  <div class="lbe-body">' +
    '    <div class="lbe-pane" data-pane="text">' +
    '      <div class="lbe-toolbar"></div>' +
    '      <div class="lbe-edit fr-view" contenteditable="true" spellcheck="true"></div>' +
    '      <p class="lbe-hint">Tipp: Text markieren und oben formatieren. Platzhalter in [eckigen Klammern] ersetzen oder löschen.</p>' +
    '    </div>' +
    '    <div class="lbe-pane" data-pane="banner" hidden>' +
    '      <img class="lbe-banner-preview" alt="Aktuelles Banner">' +
    '      <label class="lbe-field"><span class="lbe-label">Bild-URL</span>' +
    '        <input class="lbe-input lbe-banner-url" type="url" placeholder="https://…"></label>' +
    '      <label class="lbe-drop">📁 Bild vom Computer wählen<input type="file" accept="image/*" hidden class="lbe-banner-file"></label>' +
    '      <p class="lbe-hint">Empfohlen: ca. 1920 × 500 px. Bilder vom Computer bleiben nur in diesem Browser.</p>' +
    '      <p><button type="button" class="lbe-action lbe-banner-reset">Original-Banner wiederherstellen</button></p>' +
    '    </div>' +
    '    <div class="lbe-pane" data-pane="html" hidden>' +
    '      <textarea class="lbe-code" spellcheck="false" aria-label="HTML der Beschreibung"></textarea>' +
    '      <p class="lbe-hint">Für Fortgeschrittene: Änderungen hier werden direkt übernommen.</p>' +
    '    </div>' +
    '  </div>' +
    '  <div class="lbe-foot">' +
    '    <span class="lbe-status">Änderungen werden automatisch in diesem Browser gespeichert.</span>' +
    '    <button type="button" class="lbe-action lbe-action--primary lbe-copy">HTML kopieren</button>' +
    '    <button type="button" class="lbe-action lbe-download">Herunterladen</button>' +
    '    <button type="button" class="lbe-action lbe-action--ghost lbe-reset">Zurücksetzen</button>' +
    '  </div>' +
    '</aside>' +
    '<div class="lbe-toast" role="status" aria-live="polite"></div>';
  document.body.appendChild(root);

  var $ = function (s) { return root.querySelector(s); };
  var fab = $('.lbe-fab'), panel = $('.lbe-panel'), edit = $('.lbe-edit'), code = $('.lbe-code');
  var toolbar = $('.lbe-toolbar'), statusEl = $('.lbe-status'), toast = $('.lbe-toast');
  var bannerPreview = $('.lbe-banner-preview'), bannerUrl = $('.lbe-banner-url');

  function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }
  function setStatus(t) { statusEl.textContent = t; }
  function showToast(t) {
    toast.textContent = t; toast.classList.add('lbe-show');
    clearTimeout(showToast.t); showToast.t = setTimeout(function () { toast.classList.remove('lbe-show'); }, 2200);
  }

  /* ---------- open / close ---------- */
  function open() {
    edit.innerHTML = desc.innerHTML;
    panel.classList.add('lbe-open');
    document.body.classList.add('lbe-has-panel');
    fab.hidden = true;
    refreshBannerPane();
    setTimeout(function () { edit.focus(); }, 250);
  }
  function close() {
    panel.classList.remove('lbe-open');
    document.body.classList.remove('lbe-has-panel');
    fab.hidden = false;
  }
  fab.addEventListener('click', open);
  $('.lbe-close').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('lbe-open')) close(); });

  /* ---------- tabs ---------- */
  root.querySelectorAll('.lbe-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      root.querySelectorAll('.lbe-tab').forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
      root.querySelectorAll('.lbe-pane').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== tab.getAttribute('data-tab'); });
      if (tab.getAttribute('data-tab') === 'html') code.value = pretty(desc.innerHTML);
      if (tab.getAttribute('data-tab') === 'text') edit.innerHTML = desc.innerHTML;
    });
  });

  /* ---------- text sync ---------- */
  function commitDesc(html) {
    applyDesc(html);
    state.desc = html;
    save();
  }
  edit.addEventListener('input', function () { commitDesc(edit.innerHTML); });
  code.addEventListener('input', function () { commitDesc(code.value); });

  /* ---------- toolbar ---------- */
  try { document.execCommand('styleWithCSS', false, true); } catch (e) { /* ignore */ }

  function exec(cmd, val) {
    edit.focus();
    document.execCommand(cmd, false, val);
    commitDesc(edit.innerHTML);
  }
  function selectedHtml() {
    var sel = window.getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return '';
    var div = document.createElement('div');
    div.appendChild(sel.getRangeAt(0).cloneContents());
    return div.innerHTML;
  }
  function wrapStyle(style) {
    var html = selectedHtml();
    if (!html) { showToast('Bitte zuerst Text markieren'); return; }
    exec('insertHTML', '<span style="' + style + '">' + html + '</span>');
  }

  function btn(label, title, fn) {
    var b = el('button', 'lbe-btn'); b.type = 'button'; b.innerHTML = label; b.title = title;
    b.addEventListener('mousedown', function (e) { e.preventDefault(); }); // Auswahl behalten
    b.addEventListener('click', fn);
    toolbar.appendChild(b); return b;
  }
  function sep() { toolbar.appendChild(el('span', 'lbe-sep')); }
  function select(title, options, fn) {
    var s = el('select', 'lbe-select'); s.title = title;
    options.forEach(function (o) { var op = document.createElement('option'); op.value = o[1]; op.textContent = o[0]; s.appendChild(op); });
    var saved;
    s.addEventListener('mousedown', function () {
      var sel = window.getSelection(); saved = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    });
    s.addEventListener('change', function () {
      if (saved && edit.contains(saved.commonAncestorContainer)) {
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(saved);
      }
      if (s.value) fn(s.value);
      s.selectedIndex = 0;
    });
    toolbar.appendChild(s); return s;
  }
  function swatches(title, list, fn) {
    var wrap = el('span', 'lbe-swatches'); wrap.title = title;
    list.forEach(function (c) {
      var b = el('button', 'lbe-swatch'); b.type = 'button'; b.style.background = c[1]; b.title = title + ': ' + c[0];
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
      b.addEventListener('click', function () { fn(c[1]); });
      wrap.appendChild(b);
    });
    toolbar.appendChild(wrap);
  }

  select('Absatzformat', [['Format', ''], ['Überschrift', 'h2'], ['Zwischenüberschrift', 'h3'], ['Normaler Text', 'p']],
    function (v) { exec('formatBlock', v); });
  select('Schriftgröße', [['Größe', ''], ['Klein', '13px'], ['Normal', '15px'], ['Groß', '18px'], ['Sehr groß', '22px']],
    function (v) { wrapStyle('font-size: ' + v + ';'); });
  sep();
  btn('<b>F</b>', 'Fett', function () { exec('bold'); });
  btn('<i>K</i>', 'Kursiv', function () { exec('italic'); });
  btn('<u>U</u>', 'Unterstrichen', function () { exec('underline'); });
  sep();
  btn('• Liste', 'Aufzählung', function () { exec('insertUnorderedList'); });
  btn('1. Liste', 'Nummerierte Liste', function () { exec('insertOrderedList'); });
  btn('🔗', 'Link einfügen', function () {
    var url = window.prompt('Link-Adresse (z. B. https://… oder mailto:…):', 'https://');
    if (url && url !== 'https://') exec('createLink', url);
  });
  sep();
  swatches('Textfarbe', COLORS, function (c) { exec('foreColor', c); });
  sep();
  swatches('Markierung', MARKERS, function (c) {
    exec('hiliteColor', c);
    if (c === '#ed5a3a') exec('foreColor', '#ffffff');
  });
  sep();
  select('Baustein einfügen', [
    ['+ Baustein', ''], ['Fakten-Kacheln', 'facts'], ['Grüne Hinweis-Box', 'good'], ['Beige Info-Box', 'info'],
    ['Bewertungs-Zeile', 'rating'], ['Kundenzitat', 'quote'], ['Trennlinie', 'line']
  ], function (v) { insertBlock(SNIPPETS[v]); });

  /* Bausteine als eigenen Block hinter dem Absatz mit dem Cursor einfügen */
  function insertBlock(html) {
    var sel = window.getSelection();
    var node = sel.rangeCount ? sel.getRangeAt(0).endContainer : null;
    while (node && node.parentNode !== edit) node = node.parentNode;
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    var last = tpl.content.lastChild;
    if (node) edit.insertBefore(tpl.content, node.nextSibling);
    else edit.appendChild(tpl.content);
    if (last) {
      var r = document.createRange();
      r.selectNodeContents(last); r.collapse(false);
      sel.removeAllRanges(); sel.addRange(r);
      if (last.scrollIntoView) last.scrollIntoView({ block: 'nearest' });
    }
    edit.focus();
    commitDesc(edit.innerHTML);
  }
  sep();
  btn('↶', 'Rückgängig', function () { exec('undo'); });
  btn('↷', 'Wiederholen', function () { exec('redo'); });
  btn('⌫ Format', 'Formatierung entfernen', function () { exec('removeFormat'); });

  /* ---------- banner ---------- */
  function refreshBannerPane() {
    if (!banner) { $('[data-tab="banner"]').hidden = true; return; }
    bannerPreview.src = banner.currentSrc || banner.src;
    bannerUrl.value = state.banner && state.banner.indexOf('data:') !== 0 ? state.banner : '';
  }
  function setBanner(src) {
    applyBanner(src); state.banner = src; save();
    setTimeout(refreshBannerPane, 50);
  }
  bannerUrl.addEventListener('change', function () {
    var v = bannerUrl.value.trim();
    if (v) setBanner(v);
  });
  $('.lbe-banner-file').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () { setBanner(r.result); showToast('Banner ersetzt'); };
    r.readAsDataURL(f);
  });
  $('.lbe-banner-reset').addEventListener('click', function () {
    delete state.banner; applyBanner(null); save(); setTimeout(refreshBannerPane, 50); showToast('Original-Banner wiederhergestellt');
  });

  /* ---------- export ---------- */
  function cleanHtml() { return pretty(desc.innerHTML); }
  function pretty(html) {
    return html.replace(/\s*(<\/(?:p|h2|h3|ul|ol|li|table|tr|hr)>)/g, '$1').replace(/(<\/(?:p|h2|h3|ul|ol|table)>|<hr[^>]*>)(?!\n)/g, '$1\n').trim();
  }
  $('.lbe-copy').addEventListener('click', function () {
    var text = cleanHtml();
    var done = function () { showToast('HTML kopiert – im Shop-Editor in die Code-Ansicht (</>) einfügen'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  });
  function fallbackCopy(text) {
    var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(t);
  }
  $('.lbe-download').addEventListener('click', function () {
    var blob = new Blob(['<!-- Beschreibung für die Bezahlseite -->\n' + cleanHtml() + '\n'], { type: 'text/html;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'beschreibung-bezahlseite.html';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $('.lbe-reset').addEventListener('click', function () {
    if (!window.confirm('Alle Änderungen verwerfen und zum Vorschlag zurückkehren?')) return;
    state = {}; try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    applyDesc(DEFAULT_DESC); applyBanner(null);
    edit.innerHTML = DEFAULT_DESC; code.value = pretty(DEFAULT_DESC); refreshBannerPane();
    setStatus('Zurückgesetzt auf den Vorschlag.'); showToast('Zurückgesetzt');
  });

  if (state.desc || state.banner) setStatus('Deine gespeicherten Änderungen wurden geladen.');
  if (/[?&]edit\b/.test(location.search)) open();
})();
