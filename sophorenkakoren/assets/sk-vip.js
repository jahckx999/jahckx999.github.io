/* Lista VIP de eventos: aparece quando não há eventos publicados. */
(function () {
  SK.mostrarVip = function () {
    SK.$$('.vip').forEach(function (v) {
      v.hidden = false;
      var f = v.querySelector('.f-vip'); if (f.dataset.ok) return; f.dataset.ok = 1;
      f.addEventListener('submit', async function (e) {
        e.preventDefault(); var a = f.querySelector('.aviso'), b = f.querySelector('button'); b.disabled = true;
        try {
          await SK.rpc('sk_solicitar_proposta', { p_servico: 'Lista VIP de eventos', p_empresa: null, p_nome: f.nome.value, p_email: f.email.value, p_whatsapp: f.whats.value, p_porte: null, p_formato: f.interesse.value, p_msg: 'Quer ser avisado(a) dos próximos eventos: ' + f.interesse.value });
          a.hidden = false; a.className = 'aviso ok'; a.textContent = SK.t('vip_ok', 'Você está na Lista VIP! Vai receber o convite antes de todos.'); f.reset(); SK.evento('generate_lead', { form: 'lista_vip' });
        } catch (err) { a.hidden = false; a.className = 'aviso erro'; a.textContent = err.message; }
        b.disabled = false;
      });
    });
  };
})();
