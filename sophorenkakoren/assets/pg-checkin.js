/* Check-in por QR Code: só Fundador/Curador. A validação acontece no banco (sk_checkin), nunca no navegador. */
document.addEventListener('sk:pronto', async function () {
  var $ = SK.$, esc = SK.esc, st = $('#ck-status');
  var p = await SK.perfil();
  if (!p) { st.innerHTML = 'Entre com a conta da equipe. <a class="btn ouro-b pq" href="/sophorenkakoren/membros/">Entrar</a>'; return; }
  if (p.role !== 'fundador' && p.role !== 'curador') { st.textContent = 'Esta conta não tem permissão para fazer check-in.'; return; }
  st.hidden = true; $('#ck-ui').hidden = false;
  var res = $('#ck-res'), ocupado = false;
  function som(ok) { try { var c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(); o.frequency.value = ok ? 880 : 220; o.connect(c.destination); o.start(); o.stop(c.currentTime + (ok ? .15 : .4)); } catch (e) {} if (navigator.vibrate) navigator.vibrate(ok ? 80 : [200, 80, 200]); }
  async function validar(txt) {
    if (ocupado) return; ocupado = true;
    var cod = String(txt || '').trim(); var m = cod.match(/[?&]c=([A-Za-z0-9]+)/); if (m) cod = m[1];
    cod = cod.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
    if (!cod) { ocupado = false; return; }
    res.innerHTML = '<p class="aviso">Validando ' + esc(cod) + '…</p>';
    try {
      var r = await SK.rpc('sk_checkin', { p_codigo: cod });
      var M = { ok: ['ok', '✓ ACESSO LIBERADO'], ja_usado: ['erro', '⚠ INGRESSO JÁ UTILIZADO'], nao_pago: ['erro', '✕ PAGAMENTO NÃO CONFIRMADO'], invalido: ['erro', '✕ CÓDIGO INVÁLIDO'] }[r.resultado] || ['erro', 'Erro'];
      res.innerHTML = '<div class="aviso ' + M[0] + '" style="font-size:1.1rem;padding:18px"><b style="font-size:1.3rem;letter-spacing:.06em">' + M[1] + '</b>' + (r.nome ? '<br>' + esc(r.nome) : '') + (r.evento ? '<br><small>' + esc(r.evento) + '</small>' : '') + '<br><small style="letter-spacing:.2em">' + esc(r.codigo || cod) + '</small></div>';
      som(r.resultado === 'ok');
    } catch (e) { res.innerHTML = '<p class="aviso erro">' + esc(e.message) + '</p>'; som(false); }
    setTimeout(function () { ocupado = false; }, 2500);
  }
  $('#ck-form').addEventListener('submit', function (e) { e.preventDefault(); validar(e.target.c.value); e.target.reset(); });
  var url = new URLSearchParams(location.search).get('c'); if (url) { history.replaceState(null, '', location.pathname); validar(url); }
  $('#ck-cam').addEventListener('click', async function () {
    if (!('BarcodeDetector' in window)) { res.innerHTML = '<p class="aviso">Este navegador não lê QR pela página. Use a câmera do celular apontando para o QR (ele abre esta tela já validando) ou digite o código.</p>'; return; }
    var v = $('#ck-video'), det = new BarcodeDetector({ formats: ['qr_code'] });
    try { var stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch (e) { res.innerHTML = '<p class="aviso erro">Permita o uso da câmera.</p>'; return; }
    v.srcObject = stream; v.hidden = false; await v.play(); this.hidden = true;
    (async function loop() { try { var c = await det.detect(v); if (c[0]) await validar(c[0].rawValue); } catch (e) {} requestAnimationFrame(loop); })();
  });
});
