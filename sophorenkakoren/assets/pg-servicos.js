document.addEventListener('sk:pronto', async function () {
  var coms = await SK.db('sk_communities?select=id,nome&order=ordem').catch(function () { return []; });
  var itens = await SK.db('sk_portfolio?select=*&order=ordem').catch(function () { return []; });
  var TIPOS = [['', 'Todos'], ['servico', 'Serviços'], ['produto', 'Produtos'], ['foto', 'Fotos'], ['video', 'Vídeos'], ['texto', 'Textos'], ['depoimento', 'Depoimentos']];
  var sel = { c: coms[0] ? coms[0].id : '', t: '' };
  var ac = SK.$('#abas-com'), at = SK.$('#abas-tipo'), box = SK.$('#portfolio');
  ac.innerHTML = coms.map(function (c) { return '<button data-c="' + c.id + '">' + SK.esc(c.nome) + '</button>'; }).join('');
  at.innerHTML = TIPOS.map(function (t) { return '<button data-t="' + t[0] + '">' + SK.t('t_' + (t[0] || 'todos'), t[1]) + '</button>'; }).join('');
  function yt(u) { var m = String(u || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m && m[1]; }
  function render() {
    SK.$$('button', ac).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.c === sel.c); });
    SK.$$('button', at).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === sel.t); });
    var l = itens.filter(function (i) { return (!sel.c || i.community_id === sel.c) && (!sel.t || i.tipo === sel.t); });
    box.innerHTML = l.map(function (i, n) {
      var m = SK.urlSegura(i.midia_url), id = i.tipo === 'video' && yt(m), lk = SK.urlSegura(i.link), cor = SK.CHAKRAS[n % 7], h = '';
      if (i.tipo === 'foto' && m) h = '<img src="' + SK.esc(m) + '" alt="' + SK.esc(i.titulo || '') + '" loading="lazy" style="border-radius:14px;margin-bottom:12px;aspect-ratio:4/3;object-fit:cover;width:100%">';
      if (id) h = '<button class="yt" data-id="' + id + '" style="all:unset;cursor:pointer;display:block;position:relative;margin-bottom:12px"><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy" style="border-radius:14px;width:100%;aspect-ratio:16/9;object-fit:cover"><span style="position:absolute;inset:0;display:grid;place-items:center;font-size:2.6rem;color:#fff;text-shadow:0 0 18px #000">▶</span></button>';
      return '<article class="cartao" style="--cor:' + cor + '">' + (h || '<span class="geo">' + SK.geo(SK.GEO_NOMES[n % 8]) + '</span>') + '<span class="tag">' + SK.esc(SK.t('t_' + i.tipo, i.tipo)) + '</span><h3>' + SK.esc(i.titulo || '') + '</h3>' +
        (i.tipo === 'depoimento' ? '<p style="font-family:var(--corpo);font-style:italic;font-size:1.15rem">“' + SK.esc(i.conteudo || '') + '”</p><p style="color:var(--ouro-2)">— ' + SK.esc(i.autor || '') + '</p>' : '<p>' + SK.esc(i.conteudo || '') + '</p>') +
        (i.preco ? '<p class="ouro" style="font-family:var(--serif);margin-top:8px">' + SK.esc(i.preco) + '</p>' : '') +
        (lk ? '<a class="seta" href="' + SK.esc(lk) + '" target="_blank" rel="noopener">' + SK.t('saibaMais', 'Saiba mais') + ' →</a>' : '') + '</article>';
    }).join('') || '<p class="vazio">' + SK.t('pf_vazio', 'Conteúdos desta categoria chegam em breve.') + '</p>';
    SK.$$('.yt', box).forEach(function (b) { b.addEventListener('click', function () { b.outerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + b.dataset.id + '?autoplay=1" style="width:100%;aspect-ratio:16/9;border:0;border-radius:14px;margin-bottom:12px" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Vídeo"></iframe>'; }); });
  }
  ac.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { sel.c = b.dataset.c; render(); } });
  at.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { sel.t = b.dataset.t; render(); } });
  render();
});
