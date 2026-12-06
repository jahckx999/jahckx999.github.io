document.addEventListener('sk:pronto', function () {
  var box = SK.$('#eventos'), abas = SK.$$('#abas-ev button');
  async function mostrar(f) {
    box.classList.add('carregando');
    try { var ev = await SK.carregarEventos(f); box.innerHTML = ''; ev.forEach(function (e) { box.appendChild(SK.cartaoEvento(e)); });
      if (!ev.length) { box.innerHTML = '<p class="vazio">' + SK.t('semEventos', 'Novos eventos em breve.') + '</p>'; if (!f) SK.mostrarVip(); } }
    catch (e) { box.innerHTML = '<p class="vazio">' + SK.esc(e.message) + '</p>'; }
    box.classList.remove('carregando');
    var slug = new URLSearchParams(location.search).get('e');
    if (slug) { var alvo = (ev || []).filter(function (x) { return x.slug === slug; })[0]; if (alvo) { history.replaceState(null, '', location.pathname); var i = ev.indexOf(alvo); box.children[i].querySelector('button').click(); } }
  }
  abas.forEach(function (b) { b.addEventListener('click', function () { abas.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); mostrar(b.dataset.f); }); });
  var tipo = new URLSearchParams(location.search).get('tipo') || '';
  abas.forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.f === tipo); });
  mostrar(tipo);
});
