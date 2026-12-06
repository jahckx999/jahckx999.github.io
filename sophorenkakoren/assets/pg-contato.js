document.addEventListener('sk:pronto', async function () {
  var box = SK.$('#redes'), redes = (await SK.config('redes')) || [], site = (await SK.config('site')) || {};
  box.innerHTML = redes.map(function (r) {
    var u = SK.urlSegura(r.url);
    var miolo = '<span class="ic">' + SK.esc(r.rede.slice(0, 2)) + '</span><span><b>' + SK.esc(r.rede) + '</b><small>' + (u ? '@' + SK.esc(site.handle || 'sophorenkakoren') : SK.t('emBreve', 'Em breve')) + '</small></span>';
    return u ? '<a class="cartao rede" style="--cor:' + SK.esc(r.cor || '#E7C25A') + '" href="' + SK.esc(u) + '" target="_blank" rel="noopener me">' + miolo + '</a>'
             : '<div class="cartao rede" style="--cor:' + SK.esc(r.cor || '#E7C25A') + ';opacity:.55">' + miolo + '</div>';
  }).join('');
  var f = SK.$('#f-contato'), via = 'whatsapp';
  SK.$$('button[data-via]', f).forEach(function (b) { b.addEventListener('click', function () { via = b.dataset.via; }); });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var txt = '[' + f.assunto.value + '] ' + f.nome.value.trim() + ':\n' + f.msg.value.trim();
    SK.evento('contact', { method: via });
    if (via === 'email') location.href = 'mailto:' + (site.email || 'contato@kaelenvash.com') + '?subject=' + encodeURIComponent('EL SOPHORENKAKOREN · ' + f.assunto.value) + '&body=' + encodeURIComponent(txt);
    else window.open('https://wa.me/' + (site.whatsapp || '5598985802413') + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  });
});
