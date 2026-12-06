document.addEventListener('sk:pronto', async function () {
  var box = SK.$('#lojas'), lojas = ((await SK.config('lojas')) || []).filter(function (l) { return l.ativo !== false; }).sort(function (a, b) { return (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0); });
  var geos = SK.GEO_NOMES;
  box.innerHTML = lojas.map(function (l, i) {
    var u = SK.urlSegura(l.url);
    return '<' + (u ? 'a href="' + SK.esc(u) + '" target="_blank" rel="noopener"' : 'div') + ' class="cartao" style="--cor:' + SK.CHAKRAS[i % 7] + '"><span class="geo">' + SK.geo(geos[i % geos.length]) + '</span><span class="tag">' + (l.destaque ? '★ ' : '') + SK.t('lojaOficial', 'Loja oficial') + '</span><h3>' + SK.esc(l.loja) + '</h3><p>' + (l.descricao ? SK.esc(l.descricao) : (u ? SK.t('entrarLoja', 'Toque para entrar na loja') : SK.t('emBreve', 'Em breve'))) + '</p>' + (u ? '<span class="seta">' + SK.t('entrarSeta', 'Entrar →') + '</span>' : '') + '</' + (u ? 'a' : 'div') + '>';
  }).join('') || '<p class="vazio">' + SK.t('emBreve', 'Em breve') + '</p>';
});
