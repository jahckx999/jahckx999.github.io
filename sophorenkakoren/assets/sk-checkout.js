/* EL SOPHORENKAKOREN — checkout internacional (ingressos, acessos, assinaturas)
   Cartão e carteiras são processados fora do site por plataformas certificadas (Stripe, PayPal, Mercado Pago…).
   O site nunca vê nem guarda dados de cartão. */
(function () {
  'use strict';
  var SK = window.SK;
  var GW = SK.GATEWAYS = {
    stripe: { n: 'Cartão internacional', s: 'Stripe · Visa, Master, Amex, Apple Pay, Google Pay, 135+ moedas', url: true },
    pix: { n: 'Pix', s: 'Nubank / Nu Empresas · aprovação na hora', url: false },
    mercadopago: { n: 'Mercado Pago', s: 'Cartão em até 12x, Pix e boleto', url: true },
    paypal: { n: 'PayPal', s: 'Conta PayPal ou cartão, 200+ países', url: true },
    hotmart: { n: 'Hotmart', s: 'Cursos, treinamentos e assinaturas', url: true },
    luma: { n: 'Luma', s: 'Ingresso com QR code e calendário', url: true },
    tickettailor: { n: 'Ticket Tailor', s: 'Ingressos com QR code', url: true },
    fever: { n: 'Fever', s: 'Experiências e shows', url: true },
    sympla: { n: 'Sympla', s: 'Ingressos no Brasil', url: true },
    eventbrite: { n: 'Eventbrite', s: 'Ingressos internacionais', url: true },
    acuity: { n: 'Agendar mentoria', s: 'Acuity Scheduling · escolha o horário', url: true },
    applink: { n: 'Link de pagamento', s: '(app)link / Linktree', url: true },
    adyen: { n: 'Adyen', s: 'Pagamento global corporativo', url: true },
    wise: { n: 'Wise', s: 'Transferência internacional (USD, EUR, GBP)', url: false },
    payoneer: { n: 'Payoneer', s: 'Pagamento empresarial internacional', url: false },
    outro: { n: 'Outro checkout', s: 'Plataforma parceira', url: true }
  };
  SK.GW_ORDEM = ['stripe', 'pix', 'mercadopago', 'paypal', 'hotmart', 'luma', 'tickettailor', 'fever', 'sympla', 'eventbrite', 'acuity', 'applink', 'adyen', 'wise', 'payoneer', 'outro'];

  function fechar(m) { m.remove(); document.body.style.overflow = ''; }
  SK.modal = function (html) {
    var m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="caixa"><button class="fechar" aria-label="Fechar">×</button>' + html + '</div>';
    m.addEventListener('click', function (e) { if (e.target === m || e.target.classList.contains('fechar')) fechar(m); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { fechar(m); document.removeEventListener('keydown', k); } });
    document.body.appendChild(m); document.body.style.overflow = 'hidden'; SK.traduzir();
    var b = m.querySelector('.fechar'); b && b.focus();
    return m;
  };

  /* item = { tipo:'evento'|'plano', id, slug, titulo, preco, moeda, checkouts:[{gw,url,rotulo}], descricao, meta } */
  SK.checkout = function (item) {
    var t = SK.t, esc = SK.esc;
    var opcoes = (item.checkouts || []).filter(function (c) { return GW[c.gw] && (!GW[c.gw].url || SK.urlSegura(c.url)); });
    if (!opcoes.some(function (c) { return c.gw === 'pix'; }) && (item.moeda || 'BRL') === 'BRL' && item.preco) opcoes.push({ gw: 'pix' });
    var gratis = !item.preco || Number(item.preco) === 0;
    var botoes = opcoes.map(function (c, i) {
      var g = GW[c.gw];
      return '<button class="pag" type="button" data-i="' + i + '"><b>' + esc(c.rotulo || g.n) + '</b><small>' + esc(g.s) + '</small></button>';
    }).join('');
    var m = SK.modal(
      '<h3>' + esc(item.titulo) + '</h3>' +
      (item.meta ? '<p style="color:var(--t2);margin-top:6px">' + item.meta + '</p>' : '') +
      (item.descricao ? '<p style="margin-top:10px">' + esc(item.descricao) + '</p>' : '') +
      '<p class="ouro" style="font-family:var(--serif);font-size:1.6rem;margin-top:14px">' + (gratis ? t('gratuito', 'Gratuito') : SK.moeda(item.preco, item.moeda)) + '</p>' +
      '<form class="f" id="ck-dados"><label class="c"><span data-i18n="nome">Nome</span><input name="nome" required maxlength="120" autocomplete="name"></label>' +
      '<label class="c"><span>E-mail</span><input name="email" type="email" required autocomplete="email"></label>' +
      '<label class="c"><span>WhatsApp</span><input name="whats" type="tel" maxlength="30" autocomplete="tel" placeholder="+55 …"></label></form>' +
      '<p style="margin-top:16px;font:700 .7rem var(--ui);letter-spacing:.2em;text-transform:uppercase;color:var(--vio-2)" data-i18n="ck_forma">Escolha como pagar</p>' +
      (botoes ? '<div class="pagamentos">' + botoes + '</div>' : '<p class="aviso" style="margin-top:10px" data-i18n="ck_breve">Checkout abrindo em breve. Fale conosco pelo WhatsApp para garantir sua vaga.</p>') +
      '<div id="ck-msg" class="aviso" style="margin-top:12px" hidden></div>' +
      '<div class="selos"><span>🔒 SSL</span><span>PCI-DSS</span><span>Visa</span><span>Mastercard</span><span>Amex</span><span>Elo</span><span>Apple Pay</span><span>Google Pay</span><span>Pix</span><span>PayPal</span></div>' +
      '<p style="margin-top:12px;color:var(--t3);font-size:.82rem" data-i18n="ck_entrega">Após a confirmação, seu ingresso/acesso é entregue por e-mail, WhatsApp e fica disponível na Área de Membros.</p <a href="/sophorenkakoren/termos/" target="_blank" style="color:var(--ouro-2)">' + SK.t('termosLink', 'Termos e Privacidade') + '</a></p>' +
      '<p style="margin-top:10px"><a class="btn pq" target="_blank" rel="noopener" href="https://wa.me/5598985802413?text=' + encodeURIComponent('Olá! Tenho interesse em: ' + item.titulo) + '">WhatsApp</a></p>'
    );
    var f = m.querySelector('#ck-dados'), msg = m.querySelector('#ck-msg');
    var u = SK.auth.usuario(); if (u && u.email) f.email.value = u.email;
    function aviso(txt, tipo) { msg.hidden = false; msg.className = 'aviso ' + (tipo || ''); msg.textContent = txt; }
    m.querySelectorAll('.pag').forEach(function (b) {
      b.addEventListener('click', async function () {
        var c = opcoes[+b.dataset.i], g = GW[c.gw];
        if (!f.reportValidity()) return;
        var dados = { nome: f.nome.value.trim(), email: f.email.value.trim().toLowerCase(), whats: f.whats.value.trim() };
        SK.evento('begin_checkout', { item_name: item.titulo, value: Number(item.preco) || 0, currency: item.moeda || 'BRL', payment_type: c.gw });
        if (g.url) {
          var url = new URL(SK.urlSegura(c.url));
          if (c.gw === 'stripe') { url.searchParams.set('prefilled_email', dados.email); if (item.slug) url.searchParams.set('client_reference_id', String(item.slug).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 200)); }
          window.open(url.href, '_blank', 'noopener');
          aviso(t('ck_aberto', 'Checkout aberto em nova aba. Assim que o pagamento for confirmado, você recebe o acesso.'), 'ok');
          return;
        }
        b.disabled = true; aviso(t('ck_reservando', 'Reservando sua vaga…'));
        try {
          var cod = await SK.rpc('sk_reservar', { p_event: item.tipo === 'evento' ? item.id : null, p_plan: item.tipo === 'plano' ? item.id : null, p_nome: dados.nome, p_email: dados.email, p_whatsapp: dados.whats, p_gateway: c.gw });
          if (c.gw === 'pix') {
            var v = Number(item.preco).toFixed(2).replace('.', ',');
            var link = '/pagar/?v=' + encodeURIComponent(v) + '&d=' + encodeURIComponent(item.titulo.slice(0, 60)) + '&n=' + encodeURIComponent(dados.nome.slice(0, 40)) + '&ref=' + encodeURIComponent(cod);
            aviso(t('ck_pix', 'Vaga reservada! Código ') + cod + '. ' + t('ck_pix2', 'Abrindo o Pix…'), 'ok');
            location.href = link;
          } else {
            var txt = 'Olá! Reservei ' + item.titulo + ' (código ' + cod + ') e quero pagar via ' + g.n + '.';
            aviso(t('ck_res', 'Vaga reservada! Código ') + cod + '. ' + t('ck_res2', 'Enviamos os dados de pagamento pelo WhatsApp.'), 'ok');
            window.open('https://wa.me/5598985802413?text=' + encodeURIComponent(txt), '_blank', 'noopener');
          }
        } catch (e) { aviso(e.message, 'erro'); b.disabled = false; }
      });
    });
  };
})();

