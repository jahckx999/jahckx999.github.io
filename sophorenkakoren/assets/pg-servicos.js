document.addEventListener('sk:pronto', async function () {
  var coms = await SK.db('sk_communities?select=id,nome&order=ordem').catch(function () { return []; });
  var itens = await SK.db('sk_portfolio?select=*&order=ordem').catch(function () { return []; });
  var TIPOS = [['', 'Todos'], ['servico', 'Serviços'], ['produto', 'Produtos'], ['foto', 'Fotos'], ['video', 'Vídeos'], ['texto', 'Textos'], ['depoimento', 'Depoimentos']];
  var sel = { c: 'b2b', t: '' };
  var ac = SK.$('#abas-com'), at = SK.$('#abas-tipo'), box = SK.$('#portfolio');
  ac.innerHTML = '<button data-c="b2b">✦ ' + SK.t('paraEmpresas', 'Para Empresas') + '</button>' + coms.map(function (c) { return '<button data-c="' + c.id + '">' + SK.esc(c.nome) + '</button>'; }).join('');
  var sel2 = SK.$('#pp-servico');
  if (sel2) itens.filter(function (i) { return !i.community_id; }).forEach(function (i) { var o = document.createElement('option'); o.textContent = i.titulo; sel2.appendChild(o); });
  at.innerHTML = TIPOS.map(function (t) { return '<button data-t="' + t[0] + '">' + SK.t('t_' + (t[0] || 'todos'), t[1]) + '</button>'; }).join('');
  function yt(u) { var m = String(u || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m && m[1]; }
  function render() {
    SK.$$('button', ac).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.c === sel.c); });
    SK.$$('button', at).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === sel.t); });
    var l = itens.filter(function (i) { return (sel.c === 'b2b' ? !i.community_id : i.community_id === sel.c) && (!sel.t || i.tipo === sel.t); });
    box.innerHTML = l.map(function (i, n) {
      var m = SK.urlSegura(i.midia_url), id = i.tipo === 'video' && yt(m), lk = SK.urlSegura(i.link), cor = SK.CHAKRAS[n % 7], h = '';
      if (i.tipo === 'foto' && m) h = '<img src="' + SK.esc(m) + '" alt="' + SK.esc(i.titulo || '') + '" loading="lazy" style="border-radius:14px;margin-bottom:12px;aspect-ratio:4/3;object-fit:cover;width:100%">';
      if (id) h = '<button class="yt" data-id="' + id + '" style="all:unset;cursor:pointer;display:block;position:relative;margin-bottom:12px"><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy" style="border-radius:14px;width:100%;aspect-ratio:16/9;object-fit:cover"><span style="position:absolute;inset:0;display:grid;place-items:center;font-size:2.6rem;color:#fff;text-shadow:0 0 18px #000">▶</span></button>';
      return '<article class="cartao" style="--cor:' + cor + '">' + (h || '<span class="geo">' + SK.geo(SK.GEO_NOMES[n % 8]) + '</span>') + '<span class="tag">' + SK.esc(SK.t('t_' + i.tipo, i.tipo)) + '</span><h3>' + SK.esc(i.titulo || '') + '</h3>' +
        (i.tipo === 'depoimento' ? '<p style="font-family:var(--corpo);font-style:italic;font-size:1.15rem">“' + SK.esc(i.conteudo || '') + '”</p><p style="color:var(--ouro-2)">— ' + SK.esc(i.autor || '') + '</p>' : '<p>' + SK.esc(i.conteudo || '') + '</p>') +
        (i.preco ? '<p class="ouro" style="font-family:var(--serif);margin-top:8px">' + SK.esc(i.preco) + '</p>' : '') +
        (lk ? '<a class="seta" href="' + SK.esc(lk) + '">' + SK.t('saibaMais', 'Saiba mais') + ' →</a>' : '') +
        (!i.community_id && i.tipo === 'servico' ? '<button class="btn ouro-b pq" style="margin-top:14px" data-prop="' + SK.esc(i.titulo) + '">' + SK.t('solicitarProposta', 'Solicitar proposta') + '</button>' : '') + '</article>';
    }).join('') || '<p class="vazio">' + SK.t('pf_vazio', 'Conteúdos desta categoria chegam em breve.') + '</p>';
    SK.$$('.yt', box).forEach(function (b) { b.addEventListener('click', function () { b.outerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + b.dataset.id + '?autoplay=1" style="width:100%;aspect-ratio:16/9;border:0;border-radius:14px;margin-bottom:12px" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Vídeo"></iframe>'; }); });
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-prop]'); if (!b) return;
    var f = SK.$('#f-proposta'); f.servico.value = b.dataset.prop; SK.$('#proposta').scrollIntoView({ behavior: 'smooth' }); setTimeout(function () { f.empresa.focus(); }, 600);
  });
  var fp = SK.$('#f-proposta');
  fp.addEventListener('submit', async function (e) {
    e.preventDefault(); var a = fp.querySelector('.aviso'), b = fp.querySelector('button'); b.disabled = true;
    try {
      await SK.rpc('sk_solicitar_proposta', { p_servico: fp.servico.value, p_empresa: fp.empresa.value, p_nome: fp.nome.value, p_email: fp.email.value, p_whatsapp: fp.whats.value, p_porte: fp.porte.value, p_formato: fp.formato.value, p_msg: fp.msg.value });
      a.hidden = false; a.className = 'aviso ok'; a.textContent = SK.t('prop_ok', 'Pedido recebido! Nossa equipe entra em contato para montar a proposta da sua empresa.'); fp.reset(); SK.evento('generate_lead', { form: 'proposta_b2b' });
    } catch (err) { a.hidden = false; a.className = 'aviso erro'; a.textContent = err.message; }
    b.disabled = false;
  });
  ac.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { sel.c = b.dataset.c; render(); } });
  at.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { sel.t = b.dataset.t; render(); } });
  render();
});
