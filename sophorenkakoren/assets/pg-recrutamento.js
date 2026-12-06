/* Admissões: formulário de seleção + link direto da comunidade (quando ativado na Central) */
document.addEventListener('sk:pronto', async function () {
  var $ = SK.$, t = SK.t, f = $('#f-rec'), perfil = 'empresa';
  var CAMPOS = { empresa: ['empresa', 'porte', 'site'], partner: ['empresa', 'site'], investidor: ['empresa', 'porte'], membro: ['empresa', 'cargo'] };
  function escolher(p) {
    perfil = p;
    SK.$$('#perfis button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.p === p); });
    SK.$$('[data-campo]', f).forEach(function (l) { l.hidden = CAMPOS[p].indexOf(l.dataset.campo) < 0; });
    SK.$$('.req-perfil').forEach(function (r) { r.hidden = r.dataset.p !== p; });
  }
  SK.$$('#perfis button').forEach(function (b) { b.addEventListener('click', function () { escolher(b.dataset.p); }); });
  SK.$$('[data-ir-perfil]').forEach(function (b) { b.addEventListener('click', function () { escolher(b.dataset.irPerfil); $('#inscricao').scrollIntoView({ behavior: 'smooth' }); }); });
  var q = new URLSearchParams(location.search).get('perfil'); escolher(CAMPOS[q] ? q : 'empresa');
  f.addEventListener('submit', async function (e) {
    e.preventDefault(); var a = f.querySelector('.aviso'), b = f.querySelector('button[type=submit]'); b.disabled = true;
    try {
      await SK.rpc('sk_recrutar', { p_perfil: perfil, p_nome: f.nome.value, p_email: f.email.value, p_whatsapp: f.whats.value, p_empresa: f.empresa.value, p_cargo: f.cargo.value, p_local: f.local.value, p_site: f.site.value, p_porte: f.porte.value, p_interesse: f.interesse.value, p_msg: f.msg.value });
      a.hidden = false; a.className = 'aviso ok'; a.textContent = t('rec_ok', 'Inscrição recebida! A curadoria analisa seu perfil e, se aprovado, você recebe o convite pelo WhatsApp.'); f.reset(); SK.evento('generate_lead', { form: 'recrutamento', perfil: perfil });
    } catch (err) { a.hidden = false; a.className = 'aviso erro'; a.textContent = err.message; }
    b.disabled = false;
  });
  var r = await SK.config('recrutamento');
  var link = r && r.link_publico && SK.urlSegura(r.link);
  if (link && /^https:\/\/(chat\.whatsapp\.com|wa\.me|whatsapp\.com)\//.test(link)) { var d = $('#convidado'); d.hidden = false; d.querySelector('a').href = link; }
});