/* cartões de evento (usados na Home e em Eventos) */
(function () {
  'use strict';
  var SK = window.SK, esc = SK.esc;
  var COR = { online: 'var(--c5)', local: 'var(--c4)', presencial: 'var(--c3)' };
  var GEO = { mastermind: 'metatron', mentoria: 'flor', networking: 'estrela', show: 'toro', live: 'yantra', curso: 'semente', treinamento: 'merkaba', club: 'vesica' };
  SK.CAMPOS_EVENTO = 'id,slug,titulo,tipo,categoria,descricao,inicio,cidade,local,capa_url,preco,moeda,vagas,acesso,status,checkouts';
  SK.cartaoEvento = function (e) {
    var capa = SK.urlSegura(e.capa_url);
    var el = document.createElement('article'); el.className = 'cartao evento'; el.style.setProperty('--cor', COR[e.tipo] || 'var(--c7)');
    el.innerHTML = '<div class="capa">' + (capa ? '<img src="' + esc(capa) + '" alt="" loading="lazy">' : SK.geo(GEO[e.categoria] || 'flor')) +
      '<span class="tipo">' + esc(SK.t(e.tipo, e.tipo)) + '</span></div>' +
      '<div class="corpo"><span class="tag" style="align-self:flex-start;margin:0">' + esc(e.categoria) + '</span><h3>' + esc(e.titulo) + '</h3>' +
      '<div class="meta"><span>🗓 ' + esc(SK.data(e.inicio)) + '</span><span>📍 ' + esc(e.cidade || '—') + '</span></div>' +
      '<p>' + esc((e.descricao || '').slice(0, 170)) + '</p>' +
      '<div class="preco">' + (e.acesso === 'membros' ? SK.t('inclusoMembros', 'Incluso para membros') : e.acesso === 'gratuito' ? SK.t('gratuito', 'Gratuito') : SK.moeda(e.preco, e.moeda)) + '</div>' +
      '<button class="btn ouro-b" type="button">' + (e.status === 'esgotado' ? SK.t('esgotado', 'Esgotado') : e.status === 'encerrado' ? SK.t('encerrado', 'Encerrado') : SK.t('garantir', 'Garantir acesso')) + '</button></div>';
    var b = el.querySelector('button');
    if (e.status !== 'publicado') b.disabled = true;
    b.addEventListener('click', function () {
      if (e.acesso === 'membros') { location.href = '/sophorenkakoren/membros/'; return; }
      SK.checkout({ tipo: 'evento', id: e.id, slug: e.slug, titulo: e.titulo, preco: e.preco, moeda: e.moeda, checkouts: e.checkouts, descricao: e.descricao,
        meta: esc(SK.data(e.inicio)) + ' · ' + esc([e.cidade, e.local].filter(Boolean).join(' — ')) });
    });
    return el;
  };
  SK.carregarEventos = function (filtro, limite) {
    var q = 'sk_events?select=' + SK.CAMPOS_EVENTO + '&status=in.(publicado,esgotado)&order=inicio.asc.nullslast' + (filtro ? '&tipo=eq.' + filtro : '') + (limite ? '&limit=' + limite : '');
    return SK.db(q);
  };
})();
