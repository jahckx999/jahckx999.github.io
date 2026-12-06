document.addEventListener('sk:pronto', async function () {
  var box = SK.$('#partners');
  var ps = await SK.db('sk_partners?select=*&order=destaque.desc,ordem.asc').catch(function () { return []; });
  box.innerHTML = ps.map(function (p, i) {
    var logo = SK.urlSegura(p.logo_url), link = SK.urlSegura(p.link);
    return '<article class="cartao" style="--cor:' + SK.CHAKRAS[i % 7] + '">' + (p.destaque ? '<span class="tag">★ ' + SK.t('destaque', 'Destaque') + '</span>' : '') +
      (logo ? '<img src="' + SK.esc(logo) + '" alt="" loading="lazy" style="width:84px;height:84px;object-fit:cover;border-radius:50%;border:1px solid var(--ouro-2);margin-bottom:12px">' : '<span class="geo">' + SK.geo('estrela') + '</span>') +
      '<h3>' + SK.esc(p.nome) + '</h3>' + (p.titulo ? '<p style="color:var(--vio-2)">' + SK.esc(p.titulo) + '</p>' : '') + '<p>' + SK.esc(p.descricao || '') + '</p>' +
      (link ? '<a class="seta" href="' + SK.esc(link) + '" target="_blank" rel="noopener">' + SK.t('visitar', 'Visitar →') + '</a>' : '') + '</article>';
  }).join('') || '<p class="vazio">' + SK.t('par_vazio', 'Os primeiros Partners serão anunciados em breve.') + '</p>';
});
