document.addEventListener('sk:pronto', async function () {
  var $ = SK.$, esc = SK.esc, t = SK.t, modo = 'entrar';
  var ROLES = { fundador: 'Fundador', curador: 'Curador / Staff', membro: 'Membro Oficial', club: 'Club', partner: 'Partner', visitante: 'Visitante' };
  var tipoHash = SK.auth.usarHash();
  if (tipoHash === 'recovery') { $('#mb-nova').hidden = false; }
  var f = $('#f-auth'), msg = $('#auth-msg');
  function aviso(el, txt, tipo) { el.hidden = false; el.className = 'aviso ' + (tipo || ''); el.textContent = txt; }
  SK.$$('#mb-abas button').forEach(function (b) {
    b.addEventListener('click', function () {
      modo = b.dataset.m; SK.$$('#mb-abas button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      $('#l-nome').hidden = modo !== 'criar'; f.nome.required = modo === 'criar';
      f.senha.autocomplete = modo === 'criar' ? 'new-password' : 'current-password';
      $('#b-auth').textContent = modo === 'criar' ? t('criarConta', 'Criar conta') : t('entrar', 'Entrar');
    });
  });
  f.addEventListener('submit', async function (e) {
    e.preventDefault(); var b = $('#b-auth'); b.disabled = true;
    try {
      if (modo === 'criar') {
        var r = await SK.auth.cadastrar(f.email.value.trim(), f.senha.value, f.nome.value.trim());
        if (r.access_token) location.reload(); else aviso(msg, t('confirmeEmail', 'Conta criada! Confirme pelo link enviado ao seu e-mail e depois entre.'), 'ok');
      } else { await SK.auth.entrar(f.email.value.trim(), f.senha.value); location.reload(); }
    } catch (err) { aviso(msg, err.status === 400 ? t('loginErro', 'E-mail ou senha incorretos (ou e-mail ainda não confirmado).') : err.message, 'erro'); }
    b.disabled = false;
  });
  $('#b-esqueci').addEventListener('click', async function () {
    if (!f.email.value) { f.email.focus(); return aviso(msg, t('digiteEmail', 'Digite seu e-mail acima.'), 'erro'); }
    try { await SK.auth.recuperar(f.email.value.trim()); aviso(msg, t('linkEnviado', 'Se o e-mail existir, enviamos um link para criar nova senha.'), 'ok'); } catch (err) { aviso(msg, err.message, 'erro'); }
  });
  $('#f-nova').addEventListener('submit', async function (e) {
    e.preventDefault(); try { await SK.auth.novaSenha(e.target.senha.value); aviso($('#nova-msg'), t('senhaOk', 'Senha atualizada!'), 'ok'); setTimeout(function () { location.reload(); }, 900); } catch (err) { aviso($('#nova-msg'), err.message, 'erro'); }
  });

  var p = await SK.perfil();
  if (!p) { $('#mb-login').hidden = false; return; }
  if (tipoHash === 'recovery') return;
  var area = $('#mb-area'); area.hidden = false;
  var staff = p.role === 'fundador' || p.role === 'curador';
  area.innerHTML = '<div class="grade" style="--min:300px">' +
    '<div class="cartao" style="--cor:var(--c3)"><span class="tag">' + esc(t('role_' + p.role, ROLES[p.role] || p.role)) + '</span><h3>' + esc(p.nome || p.email) + '</h3><p>' + esc(p.email) + '</p>' +
    '<form class="f" id="f-perfil"><label class="c"><span>' + t('nome', 'Nome') + '</span><input name="nome" maxlength="120" value="' + esc(p.nome || '') + '"></label><label class="c"><span>WhatsApp</span><input name="whatsapp" maxlength="30" value="' + esc(p.whatsapp || '') + '"></label><button class="btn pq">' + t('salvar', 'Salvar') + '</button></form>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">' + (staff ? '<a class="btn ouro-b" href="/sophorenkakoren/central/">⚜ Central de Comando</a>' : '') + '<button class="btn pq" id="sair">' + t('sair', 'Sair') + '</button></div></div>' +
    '<div class="cartao" style="--cor:var(--c5)"><span class="tag">' + t('ingressos', 'Ingressos & assinaturas') + '</span><div id="mb-tk"><p class="vazio">' + t('carregando', 'Carregando…') + '</p></div></div></div>' +
    '<h2 class="ouro" style="font-family:var(--serif);text-align:center;margin:44px 0 18px">' + t('meusAcessos', 'Meus acessos') + '</h2><div class="grade" id="mb-ac" style="--min:320px"></div>';
  $('#sair').addEventListener('click', async function () { await SK.auth.sair(); location.reload(); });
  $('#f-perfil').addEventListener('submit', async function (e) {
    e.preventDefault(); var b = e.target.querySelector('button');
    try { await SK.db('sk_profiles?id=eq.' + p.id, { metodo: 'PATCH', corpo: { nome: e.target.nome.value.trim(), whatsapp: e.target.whatsapp.value.trim() } }); b.textContent = '✓'; } catch (err) { b.textContent = err.message; }
  });

  var tks = await SK.db('sk_tickets?select=codigo,status,valor,moeda,gateway,created_at,event_id,sk_events(titulo,slug,inicio,tipo),sk_plans(nome)&order=created_at.desc').catch(function () { return []; });
  var ST = { pago: '✓ Pago', usado: '✓ Utilizado', pendente: '⏳ Aguardando pagamento', cancelado: 'Cancelado', reembolsado: 'Reembolsado' };
  $('#mb-tk').innerHTML = tks.length ? tks.map(function (k) {
    var nome = (k.sk_events && k.sk_events.titulo) || (k.sk_plans && k.sk_plans.nome) || '—';
    var qr = (k.status === 'pago' && k.event_id && window.QR) ? '<div class="qr-ingresso">' + QR.svg('https://kaelenvash.com/sophorenkakoren/checkin/?c=' + k.codigo, '#0D0726', '#FFF8E6') + '<small>' + t('qrDica', 'Apresente este QR Code na entrada') + '</small></div>' : '';
    return '<div style="padding:12px 0;border-bottom:1px solid var(--linha2)"><b>' + esc(nome) + '</b><br><small style="color:var(--t2)">' + esc(t('st_' + k.status, ST[k.status])) + ' · ' + SK.moeda(k.valor, k.moeda) + ' · ' + t('codigo', 'Código') + ' <b style="letter-spacing:.15em;color:var(--ouro-1)">' + esc(k.codigo) + '</b></small>' + qr + '</div>';
  }).join('') : '<p class="vazio">' + t('semIngressos', 'Você ainda não tem ingressos.') + ' <a href="/sophorenkakoren/eventos/">' + t('verEventos', 'Ver eventos') + '</a></p>';

  var ids = tks.filter(function (k) { return k.event_id && (k.status === 'pago' || k.status === 'usado'); }).map(function (k) { return k.event_id; });
  if (['membro', 'club', 'partner'].indexOf(p.role) >= 0 || staff) {
    var mev = await SK.db('sk_events?select=id&acesso=eq.membros').catch(function () { return []; });
    mev.forEach(function (e) { ids.push(e.id); });
  }
  ids = ids.filter(function (v, i, a) { return a.indexOf(v) === i; });
  var ac = $('#mb-ac');
  if (!ids.length) { ac.innerHTML = '<p class="vazio">' + t('semAcessos', 'Seus acessos aparecem aqui assim que o pagamento for confirmado.') + '</p>'; return; }
  var [priv, evs] = await Promise.all([
    SK.db('sk_event_private?select=*&event_id=in.(' + ids.join(',') + ')').catch(function () { return []; }),
    SK.db('sk_events?select=id,titulo,inicio,tipo,cidade,local&id=in.(' + ids.join(',') + ')').catch(function () { return []; })
  ]);
  function yt(u) { var m = String(u || '').match(/(?:youtu\.be\/|v=|live\/|shorts\/|embed\/)([\w-]{11})/); return m && m[1]; }
  ac.innerHTML = evs.map(function (e, i) {
    var x = priv.filter(function (q) { return q.event_id === e.id; })[0] || {}, u = SK.urlSegura(x.stream_url), y = yt(u), h = '';
    if (y) h = '<iframe src="https://www.youtube-nocookie.com/embed/' + y + '" style="width:100%;aspect-ratio:16/9;border:0;border-radius:14px;margin:12px 0" allow="encrypted-media; picture-in-picture" allowfullscreen title="Transmissão"></iframe>';
    else if (u) h = '<p style="margin:12px 0"><a class="btn ouro-b" href="' + esc(u) + '" target="_blank" rel="noopener">▶ ' + t('entrarSala', 'Entrar na sala') + ' (' + esc(x.stream_tipo || 'link') + ')</a></p>';
    if (x.sala_id) h += '<p style="color:var(--t2)">ID: <b>' + esc(x.sala_id) + '</b>' + (x.sala_senha ? ' · ' + t('senha', 'Senha') + ': <b>' + esc(x.sala_senha) + '</b>' : '') + '</p>';
    var mats = (x.materiais || []).map(function (m) { var mu = SK.urlSegura(m.url); return mu ? '<li><a href="' + esc(mu) + '" target="_blank" rel="noopener">' + esc(m.titulo || mu) + '</a></li>' : ''; }).join('');
    return '<div class="cartao" style="--cor:' + SK.CHAKRAS[i % 7] + '"><span class="tag">' + esc(e.tipo) + '</span><h3>' + esc(e.titulo) + '</h3><p>🗓 ' + esc(SK.data(e.inicio)) + ' · 📍 ' + esc([e.cidade, e.local].filter(Boolean).join(' — ')) + '</p>' + h +
      (x.instrucoes ? '<p>' + esc(x.instrucoes) + '</p>' : '') + (mats ? '<p style="margin-top:10px;color:var(--ouro-2)">' + t('materiais', 'Materiais') + '</p><ul style="margin-left:1.2em">' + mats + '</ul>' : '') + '</div>';
  }).join('');
});
