document.addEventListener('sk:pronto', async function () {
  var esc = SK.esc, t = SK.t, box = SK.$('#comunidades');
  var [coms, planos, membros] = await Promise.all([
    SK.db('sk_communities?select=*&order=ordem').catch(function () { return []; }),
    SK.db('sk_plans?select=*&order=ordem').catch(function () { return []; }),
    SK.db('sk_members?select=id,community_id,nome,cargo,empresa,foto_url,link,nivel,permissoes&status=eq.ativo&order=nome').catch(function () { return []; })
  ]);
  var PERM = { eventos: 'Eventos', conteudos: 'Conteúdos', lives: 'Lives fechadas', mentoria: 'Mentoria', networking: 'Networking', vitrine: 'Vitrine Partner', curadoria: 'Curadoria', central: 'Central de Comando' };
  if (!coms.length) { box.innerHTML = '<p class="vazio">' + t('emBreve', 'Em breve') + '</p>'; return; }
  box.innerHTML = coms.map(function (c, ci) {
    var ps = planos.filter(function (p) { return p.community_id === c.id; });
    var ms = membros.filter(function (m) { return m.community_id === c.id; });
    return '<section class="secao" id="com-' + esc(c.slug) + '" style="padding-top:20px"><div class="cartao ficha" style="--cor:' + SK.CHAKRAS[(ci * 3 + 6) % 7] + '"><span class="geo" style="width:260px;height:260px">' + SK.geo('metatron') + '</span>' +
      '<span class="tag">' + t('painelCom', 'Painel da comunidade') + '</span><h2 class="ouro" style="font-family:var(--serif);font-size:clamp(1.3rem,4vw,2rem);letter-spacing:.06em">' + esc(c.nome) + '</h2>' +
      (c.descricao ? '<p style="font-family:var(--corpo);font-style:italic;font-size:1.2rem">' + esc(c.descricao) + '</p>' : '') +
      (c.slug === 'luxe-womans-club' ? '<p style="margin-top:12px"><a class="btn pq" href="/sophorenkakoren/womans-club/">❀ ' + t('paginaClube', 'Página do Clube') + '</a></p>' : '') +
      '<dl><div><dt>' + t('objetivo', 'Objetivo') + '</dt><dd>' + esc(c.objetivo || '') + '</dd></div><div><dt>' + t('requisitos', 'Requisitos') + '</dt><dd>' + esc(c.requisitos || '') + '</dd></div>' +
      '<div><dt>' + t('visao', 'Visão') + '</dt><dd>' + esc(c.visao || '') + '</dd></div><div><dt>' + t('quemPode', 'Quem pode participar') + '</dt><dd>' + esc(c.quem_pode || '') + '</dd></div></dl></div>' +
      (ps.length ? '<h3 class="ouro" style="font-family:var(--serif);text-align:center;margin:40px 0 18px;font-size:1.4rem">' + t('planosAcesso', 'Planos de acesso') + '</h3><div class="grade" style="--min:260px">' +
        ps.map(function (p, i) { return '<div class="cartao plano" style="--cor:' + SK.CHAKRAS[(i * 2 + 2) % 7] + '"><span class="tag">' + esc(p.periodo) + '</span><h3>' + esc(p.nome) + '</h3><div class="preco">' + (p.preco == null ? t('porCandidatura', 'Entrada por candidatura') : SK.moeda(p.preco, p.moeda)) + '</div><ul>' + (p.beneficios || []).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul><button class="btn ouro-b" data-plano="' + p.id + '">' + t('assinar', 'Quero entrar') + '</button></div>'; }).join('') + '</div>' : '') +
      '<h3 class="ouro" style="font-family:var(--serif);text-align:center;margin:40px 0 18px;font-size:1.4rem">' + t('membrosOficiais', 'Membros oficiais') + '</h3>' +
      (ms.length ? '<div class="grade" style="--min:280px">' + ms.map(function (m) {
        var f = SK.urlSegura(m.foto_url);
        return '<div class="cartao"><div class="membro">' + (f ? '<img class="av" src="' + esc(f) + '" alt="" loading="lazy">' : '<span class="av">' + esc((m.nome || '?')[0]) + '</span>') +
          '<div><h3 style="font-size:1rem">' + esc(m.nome) + '</h3><p style="margin:2px 0 0">' + esc([m.cargo, m.empresa].filter(Boolean).join(' · ')) + '</p></div></div>' +
          '<p style="margin-top:10px;color:var(--ouro-2);font-size:.82rem;letter-spacing:.12em;text-transform:uppercase">' + esc(m.nivel) + '</p><div class="perms">' + (m.permissoes || []).map(function (p) { return '<span>' + esc(t('perm_' + p, PERM[p] || p)) + '</span>'; }).join('') + '</div></div>';
      }).join('') + '</div>' : '<p class="vazio">' + t('mem_vazio', 'Os membros fundadores serão apresentados em breve.') + '</p>') +
      '<div class="cartao" style="max-width:680px;margin:40px auto 0"><h3>' + t('candidatar', 'Candidatar-se a esta comunidade') + '</h3><p>' + t('candidatar_d', 'A entrada é por curadoria. Conte quem você é e entraremos em contato.') + '</p>' +
      '<form class="f f-cand" data-c="' + c.id + '"><label class="c"><span>' + t('nome', 'Nome') + '</span><input name="nome" required maxlength="120" autocomplete="name"></label><label class="c"><span>E-mail</span><input name="email" type="email" required autocomplete="email"></label>' +
      '<label class="c"><span>WhatsApp</span><input name="whats" type="tel" maxlength="30" autocomplete="tel"></label><label class="c"><span>' + t('empresa', 'Empresa / Projeto') + '</span><input name="empresa" maxlength="160"></label>' +
      '<label class="c"><span>' + t('mensagem', 'Mensagem') + '</span><textarea name="msg" maxlength="3000"></textarea></label><button class="btn ouro-b">' + t('enviar', 'Enviar candidatura') + '</button><div class="aviso" hidden></div></form></div></section>';
  }).join('');
  SK.$$('[data-plano]', box).forEach(function (b) {
    b.addEventListener('click', function () {
      var p = planos.filter(function (x) { return x.id === b.dataset.plano; })[0];
      if (p.preco == null) { var f = SK.$('.f-cand[data-c="' + p.community_id + '"]'); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { f.nome.focus(); }, 500); } return; }
      SK.checkout({ tipo: 'plano', id: p.id, slug: 'plano-' + p.id.slice(0, 8), titulo: p.nome, preco: p.preco, moeda: p.moeda, checkouts: p.checkouts, meta: esc(p.periodo) });
    });
  });
  SK.$$('.f-cand', box).forEach(function (f) {
    f.addEventListener('submit', async function (e) {
      e.preventDefault(); var a = f.querySelector('.aviso'), b = f.querySelector('button'); b.disabled = true;
      try { await SK.rpc('sk_candidatar', { p_community: f.dataset.c, p_plan: null, p_nome: f.nome.value, p_email: f.email.value, p_whatsapp: f.whats.value, p_empresa: f.empresa.value, p_msg: f.msg.value });
        a.hidden = false; a.className = 'aviso ok'; a.textContent = t('cand_ok', 'Candidatura recebida! Entraremos em contato em breve.'); f.reset(); SK.evento('generate_lead', { form: 'candidatura' }); }
      catch (err) { a.hidden = false; a.className = 'aviso erro'; a.textContent = err.message; b.disabled = false; }
    });
  });
});
