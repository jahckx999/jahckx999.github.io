/* EL SOPHORENKAKOREN — núcleo: idiomas, menu, cosmos 5D, conexão segura (Supabase REST), utilidades */
(function () {
  'use strict';
  var SB = 'https://dhdssxjhgdiwwvymzabe.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRoZHNzeGpoZ2Rpd3d2eW16YWJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI1MjA4NzYsImV4cCI6MjEwODA5Njg3Nn0.D89kzYBtuY3lrCUp3sxq5stxIKMopi-mb6AVkPVInoE';
  var BASE = '/sophorenkakoren/';
  var SK = window.SK = { BASE: BASE, SB: SB };

  /* ---------- utilidades ---------- */
  var esc = SK.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  SK.$ = function (s, r) { return (r || document).querySelector(s); };
  SK.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  SK.urlSegura = function (u) { if (!u || !/^(https?:\/\/|mailto:|tel:|\/)/i.test(String(u).trim())) return ''; try { var x = new URL(u, location.href); return /^(https?:|mailto:|tel:)$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  SK.ls = ls;

  /* ---------- idioma ---------- */
  var LANGS = ['pt', 'en', 'es'];
  var lang = ls.get('kv-idioma');
  if (LANGS.indexOf(lang) < 0) {
    var n = String((navigator.languages && navigator.languages[0]) || navigator.language || 'pt').slice(0, 2).toLowerCase();
    lang = n === 'pt' ? 'pt' : n === 'es' ? 'es' : 'en';
  }
  SK.lang = lang;
  SK.DIC = { en: {}, es: {} };
  SK.t = function (k, pt) { return (lang !== 'pt' && SK.DIC[lang] && SK.DIC[lang][k]) || pt || k; };
  SK.moeda = function (v, m) {
    if (v == null || v === '') return SK.t('consultar', 'Sob consulta');
    var loc = lang === 'pt' ? 'pt-BR' : lang === 'es' ? 'es-ES' : 'en-US';
    try { return new Intl.NumberFormat(loc, { style: 'currency', currency: m || 'BRL' }).format(v); } catch (e) { return (m || '') + ' ' + v; }
  };
  SK.data = function (d) {
    if (!d) return SK.t('a definir', 'Data a definir');
    var loc = lang === 'pt' ? 'pt-BR' : lang === 'es' ? 'es-ES' : 'en-US';
    return new Date(d).toLocaleString(loc, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  function traduzir() {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
    SK.$$('[data-i18n]').forEach(function (el) {
      if (!el.dataset.pt) el.dataset.pt = el.innerHTML;
      var k = el.dataset.i18n, v = lang === 'pt' ? el.dataset.pt : (SK.DIC[lang][k] || el.dataset.pt);
      el.innerHTML = v;
    });
    SK.$$('[data-i18n-ph]').forEach(function (el) {
      if (!el.dataset.ptph) el.dataset.ptph = el.placeholder;
      el.placeholder = lang === 'pt' ? el.dataset.ptph : (SK.DIC[lang][el.dataset.i18nPh] || el.dataset.ptph);
    });
  }
  SK.traduzir = traduzir;

  /* ---------- geometria sagrada (SVG) ---------- */
  function circ(cx, cy, r) { return '<circle cx="' + cx.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="' + r + '"/>'; }
  function poli(pts) { return '<polygon points="' + pts.map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' ') + '"/>'; }
  function ang(n, r, rot) { var a = []; for (var i = 0; i < n; i++) { var t = (rot || 0) + i * 2 * Math.PI / n; a.push([r * Math.cos(t), r * Math.sin(t)]); } return a; }
  var GEO = {
    flor: function () { var s = circ(0, 0, 20); ang(6, 20, 0).forEach(function (p) { s += circ(p[0], p[1], 20); }); ang(6, 34.64, Math.PI / 6).forEach(function (p) { s += circ(p[0], p[1], 20); }); ang(6, 40, 0).forEach(function (p) { s += circ(p[0], p[1], 20); }); return s + circ(0, 0, 60); },
    semente: function () { var s = circ(0, 0, 26); ang(6, 26, 0).forEach(function (p) { s += circ(p[0], p[1], 26); }); return s + circ(0, 0, 52); },
    metatron: function () { var pts = [[0, 0]].concat(ang(6, 30, -Math.PI / 2), ang(6, 60, -Math.PI / 2)); var s = ''; pts.forEach(function (p) { s += circ(p[0], p[1], 12); }); for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) s += '<line x1="' + pts[i][0].toFixed(1) + '" y1="' + pts[i][1].toFixed(1) + '" x2="' + pts[j][0].toFixed(1) + '" y2="' + pts[j][1].toFixed(1) + '" stroke-width=".7"/>'; return s; },
    merkaba: function () { return poli(ang(3, 60, -Math.PI / 2)) + poli(ang(3, 60, Math.PI / 2)) + poli(ang(3, 30, -Math.PI / 2)) + poli(ang(3, 30, Math.PI / 2)) + circ(0, 0, 60) + circ(0, 0, 30); },
    yantra: function () { var s = circ(0, 0, 66) + circ(0, 0, 60); [54, 40, 26].forEach(function (r, i) { s += poli(ang(3, r, -Math.PI / 2 + (i % 2) * Math.PI)); s += poli(ang(3, r * .78, Math.PI / 2 - (i % 2) * Math.PI)); }); return s + circ(0, 0, 3); },
    toro: function () { var s = ''; for (var i = 0; i < 12; i++) { var t = i * Math.PI / 6; s += circ(30 * Math.cos(t), 30 * Math.sin(t), 30); } return s; },
    estrela: function () { var p = ang(8, 60, -Math.PI / 2); var s = ''; for (var i = 0; i < 8; i++) s += '<line x1="' + p[i][0].toFixed(1) + '" y1="' + p[i][1].toFixed(1) + '" x2="' + p[(i + 3) % 8][0].toFixed(1) + '" y2="' + p[(i + 3) % 8][1].toFixed(1) + '"/>'; return s + circ(0, 0, 60) + poli(ang(4, 42, 0)) + poli(ang(4, 42, Math.PI / 4)) + circ(0, 0, 8); },
    vesica: function () { return circ(-15, 0, 30) + circ(15, 0, 30) + circ(0, 0, 60) + circ(0, -26, 30) + circ(0, 26, 30); }
  };
  SK.GEO_NOMES = Object.keys(GEO);
  SK.geo = function (nome, extra) { var g = GEO[nome] || GEO.flor; return '<svg viewBox="-70 -70 140 140" aria-hidden="true" ' + (extra || '') + '><g fill="none" stroke="currentColor" stroke-width="1.4">' + g() + '</g></svg>'; };
  SK.CHAKRAS = ['#FF2E63', '#FF8A1F', '#FFD43B', '#2EF5A0', '#2FB8FF', '#6C63FF', '#C77DFF'];

  /* ---------- cosmos: estrelas + geometrias neon em 5D ---------- */
  function cosmos() {
    var cv = document.getElementById('cosmos'); if (!cv || !cv.getContext) return;
    var cx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 1.5), W, H, estrelas = [], formas = [], parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tam() {
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      estrelas = []; var n = Math.min(260, Math.floor(innerWidth * innerHeight / 5200));
      for (var i = 0; i < n; i++) estrelas.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.2 + .2) * dpr, f: Math.random() * 6.28, v: .4 + Math.random() });
      formas = []; var tipos = ['flor', 'metatron', 'merkaba', 'yantra', 'toro'];
      for (var j = 0; j < 5; j++) formas.push({ img: imgGeo(tipos[j], SK.CHAKRAS[(j * 2 + 1) % 7]), x: Math.random(), y: (j + .5) / 5, s: (120 + Math.random() * 160) * dpr, a: Math.random() * 6.28, va: (Math.random() - .5) * .0016, z: Math.random() * 6.28 });
    }
    function imgGeo(nome, cor) {
      var svg = SK.geo(nome, 'xmlns="http://www.w3.org/2000/svg" width="280" height="280"').replace('stroke="currentColor"', 'stroke="' + cor + '"');
      var im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return im;
    }
    var t = 0, visivel = true;
    document.addEventListener('visibilitychange', function () { visivel = !document.hidden; if (visivel && !parado) requestAnimationFrame(quadro); });
    function quadro() {
      if (!visivel) return;
      t += 1; cx.clearRect(0, 0, W, H);
      estrelas.forEach(function (s) { var a = .35 + .65 * Math.abs(Math.sin(s.f + t * .01 * s.v)); cx.globalAlpha = a; cx.fillStyle = '#fff6dd'; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.283); cx.fill(); });
      formas.forEach(function (f, i) {
        if (!f.img.complete) return;
        f.a += f.va; var pul = 1 + .06 * Math.sin(t * .006 + f.z), sz = f.s * pul;
        var x = f.x * W + Math.sin(t * .0007 + i) * 40 * dpr, y = f.y * H + Math.cos(t * .0006 + i) * 30 * dpr;
        cx.save(); cx.globalAlpha = .1 + .05 * Math.sin(t * .004 + f.z); cx.translate(x, y); cx.rotate(f.a); cx.shadowColor = SK.CHAKRAS[(i * 2 + 1) % 7]; cx.shadowBlur = 18 * dpr; cx.drawImage(f.img, -sz / 2, -sz / 2, sz, sz); cx.restore();
      });
      cx.globalAlpha = 1;
      if (!parado) requestAnimationFrame(quadro);
    }
    tam(); var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(tam, 200); });
    setTimeout(function () { requestAnimationFrame(quadro); }, 60);
  }

  /* ---------- conexão segura com o banco (sem bibliotecas externas) ---------- */
  var CH = 'sk_sessao';
  function sessao() { try { return JSON.parse(ls.get(CH) || 'null'); } catch (e) { return null; } }
  function guardar(s) { if (s && s.access_token) { s.expires_at = s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600); ls.set(CH, JSON.stringify({ access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at, user: s.user })); } else ls.set(CH, null); }
  async function authReq(caminho, corpo, metodo, token) {
    var r = await fetch(SB + '/auth/v1/' + caminho, { method: metodo || 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (token || KEY) }, body: corpo ? JSON.stringify(corpo) : undefined });
    var j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok) { var e2 = new Error(j.msg || j.error_description || j.message || ('Erro ' + r.status)); e2.status = r.status; throw e2; }
    return j;
  }
  async function token() {
    var s = sessao(); if (!s) return null;
    if (s.expires_at - 60 > Date.now() / 1000) return s.access_token;
    try { var n = await authReq('token?grant_type=refresh_token', { refresh_token: s.refresh_token }); guardar(n); return n.access_token; }
    catch (e) { guardar(null); return null; }
  }
  SK.auth = {
    usuario: function () { var s = sessao(); return s && s.user; },
    entrar: async function (email, senha) { var s = await authReq('token?grant_type=password', { email: email, password: senha }); guardar(s); return s.user; },
    cadastrar: async function (email, senha, nome) { var s = await authReq('signup?redirect_to=' + encodeURIComponent(location.origin + BASE + 'membros/'), { email: email, password: senha, data: { nome: nome } }); if (s.access_token) guardar(s); return s; },
    recuperar: function (email) { return authReq('recover?redirect_to=' + encodeURIComponent(location.origin + BASE + 'membros/'), { email: email }); },
    novaSenha: async function (senha, tk) { return authReq('user', { password: senha }, 'PUT', tk || await token()); },
    usarHash: function () {
      var h = new URLSearchParams(location.hash.slice(1)); var at = h.get('access_token');
      if (!at) return null;
      guardar({ access_token: at, refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') || 3600, user: null });
      history.replaceState(null, '', location.pathname + location.search);
      return h.get('type') || 'login';
    },
    sair: async function () { var t = await token(); guardar(null); if (t) try { await authReq('logout', null, 'POST', t); } catch (e) {} },
    token: token
  };
  SK.db = async function (caminho, op) {
    op = op || {}; var t = await token();
    var h = { apikey: KEY, Authorization: 'Bearer ' + (t || KEY), 'Content-Type': 'application/json' };
    if (op.prefer) h.Prefer = op.prefer;
    var r = await fetch(SB + '/rest/v1/' + caminho, { method: op.metodo || 'GET', headers: h, body: op.corpo !== undefined ? JSON.stringify(op.corpo) : undefined });
    var txt = await r.text(), j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
    if (!r.ok) { var e = new Error((j && (j.message || j.hint)) || ('Erro ' + r.status)); e.status = r.status; throw e; }
    return j;
  };
  SK.rpc = function (nome, args) { return SK.db('rpc/' + nome, { metodo: 'POST', corpo: args || {} }); };
  SK.perfil = async function () {
    var u = SK.auth.usuario(); var t = await token(); if (!t) return null;
    if (!u) { try { u = await authReq('user', null, 'GET', t); var s = sessao(); s.user = u; ls.set(CH, JSON.stringify(s)); } catch (e) { return null; } }
    var p = await SK.db('sk_profiles?select=*&id=eq.' + u.id).catch(function () { return []; });
    return p && p[0] ? Object.assign({ email: u.email }, p[0]) : { id: u.id, email: u.email, role: 'visitante' };
  };
  SK.config = async function (chave) {
    SK._cfg = SK._cfg || {};
    if (!(chave in SK._cfg)) { var r = await SK.db('sk_settings?select=value&key=eq.' + encodeURIComponent(chave)).catch(function () { return []; }); SK._cfg[chave] = r && r[0] ? r[0].value : null; }
    return SK._cfg[chave];
  };

  /* ---------- Google Analytics 4 (ID definido na Central de Comando) ---------- */
  async function analytics() {
    var c = await SK.config('site'); var id = c && c.ga4;
    if (!id || !/^G-[A-Z0-9]{4,15}$/.test(id)) return;
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', id, { anonymize_ip: true });
  }
  SK.evento = function (nome, dados) { if (window.gtag) gtag('event', nome, dados || {}); };

  /* ---------- casca: menu, idioma, rodapé ---------- */
  function casca() {
    var h = SK.$('.hamb'), m = SK.$('.menu');
    if (h && m) h.addEventListener('click', function () { var a = m.classList.toggle('aberto'); h.setAttribute('aria-expanded', a); });
    var aqui = location.pathname.replace(/index\.html$/, '');
    SK.$$('.menu a').forEach(function (a) { if (new URL(a.href).pathname === aqui) a.setAttribute('aria-current', 'page'); });
    var sel = SK.$('.idioma');
    if (sel) { sel.value = lang; sel.addEventListener('change', function () { ls.set('kv-idioma', sel.value); location.reload(); }); }
    var ano = SK.$('#ano'); if (ano) ano.textContent = new Date().getFullYear();
    var u = SK.auth.usuario(), b = SK.$('.entrar span'); if (u && b) { b.dataset.i18n = 'minhaArea'; b.textContent = 'Minha área'; }
    SK.$$('.geo-auto').forEach(function (el) { el.innerHTML = SK.geo(el.dataset.geo); });
    var giro = '<div class="giro3d" aria-hidden="true"><div class="eixo"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>';
    var selo = SK.$('.heroi .selo'); if (selo) selo.insertAdjacentHTML('afterbegin', giro);
    SK.$$('.pagina-topo .cab').forEach(function (c, i) { c.insertAdjacentHTML('afterbegin', '<div class="portal-topo" aria-hidden="true">' + giro + '<span class="nucleo">' + SK.geo(['metatron', 'flor', 'merkaba', 'yantra', 'estrela'][location.pathname.length % 5]) + '</span></div>'); });
    SK.$$('.forca').forEach(function (f, i) { f.style.setProperty('--i', i); });
    if (!/\/(central|checkin)\//.test(location.pathname)) {
      var wa = document.createElement('a'); wa.className = 'wa-flutuante'; wa.target = '_blank'; wa.rel = 'noopener'; wa.setAttribute('aria-label', 'WhatsApp');
      wa.href = 'https://wa.me/5598985802413?text=' + encodeURIComponent(SK.t('wa_msg', 'Olá! Vim pelo site EL SOPHORENKAKOREN e quero saber mais.'));
      wa.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.7c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-1-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.6-.1-.1-.3-.2-.6-.3z"/></svg>';
      document.body.appendChild(wa);
      SK.config('site').then(function (c) { if (c && /^\d{10,15}$/.test(c.whatsapp || '')) wa.href = wa.href.replace('5598985802413', c.whatsapp); });
    }
    if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.addEventListener('pointermove', function (e) {
        var c = e.target.closest && e.target.closest('.cartao'); if (!c || c.closest('.modal') || c.querySelector('form,table')) return;
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
        c.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 7).toFixed(2) + 'deg');
      });
      document.addEventListener('pointerout', function (e) { var c = e.target.closest && e.target.closest('.cartao'); if (c && !c.contains(e.relatedTarget)) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); } });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    casca(); traduzir(); cosmos(); analytics();
    document.dispatchEvent(new Event('sk:pronto'));
  });
})();
