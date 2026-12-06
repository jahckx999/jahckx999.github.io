document.addEventListener('sk:pronto', async function () {
  var f = SK.$('#f-wc'), a = f.querySelector('.aviso'), b = f.querySelector('button');
  var c = await SK.db('sk_communities?select=id&slug=eq.luxe-womans-club').catch(function () { return []; });
  var id = c[0] && c[0].id;
  f.addEventListener('submit', async function (e) {
    e.preventDefault(); if (!id) { a.hidden = false; a.className = 'aviso erro'; a.textContent = SK.t('tenteDepois', 'Tente novamente em instantes.'); return; }
    b.disabled = true;
    try {
      await SK.rpc('sk_candidatar', { p_community: id, p_plan: null, p_nome: f.nome.value, p_email: f.email.value, p_whatsapp: f.whats.value, p_empresa: f.empresa.value, p_msg: f.msg.value });
      a.hidden = false; a.className = 'aviso ok'; a.textContent = SK.t('cand_ok', 'Candidatura recebida! Entraremos em contato em breve.'); f.reset(); SK.evento('generate_lead', { form: 'womans_club' });
    } catch (err) { a.hidden = false; a.className = 'aviso erro'; a.textContent = err.message; }
    b.disabled = false;
  });
});
