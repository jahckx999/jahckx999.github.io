document.addEventListener('sk:pronto', async function () {
  var box = SK.$('#eventos-home');
  try { var ev = await SK.carregarEventos('', 3); box.innerHTML = ''; ev.forEach(function (e) { box.appendChild(SK.cartaoEvento(e)); }); if (!ev.length) { box.innerHTML = '<p class="vazio">' + SK.t('semEventos', 'Novos eventos em breve.') + '</p>'; SK.mostrarVip(); } }
  catch (e) { box.innerHTML = '<p class="vazio">' + SK.t('semEventos', 'Novos eventos em breve.') + '</p>'; SK.mostrarVip(); }
});
