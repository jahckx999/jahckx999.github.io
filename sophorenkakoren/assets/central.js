/* CENTRAL DE COMANDO - EL SOPHORENKAKOREN
   Domínio e controle de eventos, ingressos, acessos, assinaturas, comunidades, membros, conectores, analytics, anúncios e redes.
   Segurança: todo dado é protegido no banco por RLS — mesmo que alguém abra esta página, só o Fundador/Curador consegue ler ou gravar. */
(function () {
  'use strict';
  var $ = SK.$, $$ = SK.$$, esc = SK.esc;
  var P = null, DADOS = {}, corpo;
  var SITE = 'https://kaelenvash.com/sophorenkakoren/';
  var REDES10 = ['YouTube', 'TikTok', 'Instagram', 'Facebook', 'WhatsApp', 'LinkedIn', 'Pinterest', 'X', 'Tinder', 'Hinge'];
  var CATS = ['mastermind', 'mentoria', 'networking', 'treinamento', 'curso', 'live', 'show', 'club'];
  var MOEDAS = ['BRL', 'USD', 'EUR', 'GBP'];
  var PERMS = ['eventos', 'conteudos', 'lives', 'mentoria', 'networking', 'vitrine', 'curadoria', 'central'];
  var ENTREGAS = ['email', 'whatsapp', 'area', 'drive', 'pdf', 'video', 'hotmart', 'calendario'];
  var CURADORIA = ['Local / plataforma premium confirmado', 'Lista de convidados com curadoria', 'Experiência sensorial e ambientação', 'Fotografia e vídeo profissional', 'Brindes / kit de boas-vindas', 'Termo de sigilo (NDA) quando necessário', 'Roteiro e anfitrião definidos', 'Follow-up pós-evento agendado'];

  function toast(txt, erro) {
    var t = document.createElement('div'); t.className = 'aviso ' + (erro ? 'erro' : 'ok');
    t.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:80;max-width:92vw;box-shadow:0 20px 50px -10px #000;background:#120838';
    t.textContent = txt; document.body.appendChild(t); setTimeout(function () { t.remove(); }, erro ? 6000 : 2600);
  }
  async function copiar(txt) { try { await navigator.clipboard.writeText(txt); toast('Copiado ✓'); } catch (e) { prompt('Copie:', txt); } }
  function baixar(nome, conteudo, tipo) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo || 'text/csv;charset=utf-8' })); a.download = nome; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }
  function csv(linhas) { return '﻿' + linhas.map(function (l) { return l.map(function (c) { c = c == null ? '' : String(c); return /[",\n;]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n'); }
  function slugify(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); }
  function pil(s) { return '<span class="pilula p-' + esc(String(s).split(' ')[0]) + '">' + esc(s) + '</span>'; }
  function isoLocal(d) { if (!d) return ''; var x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); }
  var db = SK.db;
  var eFundador = function () { return P && P.role === 'fundador'; };

  /* ---------- formulário genérico ---------- */
  function campo(c, v) {
    var id = 'f_' + c.k, cls = c.largo ? ' largo' : '', h = '';
    if (c.tipo === 'textarea') h = '<textarea name="' + c.k + '" id="' + id + '">' + esc(v || '') + '</textarea>';
    else if (c.tipo === 'select') h = '<select name="' + c.k + '" id="' + id + '">' + c.ops.map(function (o) { var val = Array.isArray(o) ? o[0] : o, rot = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(val) + '"' + (String(v) === String(val) ? ' selected' : '') + '>' + esc(rot) + '</option>'; }).join('') + '</select>';
    else if (c.tipo === 'bool') h = '<select name="' + c.k + '" id="' + id + '"><option value="true"' + (v !== false ? ' selected' : '') + '>Sim</option><option value="false"' + (v === false ? ' selected' : '') + '>Não</option></select>';
    else if (c.tipo === 'checks') return '<div class="c largo"><span style="font:600 .74rem var(--ui);color:var(--t2)">' + esc(c.rot) + '</span><div class="checks">' + c.ops.map(function (o) { return '<label><input type="checkbox" name="' + c.k + '" value="' + esc(o) + '"' + ((v || []).indexOf(o) >= 0 ? ' checked' : '') + '> ' + esc(o) + '</label>'; }).join('') + '</div></div>';
    else if (c.tipo === 'tags') h = '<input name="' + c.k + '" id="' + id + '" value="' + esc((v || []).join(' | ')) + '" placeholder="Separe por |">';
    else if (c.tipo === 'datetime') h = '<input type="datetime-local" name="' + c.k + '" id="' + id + '" value="' + esc(isoLocal(v)) + '">';
    else h = '<input name="' + c.k + '" id="' + id + '" type="' + (c.tipo === 'number' ? 'number" step="any' : c.tipo === 'url' ? 'url' : 'text') + '" value="' + esc(v == null ? '' : v) + '"' + (c.req ? ' required' : '') + '>';
    return '<label class="c' + cls + '"><span>' + esc(c.rot) + '</span>' + h + '</label>';
  }
  function lerForm(f, campos) {
    var o = {};
    campos.forEach(function (c) {
      if (c.tipo === 'checks') { o[c.k] = $$('input[name="' + c.k + '"]:checked', f).map(function (i) { return i.value; }); return; }
      var el = f.elements[c.k]; if (!el) return; var v = el.value;
      if (c.tipo === 'number') o[c.k] = v === '' ? null : Number(v);
      else if (c.tipo === 'bool') o[c.k] = v === 'true';
      else if (c.tipo === 'tags') o[c.k] = v.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      else if (c.tipo === 'datetime') o[c.k] = v ? new Date(v).toISOString() : null;
      else o[c.k] = v.trim() === '' && !c.req ? null : v.trim();
    });
    return o;
  }
  function linhasCheckout(lista) {
    var ops = SK.GW_ORDEM.map(function (g) { return '<option value="' + g + '">' + esc(SK.GATEWAYS[g].n) + '</option>'; }).join('');
    function linha(c) { return '<div class="linha"><select data-k="gw">' + ops.replace('value="' + c.gw + '"', 'value="' + c.gw + '" selected') + '</select><input data-k="url" placeholder="Link do checkout (https://…)" value="' + esc(c.url || '') + '"><input data-k="rotulo" placeholder="Rótulo (opcional)" value="' + esc(c.rotulo || '') + '"><button type="button" class="btn pq" data-del>✕</button></div>'; }
    var div = document.createElement('div'); div.className = 'bloco largo';
    div.innerHTML = '<h4>Checkouts disponíveis</h4><p style="color:var(--t3);font-size:.84rem;margin-bottom:10px">Cole o link de pagamento de cada plataforma (Stripe Payment Link, PayPal, Mercado Pago, Hotmart, Luma, Ticket Tailor, Fever…). Pix, Wise e Payoneer funcionam sem link: o site reserva a vaga e gera o pagamento.</p><div class="linhas">' + (lista || []).map(linha).join('') + '</div><button type="button" class="btn pq" data-add>+ Adicionar checkout</button>';
    div.querySelector('[data-add]').addEventListener('click', function () { div.querySelector('.linhas').insertAdjacentHTML('beforeend', linha({ gw: 'stripe' })); });
    div.addEventListener('click', function (e) { if (e.target.dataset.del !== undefined) e.target.closest('.linha').remove(); });
    div.ler = function () { return $$('.linha', div).map(function (l) { var o = {}; $$('[data-k]', l).forEach(function (i) { o[i.dataset.k] = i.value.trim(); }); return o; }).filter(function (o) { return o.gw && (!SK.GATEWAYS[o.gw].url || SK.urlSegura(o.url)); }); };
    return div;
  }

  /* CRUD genérico */
  async function crud(cfg) {
    var raiz = cfg.alvo = cfg.alvo || corpo;
    raiz.innerHTML = '<div class="barra"><button class="btn ouro-b pq" id="novo">+ Novo</button>' + (cfg.barra || '') + '</div><div id="lista" class="rolar"></div><div id="editor"></div>';
    var lista = await db(cfg.tabela + '?select=' + (cfg.select || '*') + '&order=' + (cfg.ordem || 'created_at.desc')).catch(function (e) { toast(e.message, 1); return []; });
    DADOS[cfg.tabela] = lista;
    $('#lista').innerHTML = '<table class="tab"><thead><tr>' + cfg.colunas.map(function (c) { return '<th>' + esc(c[1]) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' +
      lista.map(function (r, i) { return '<tr>' + cfg.colunas.map(function (c) { return '<td>' + (c[2] ? c[2](r) : esc(r[c[0]] == null ? '' : r[c[0]])) + '</td>'; }).join('') + '<td style="white-space:nowrap"><button class="btn pq" data-ed="' + i + '">Editar</button> ' + (cfg.acoes ? cfg.acoes(r, i) : '') + '</td></tr>'; }).join('') + '</tbody></table>' + (lista.length ? '' : '<p class="vazio">Nada cadastrado ainda.</p>');
    function abrir(r) {
      r = r || Object.assign({}, cfg.padrao || {});
      var ed = $('#editor');
      ed.innerHTML = '<div class="cartao" style="margin-top:20px"><h3>' + (r.id ? 'Editar' : 'Novo') + ' · ' + esc(cfg.nome) + '</h3><form class="f form2" id="fe">' + cfg.campos.map(function (c) { return campo(c, r[c.k]); }).join('') + '</form><div id="extra"></div>' +
        '<div class="barra" style="margin-top:16px"><button class="btn ouro-b" id="salvar">Salvar</button>' + (r.id ? '<button class="btn" id="excluir">Excluir</button>' : '') + '<button class="btn" id="cancelar">Cancelar</button></div></div>';
      var extra = cfg.extra ? cfg.extra(r, $('#extra')) : null;
      ed.scrollIntoView({ behavior: 'smooth' });
      $('#cancelar').onclick = function () { ed.innerHTML = ''; };
      $('#salvar').onclick = async function () {
        var f = $('#fe'); if (!f.reportValidity()) return;
        var o = lerForm(f, cfg.campos); if (cfg.antes) cfg.antes(o, r, extra);
        try {
          var res = r.id ? await db(cfg.tabela + '?id=eq.' + r.id, { metodo: 'PATCH', corpo: o, prefer: 'return=representation' })
                         : await db(cfg.tabela, { metodo: 'POST', corpo: o, prefer: 'return=representation' });
          if (cfg.depois) await cfg.depois(res[0], extra);
          toast('Salvo ✓'); crud(cfg);
        } catch (e) { toast(e.message, 1); }
      };
      var ex = $('#excluir'); if (ex) ex.onclick = async function () { if (!confirm('Excluir definitivamente? Esta ação não pode ser desfeita.')) return; try { await db(cfg.tabela + '?id=eq.' + r.id, { metodo: 'DELETE' }); toast('Excluído'); crud(cfg); } catch (e) { toast(e.message, 1); } };
    }
    $('#novo').onclick = function () { abrir(null); };
    $$('[data-ed]').forEach(function (b) { b.onclick = function () { abrir(lista[+b.dataset.ed]); }; });
    if (cfg.pronto) cfg.pronto(lista, abrir);
  }

  async function comunidadesOps() { var c = DADOS.coms || (DADOS.coms = await db('sk_communities?select=id,nome&order=ordem').catch(function () { return []; })); return [['', '—']].concat(c.map(function (x) { return [x.id, x.nome]; })); }

  /* ---------- módulos ---------- */
  var M = {};

  M['Visão Geral'] = async function () {
    var r = await SK.rpc('sk_resumo').catch(function (e) { toast(e.message, 1); return {}; });
    var rec = Object.keys(r.receita || {}).map(function (m) { return SK.moeda(r.receita[m], m); }).join(' · ') || SK.moeda(0, 'BRL');
    var k = [['Eventos publicados', r.eventos, 'var(--c5)'], ['Rascunhos', r.rascunhos, 'var(--c3)'], ['Ingressos pagos', r.ingressos_pagos, 'var(--c4)'], ['Pagamentos pendentes', r.pendentes, 'var(--c2)'], ['Membros ativos', r.membros, 'var(--c7)'], ['Candidaturas novas', r.candidaturas, 'var(--c1)'], ['Receita confirmada', rec, 'var(--ouro-2)']];
    corpo.innerHTML = '<div class="kpis">' + k.map(function (x) { return '<div class="kpi" style="--cor:' + x[2] + '"><small>' + x[0] + '</small><b>' + esc(x[1] == null ? 0 : x[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="cartao"><h3>Ocupação por evento</h3>' + (r.por_evento || []).map(function (e) { var p = e.vagas ? Math.min(100, Math.round(e.vendidos / e.vagas * 100)) : 0; return '<div style="margin-top:12px"><div style="display:flex;justify-content:space-between;gap:10px;font-size:.88rem"><span>' + esc(e.titulo) + '</span><span style="color:var(--ouro-1)">' + e.vendidos + (e.vagas ? ' / ' + e.vagas : '') + '</span></div><div class="barra-v"><i style="width:' + p + '%"></i></div></div>'; }).join('') + '</div>' +
      '<div class="grade" style="--min:220px;margin-top:18px">' + [['Eventos', '+ Criar evento'], ['Ingressos & Acessos', 'Confirmar e entregar'], ['Google Ads', 'Anunciar eventos'], ['Redes Sociais', 'Divulgar nas 10 redes'], ['Analytics', 'Ver métricas'], ['Conectores & Automações', 'Conectar plataformas']].map(function (a) { return '<button class="cartao" data-ir="' + a[0] + '" style="cursor:pointer;text-align:left"><span class="tag">' + a[0] + '</span><h3>' + a[1] + '</h3></button>'; }).join('') + '</div>';
    $$('[data-ir]').forEach(function (b) { b.onclick = function () { ir(b.dataset.ir); }; });
  };

  M['Eventos'] = async function () {
    var ops = await comunidadesOps();
    await crud({
      tabela: 'sk_events', nome: 'Evento', ordem: 'inicio.asc.nullslast', padrao: { tipo: 'online', categoria: 'mastermind', moeda: 'BRL', status: 'rascunho', acesso: 'pago', entrega: ['email', 'whatsapp', 'area'] },
      colunas: [['titulo', 'Evento'], ['tipo', 'Formato'], ['inicio', 'Data', function (r) { return esc(SK.data(r.inicio)); }], ['preco', 'Preço', function (r) { return SK.moeda(r.preco, r.moeda); }], ['status', 'Status', function (r) { return pil(r.status); }], ['checkouts', 'Checkouts', function (r) { return (r.checkouts || []).length; }]],
      acoes: function (r) { return '<button class="btn pq" data-link="' + esc(r.slug) + '">Link</button> <button class="btn pq" data-dup="' + r.id + '">Duplicar</button>'; },
      campos: [
        { k: 'titulo', rot: 'Título', req: true, largo: true }, { k: 'slug', rot: 'Endereço (slug)' },
        { k: 'tipo', rot: 'Formato', tipo: 'select', ops: [['online', 'Online'], ['local', 'Local'], ['presencial', 'Presencial']] },
        { k: 'categoria', rot: 'Categoria', tipo: 'select', ops: CATS }, { k: 'community_id', rot: 'Comunidade', tipo: 'select', ops: ops },
        { k: 'status', rot: 'Status', tipo: 'select', ops: ['rascunho', 'publicado', 'esgotado', 'encerrado'] },
        { k: 'acesso', rot: 'Acesso', tipo: 'select', ops: [['pago', 'Pago (qualquer pessoa)'], ['membros', 'Incluso para membros'], ['gratuito', 'Gratuito']] },
        { k: 'inicio', rot: 'Início', tipo: 'datetime' }, { k: 'fim', rot: 'Fim', tipo: 'datetime' },
        { k: 'cidade', rot: 'Cidade / Online' }, { k: 'local', rot: 'Local / Plataforma' },
        { k: 'preco', rot: 'Preço', tipo: 'number' }, { k: 'moeda', rot: 'Moeda', tipo: 'select', ops: MOEDAS }, { k: 'vagas', rot: 'Vagas', tipo: 'number' },
        { k: 'capa_url', rot: 'Imagem de capa (URL)', tipo: 'url', largo: true }, { k: 'descricao', rot: 'Descrição', tipo: 'textarea', largo: true },
        { k: 'entrega', rot: 'Entrega após o pagamento', tipo: 'checks', ops: ENTREGAS }
      ],
      extra: function (r, box) {
        var ck = linhasCheckout(r.checkouts); box.appendChild(ck);
        var pv = document.createElement('div'); pv.className = 'bloco';
        pv.innerHTML = '<h4>Acesso privado (só quem pagou vê)</h4><div class="form2"><label class="c"><span>Plataforma</span><select name="stream_tipo"><option value="">—</option><option>youtube</option><option>zoom</option><option>meet</option><option>vimeo</option><option>hotmart</option><option>outro</option></select></label><label class="c largo"><span>Link da transmissão / sala</span><input name="stream_url" type="url" placeholder="https://"></label><label class="c"><span>ID da sala</span><input name="sala_id"></label><label class="c"><span>Senha da sala</span><input name="sala_senha"></label><label class="c largo"><span>Materiais (um por linha: Título | https://link)</span><textarea name="materiais" placeholder="Apostila PDF | https://drive.google.com/…"></textarea></label><label class="c largo"><span>Instruções ao participante</span><textarea name="instrucoes"></textarea></label></div>';
        box.appendChild(pv);
        if (r.id) db('sk_event_private?select=*&event_id=eq.' + r.id).then(function (x) { x = x[0] || {}; ['stream_tipo', 'stream_url', 'sala_id', 'sala_senha', 'instrucoes'].forEach(function (k) { if (x[k]) pv.querySelector('[name=' + k + ']').value = x[k]; }); pv.querySelector('[name=materiais]').value = (x.materiais || []).map(function (m) { return (m.titulo || '') + ' | ' + m.url; }).join('\n'); });
        var cu = document.createElement('div'); cu.className = 'bloco';
        var cur = r.curadoria || {};
        cu.innerHTML = '<h4>Curadoria Premium (Luxo)</h4><div class="checks">' + CURADORIA.map(function (c, i) { return '<label><input type="checkbox" data-cu="' + i + '"' + (cur['c' + i] ? ' checked' : '') + '> ' + esc(c) + '</label>'; }).join('') + '</div><label class="c" style="margin-top:10px"><span>Notas de curadoria</span><textarea data-nota>' + esc(cur.nota || '') + '</textarea></label>';
        box.appendChild(cu);
        return { ck: ck, pv: pv, cu: cu };
      },
      antes: function (o, r, x) {
        o.slug = slugify(o.slug || o.titulo) || 'evento-' + Date.now(); o.checkouts = x.ck.ler();
        var c = {}; $$('[data-cu]', x.cu).forEach(function (i) { if (i.checked) c['c' + i.dataset.cu] = true; }); c.nota = $('[data-nota]', x.cu).value; o.curadoria = c;
      },
      depois: async function (ev, x) {
        var g = function (k) { var v = x.pv.querySelector('[name=' + k + ']').value.trim(); return v || null; };
        var mats = (x.pv.querySelector('[name=materiais]').value || '').split('\n').map(function (l) { var p = l.split('|'); var u = (p[1] || p[0] || '').trim(); return SK.urlSegura(u) ? { titulo: p[1] ? p[0].trim() : '', url: u } : null; }).filter(Boolean);
        await db('sk_event_private?on_conflict=event_id', { metodo: 'POST', prefer: 'resolution=merge-duplicates', corpo: { event_id: ev.id, stream_tipo: g('stream_tipo'), stream_url: g('stream_url'), sala_id: g('sala_id'), sala_senha: g('sala_senha'), instrucoes: g('instrucoes'), materiais: mats } });
      },
      pronto: function (lista) {
        $$('[data-link]').forEach(function (b) { b.onclick = function () { copiar(SITE + 'eventos/?e=' + b.dataset.link); }; });
        $$('[data-dup]').forEach(function (b) { b.onclick = async function () { var e = lista.filter(function (x) { return x.id === b.dataset.dup; })[0]; var n = Object.assign({}, e); delete n.id; delete n.created_at; n.titulo += ' (cópia)'; n.slug = e.slug + '-' + Date.now().toString(36); n.status = 'rascunho'; try { await db('sk_events', { metodo: 'POST', corpo: n }); toast('Duplicado como rascunho'); M['Eventos'](); } catch (err) { toast(err.message, 1); } }; });
      }
    });
  };

  M['Ingressos & Acessos'] = async function () {
    var evs = await db('sk_events?select=id,titulo,slug&order=inicio.asc.nullslast').catch(function () { return []; });
    corpo.innerHTML = '<div class="barra"><label class="c"><span>Evento</span><select id="fe-ev"><option value="">Todos</option>' + evs.map(function (e) { return '<option value="' + e.id + '">' + esc(e.titulo) + '</option>'; }).join('') + '</select></label><label class="c"><span>Status</span><select id="fe-st"><option value="">Todos</option><option>pendente</option><option>pago</option><option>usado</option><option>cancelado</option><option>reembolsado</option></select></label><label class="c"><span>Buscar (nome, e-mail, código)</span><input id="fe-q"></label>' +
      '<button class="btn ouro-b pq" id="emitir">+ Emitir ingresso / cortesia</button><button class="btn pq" id="exp">Exportar CSV</button><a class="btn pq" href="/sophorenkakoren/checkin/">&#128247; Check-in QR</a></div><div id="tk" class="rolar"></div><div id="tk-ed"></div>';
    var lista = [];
    async function carregar() {
      var q = 'sk_tickets?select=*,sk_events(titulo,slug),sk_plans(nome)&order=created_at.desc&limit=1000';
      if ($('#fe-ev').value) q += '&event_id=eq.' + $('#fe-ev').value; if ($('#fe-st').value) q += '&status=eq.' + $('#fe-st').value;
      lista = await db(q).catch(function (e) { toast(e.message, 1); return []; });
      var b = $('#fe-q').value.toLowerCase(); if (b) lista = lista.filter(function (k) { return [k.nome, k.email, k.codigo].join(' ').toLowerCase().indexOf(b) >= 0; });
      $('#tk').innerHTML = '<table class="tab"><thead><tr><th>Código</th><th>Cliente</th><th>Item</th><th>Valor</th><th>Via</th><th>Status</th><th>Entregue</th><th>Ações</th></tr></thead><tbody>' + lista.map(function (k, i) {
        var item = (k.sk_events && k.sk_events.titulo) || (k.sk_plans && k.sk_plans.nome) || '—';
        return '<tr><td><b style="letter-spacing:.1em">' + esc(k.codigo) + '</b><br><small style="color:var(--t3)">' + new Date(k.created_at).toLocaleString('pt-BR') + '</small></td><td>' + esc(k.nome || '') + '<br><small>' + esc(k.email || '') + '<br>' + esc(k.whatsapp || '') + '</small></td><td>' + esc(item) + '</td><td>' + SK.moeda(k.valor, k.moeda) + '</td><td>' + esc(k.gateway || '') + '</td><td>' + pil(k.status) + '</td><td>' + esc((k.entregue_via || []).join(', ')) + '</td>' +
          '<td style="white-space:nowrap">' + (k.status === 'pendente' ? '<button class="btn ouro-b pq" data-pago="' + i + '">Confirmar pago</button> ' : '') + '<button class="btn pq" data-wa="' + i + '">WhatsApp</button> <button class="btn pq" data-em="' + i + '">E-mail</button> <select data-st="' + i + '" style="padding:6px;border-radius:8px;background:#0b0420;border:1px solid var(--linha2)"><option value="">Mudar…</option><option>pago</option><option>usado</option><option>cancelado</option><option>reembolsado</option></select></td></tr>';
      }).join('') + '</tbody></table>' + (lista.length ? '' : '<p class="vazio">Nenhum ingresso encontrado.</p>');
      $$('[data-pago]').forEach(function (b) { b.onclick = function () { mudar(lista[+b.dataset.pago], 'pago', true); }; });
      $$('[data-st]').forEach(function (s) { s.onchange = function () { if (s.value) mudar(lista[+s.dataset.st], s.value); }; });
      $$('[data-wa]').forEach(function (b) { b.onclick = function () { entregar(lista[+b.dataset.wa], 'whatsapp'); }; });
      $$('[data-em]').forEach(function (b) { b.onclick = function () { entregar(lista[+b.dataset.em], 'email'); }; });
    }
    function mensagem(k) {
      var item = (k.sk_events && k.sk_events.titulo) || (k.sk_plans && k.sk_plans.nome) || 'EL SOPHORENKAKOREN';
      return 'Olá, ' + (k.nome || '') + '! ✦\n\nSeu acesso a "' + item + '" está confirmado.\nCódigo do ingresso: ' + k.codigo + '\n\nEntre na sua Área de Membros com este e-mail (' + k.email + ') para ver o link da sala, materiais e instruções:\n' + SITE + 'membros/\n\nSeja bem-vindo(a) ao EL SOPHORENKAKOREN.';
    }
    async function entregar(k, via) {
      var m = mensagem(k);
      if (via === 'whatsapp') { var n = String(k.whatsapp || '').replace(/\D/g, ''); window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(m), '_blank', 'noopener'); }
      else location.href = 'mailto:' + encodeURIComponent(k.email || '') + '?subject=' + encodeURIComponent('Seu acesso · EL SOPHORENKAKOREN · ' + k.codigo) + '&body=' + encodeURIComponent(m);
      var ev = (k.entregue_via || []).concat(via).filter(function (v, i, a) { return a.indexOf(v) === i; });
      await db('sk_tickets?id=eq.' + k.id, { metodo: 'PATCH', corpo: { entregue_via: ev } }).catch(function () {});
    }
    async function mudar(k, st, entregarDepois) {
      try { await db('sk_tickets?id=eq.' + k.id, { metodo: 'PATCH', corpo: { status: st } }); toast('Status: ' + st); k.status = st; if (entregarDepois && confirm('Pagamento confirmado. Enviar o acesso agora pelo WhatsApp?')) entregar(k, 'whatsapp'); carregar(); } catch (e) { toast(e.message, 1); }
    }
    ['#fe-ev', '#fe-st'].forEach(function (s) { $(s).onchange = carregar; }); $('#fe-q').oninput = function () { clearTimeout(this._t); this._t = setTimeout(carregar, 300); };
    $('#exp').onclick = function () { baixar('ingressos-el-sophorenkakoren.csv', csv([['codigo', 'nome', 'email', 'whatsapp', 'item', 'valor', 'moeda', 'gateway', 'status', 'entregue', 'data']].concat(lista.map(function (k) { return [k.codigo, k.nome, k.email, k.whatsapp, (k.sk_events && k.sk_events.titulo) || (k.sk_plans && k.sk_plans.nome), k.valor, k.moeda, k.gateway, k.status, (k.entregue_via || []).join('|'), k.created_at]; })))); };
    $('#emitir').onclick = function () {
      $('#tk-ed').innerHTML = '<div class="cartao" style="margin-top:18px"><h3>Emitir ingresso / acesso manual</h3><form class="f form2" id="fm"><label class="c"><span>Evento</span><select name="event_id">' + evs.map(function (e) { return '<option value="' + e.id + '">' + esc(e.titulo) + '</option>'; }).join('') + '</select></label><label class="c"><span>Nome</span><input name="nome" required></label><label class="c"><span>E-mail</span><input name="email" type="email" required></label><label class="c"><span>WhatsApp</span><input name="whatsapp"></label><label class="c"><span>Valor (0 = cortesia)</span><input name="valor" type="number" step="any" value="0"></label><label class="c"><span>Moeda</span><select name="moeda">' + MOEDAS.map(function (m) { return '<option>' + m + '</option>'; }).join('') + '</select></label><label class="c"><span>Forma</span><select name="gateway"><option>cortesia</option><option>pix</option><option>stripe</option><option>paypal</option><option>mercadopago</option><option>wise</option><option>payoneer</option><option>dinheiro</option><option>outro</option></select></label></form><button class="btn ouro-b" id="fm-ok" style="margin-top:12px">Emitir como pago</button></div>';
      $('#fm-ok').onclick = async function () { var f = $('#fm'); if (!f.reportValidity()) return; var o = { event_id: f.event_id.value, nome: f.nome.value.trim(), email: f.email.value.trim().toLowerCase(), whatsapp: f.whatsapp.value.trim(), valor: Number(f.valor.value) || 0, moeda: f.moeda.value, gateway: f.gateway.value, status: 'pago' };
        try { var r = await db('sk_tickets', { metodo: 'POST', corpo: o, prefer: 'return=representation' }); toast('Ingresso ' + r[0].codigo + ' emitido'); $('#tk-ed').innerHTML = ''; carregar(); } catch (e) { toast(e.message, 1); } };
    };
    carregar();
  };

  M['Propostas B2B'] = async function () {
    var l = await db('sk_leads?select=*&order=created_at.desc').catch(function (e) { toast(e.message, 1); return []; });
    var ST = ['novo', 'em conversa', 'proposta enviada', 'fechado', 'perdido'];
    corpo.innerHTML = '<div class="kpis">' + ST.map(function (s, i) { return '<div class="kpi" style="--cor:' + SK.CHAKRAS[i] + '"><small>' + s + '</small><b>' + l.filter(function (x) { return x.status === s; }).length + '</b></div>'; }).join('') + '</div>' +
      '<div class="barra"><button class="btn pq" id="exp-l">Exportar CSV</button></div><div class="rolar"><table class="tab"><thead><tr><th>Empresa</th><th>Contato</th><th>Serviço</th><th>Equipe · formato</th><th>Objetivo</th><th>Status</th><th></th></tr></thead><tbody>' +
      l.map(function (x) { var n = String(x.whatsapp || '').replace(/\D/g, ''); return '<tr><td><b>' + esc(x.empresa || '—') + '</b><br><small>' + new Date(x.created_at).toLocaleString('pt-BR') + '</small></td><td>' + esc(x.nome) + '<br><small>' + esc(x.email) + '<br>' + esc(x.whatsapp || '') + '</small></td><td>' + esc(x.servico) + '</td><td>' + esc([x.porte, x.formato].filter(Boolean).join(' · ')) + '</td><td style="max-width:320px">' + esc(x.mensagem || '') + '</td><td><select data-ld="' + x.id + '" style="padding:6px;border-radius:8px;background:#0b0420;border:1px solid var(--linha2)">' + ST.map(function (s) { return '<option' + (s === x.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td><td style="white-space:nowrap">' + (n ? '<a class="btn pq" target="_blank" rel="noopener" href="https://wa.me/' + n + '?text=' + encodeURIComponent('Olá, ' + x.nome + '! Aqui é da EL SOPHORENKAKOREN. Recebemos seu pedido de proposta de ' + x.servico + (x.empresa ? ' para a ' + x.empresa : '') + '. Podemos conversar?') + '">WhatsApp</a> ' : '') + '<a class="btn pq" href="mailto:' + encodeURIComponent(x.email) + '?subject=' + encodeURIComponent('Proposta · ' + x.servico + ' · EL SOPHORENKAKOREN') + '">E-mail</a></td></tr>'; }).join('') + '</tbody></table></div>' + (l.length ? '' : '<p class="vazio">Nenhum pedido de proposta ainda.</p>');
    $$('[data-ld]').forEach(function (s) { s.onchange = async function () { try { await db('sk_leads?id=eq.' + s.dataset.ld, { metodo: 'PATCH', corpo: { status: s.value } }); toast('Atualizado'); } catch (e) { toast(e.message, 1); } }; });
    $('#exp-l').onclick = function () { baixar('propostas-b2b.csv', csv([['data', 'empresa', 'nome', 'email', 'whatsapp', 'servico', 'porte', 'formato', 'objetivo', 'status']].concat(l.map(function (x) { return [x.created_at, x.empresa, x.nome, x.email, x.whatsapp, x.servico, x.porte, x.formato, x.mensagem, x.status]; })))); };
  };

  M['Recrutamento'] = async function () {
    var [l, cfg] = await Promise.all([
      db('sk_recrutamento?select=*&order=created_at.desc').catch(function (e) { toast(e.message, 1); return []; }),
      db('sk_settings?select=value&key=eq.recrutamento').catch(function () { return []; })
    ]);
    cfg = (cfg[0] && cfg[0].value) || { link: '', link_publico: false };
    var PERF = { empresa: 'Empresa', partner: 'Partner', investidor: 'Investidor', membro: 'Membro' }, ST = ['nova', 'em análise', 'aprovada', 'convidada', 'recusada'];
    l.sort(function (x, y) { return (y.pontuacao || 0) - (x.pontuacao || 0) || (y.created_at > x.created_at ? 1 : -1); });
    var COR_CL = { A: '#2EF5A0', B: '#FFD43B', C: '#FF8A1F' };
    corpo.innerHTML = '<div class="kpis">' + Object.keys(PERF).map(function (p, i) { return '<div class="kpi" style="--cor:' + SK.CHAKRAS[i * 2] + '"><small>' + PERF[p] + 's</small><b>' + l.filter(function (x) { return x.perfil === p; }).length + '</b></div>'; }).join('') + '<div class="kpi" style="--cor:var(--ouro-2)"><small>Novas</small><b>' + l.filter(function (x) { return x.status === 'nova'; }).length + '</b></div><div class="kpi" style="--cor:#2EF5A0"><small>Classe A (prioridade)</small><b>' + l.filter(function (x) { return x.classe === 'A'; }).length + '</b></div></div>' +
      '<div class="cartao" style="margin-bottom:18px;--cor:var(--c4)"><h3>Avisos automáticos e pontuação</h3><p>Cada inscrição recebe uma <b>pontuação de 0 a 100</b> (perfil, porte, dados completos, interesse e motivação) e uma classe: <b style="color:#2EF5A0">A</b> ≥ 70 prioridade · <b style="color:#FFD43B">B</b> 45–69 · <b style="color:#FF8A1F">C</b> &lt; 45. A lista já vem ordenada pela pontuação.</p><p style="margin-top:8px">O aviso de nova inscrição chega por <b>e-mail</b> (chave RESEND_API_KEY) e/ou <b>WhatsApp</b> (CALLMEBOT_PHONE + CALLMEBOT_APIKEY), assim que essas chaves forem guardadas no Supabase.</p></div>' +
      '<div class="cartao" style="margin-bottom:18px"><h3>Comunidade de seleção no WhatsApp Business</h3><form class="f form2" id="fr-cfg"><label class="c largo"><span>Link de convite da comunidade</span><input name="link" type="url" placeholder="https://chat.whatsapp.com/…" value="' + esc(cfg.link || '') + '"></label><label class="c"><span>Mostrar botão "Já recebi convite" no site?</span><select name="pub"><option value="false"' + (cfg.link_publico ? '' : ' selected') + '>Não (só envio aos aprovados)</option><option value="true"' + (cfg.link_publico ? ' selected' : '') + '>Sim</option></select></label></form><div class="barra" style="margin-top:10px"><button class="btn ouro-b pq" id="fr-ok">Salvar</button><a class="btn pq" href="/sophorenkakoren/recrutamento/" target="_blank">Ver página de Admissões</a></div></div>' +
      '<div class="barra"><label class="c"><span>Perfil</span><select id="fr-p"><option value="">Todos</option>' + Object.keys(PERF).map(function (p) { return '<option value="' + p + '">' + PERF[p] + '</option>'; }).join('') + '</select></label><button class="btn pq" id="fr-exp">Exportar CSV</button></div><div id="fr-lista" class="rolar"></div>';
    function lista() {
      var f = $('#fr-p').value, v = l.filter(function (x) { return !f || x.perfil === f; });
      $('#fr-lista').innerHTML = '<table class="tab"><thead><tr><th>Nota</th><th>Pessoa</th><th>Perfil</th><th>Empresa · cargo</th><th>Interesse / motivo</th><th>Status</th><th></th></tr></thead><tbody>' + v.map(function (x) {
        return '<tr><td title="' + esc((x.motivos || []).join(' · ')) + '"><b style="font-family:var(--serif);font-size:1.4rem;color:' + (COR_CL[x.classe] || 'var(--t2)') + '">' + (x.pontuacao == null ? '—' : x.pontuacao) + '</b><br><span class="pilula" style="color:' + (COR_CL[x.classe] || 'var(--t2)') + '">Classe ' + esc(x.classe || '—') + '</span>' + ((x.motivos || []).length ? '<details style="margin-top:6px;font-size:.72rem;color:var(--t3)"><summary style="cursor:pointer">por quê</summary>' + x.motivos.map(esc).join('<br>') + '</details>' : '') + '</td><td><b>' + esc(x.nome) + '</b><br><small>' + esc(x.email) + '<br>' + esc(x.whatsapp || '') + '<br>' + esc(x.local || '') + '</small></td><td>' + esc(PERF[x.perfil]) + '</td><td>' + esc([x.empresa, x.cargo, x.porte].filter(Boolean).join(' · ')) + (SK.urlSegura(x.site) ? '<br><a href="' + esc(SK.urlSegura(x.site)) + '" target="_blank" rel="noopener">site</a>' : (x.site ? '<br><small>' + esc(x.site) + '</small>' : '')) + '</td><td style="max-width:320px">' + esc(x.interesse || '') + '<br><small>' + esc(x.mensagem || '') + '</small></td>' +
          '<td><select data-rs="' + x.id + '" style="padding:6px;border-radius:8px;background:#0b0420;border:1px solid var(--linha2)">' + ST.map(function (s) { return '<option' + (s === x.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td>' +
          '<td style="white-space:nowrap"><button class="btn ouro-b pq" data-conv="' + x.id + '">Aprovar e convidar</button> <button class="btn pq" data-conv-wa="' + x.id + '">WhatsApp</button></td></tr>';
      }).join('') + '</tbody></table>' + (v.length ? '' : '<p class="vazio">Nenhuma inscrição ainda.</p>');
      $$('[data-rs]').forEach(function (s) { s.onchange = function () { mudar(s.dataset.rs, s.value); }; });
      $$('[data-conv]').forEach(function (b) { b.onclick = function () { convidar(b.dataset.conv, true); }; });
      $$('[data-conv-wa]').forEach(function (b) { b.onclick = function () { convidar(b.dataset.convWa, false); }; });
    }
    async function mudar(id, st) { try { await db('sk_recrutamento?id=eq.' + id, { metodo: 'PATCH', corpo: { status: st } }); l.forEach(function (x) { if (x.id === id) x.status = st; }); toast('Status: ' + st); } catch (e) { toast(e.message, 1); } }
    function convidar(id, aprovar) {
      var x = l.filter(function (y) { return y.id === id; })[0], n = String(x.whatsapp || '').replace(/\D/g, '');
      if (!n) return toast('Esta inscrição não tem WhatsApp', 1);
      if (aprovar && !SK.urlSegura(cfg.link)) return toast('Cole primeiro o link da comunidade acima e salve', 1);
      var msg = aprovar ? 'Olá, ' + x.nome + '! ✦ Sua inscrição no EL SOPHORENKAKOREN foi aprovada pela curadoria. Seja bem-vindo(a)! Entre na nossa comunidade oficial: ' + cfg.link
                        : 'Olá, ' + x.nome + '! Aqui é da EL SOPHORENKAKOREN. Recebemos sua inscrição como ' + PERF[x.perfil] + '. Podemos conversar rapidamente?';
      window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      mudar(id, aprovar ? 'convidada' : 'em análise'); lista();
    }
    $('#fr-p').onchange = lista; lista();
    $('#fr-ok').onclick = async function () {
      var f = $('#fr-cfg'); if (!f.reportValidity()) return;
      var link = f.link.value.trim();
      if (link && !/^https:\/\/(chat\.whatsapp\.com|wa\.me|whatsapp\.com)\//.test(link)) return toast('Use um link do WhatsApp (chat.whatsapp.com/…)', 1);
      cfg = { link: link, link_publico: f.pub.value === 'true' };
      try { await db('sk_settings?key=eq.recrutamento', { metodo: 'PATCH', corpo: { value: cfg } }); toast('Salvo'); } catch (e) { toast(e.message, 1); }
    };
    $('#fr-exp').onclick = function () { baixar('recrutamento-el-sophorenkakoren.csv', csv([['data', 'pontuacao', 'classe', 'perfil', 'nome', 'email', 'whatsapp', 'local', 'empresa', 'cargo', 'porte', 'site', 'interesse', 'mensagem', 'status']].concat(l.map(function (x) { return [x.created_at, x.pontuacao, x.classe, x.perfil, x.nome, x.email, x.whatsapp, x.local, x.empresa, x.cargo, x.porte, x.site, x.interesse, x.mensagem, x.status]; })))); };
  };

  M['Membros & Permissões'] = async function () {
    var ops = await comunidadesOps();
    corpo.innerHTML = '<div class="abas" id="sub"><button aria-pressed="true" data-s="perfis">Contas & papéis</button><button aria-pressed="false" data-s="membros">Membros oficiais</button><button aria-pressed="false" data-s="cand">Candidaturas</button></div><div id="sub-c"></div>';
    var alvo = $('#sub-c');
    async function perfis() {
      var l = await db('sk_profiles?select=*&order=created_at.desc').catch(function () { return []; });
      alvo.innerHTML = '<p style="color:var(--t3);margin-bottom:10px">Papéis: <b>Fundador</b> (controle absoluto) · <b>Curador/Staff</b> (eventos, ingressos, membros; sem configurações) · <b>Membro Oficial</b> · <b>Club</b> · <b>Partner</b> · <b>Visitante</b>. Só o Fundador muda papéis.</p><div class="rolar"><table class="tab"><thead><tr><th>Conta</th><th>WhatsApp</th><th>Papel</th><th>Desde</th></tr></thead><tbody>' + l.map(function (p) { return '<tr><td>' + esc(p.nome || '') + '<br><small>' + esc(p.email || '') + '</small></td><td>' + esc(p.whatsapp || '') + '</td><td><select data-role="' + p.id + '"' + (eFundador() ? '' : ' disabled') + ' style="padding:8px;border-radius:8px;background:#0b0420;border:1px solid var(--linha2)">' + ['fundador', 'curador', 'membro', 'club', 'partner', 'visitante'].map(function (r) { return '<option' + (r === p.role ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></td><td>' + new Date(p.created_at).toLocaleDateString('pt-BR') + '</td></tr>'; }).join('') + '</tbody></table></div>';
      $$('[data-role]', alvo).forEach(function (s) { s.onchange = async function () { if (s.value === 'fundador' && !confirm('Dar controle ABSOLUTO a esta conta?')) return perfis(); try { await db('sk_profiles?id=eq.' + s.dataset.role, { metodo: 'PATCH', corpo: { role: s.value } }); toast('Papel atualizado'); } catch (e) { toast(e.message, 1); } }; });
    }
    async function membros() {
      await crud({ alvo: alvo, tabela: 'sk_members', nome: 'Membro oficial', ordem: 'nome.asc', padrao: { nivel: 'Membro Oficial', permissoes: ['eventos', 'conteudos'], status: 'ativo', publico: true },
        colunas: [['nome', 'Nome'], ['nivel', 'Nível'], ['permissoes', 'Acessos', function (r) { return esc((r.permissoes || []).join(', ')); }], ['status', 'Status', function (r) { return pil(r.status); }], ['publico', 'Público', function (r) { return r.publico ? 'Sim' : 'Não'; }]],
        campos: [{ k: 'nome', rot: 'Nome', req: true }, { k: 'community_id', rot: 'Comunidade', tipo: 'select', ops: ops }, { k: 'nivel', rot: 'Nível', tipo: 'select', ops: ['Fundador', 'Conselheiro', 'Mastermind Black', 'Mastermind Gold', 'Membro Oficial', 'Club', 'Partner', 'Convidado'] }, { k: 'cargo', rot: 'Cargo' }, { k: 'empresa', rot: 'Empresa' }, { k: 'foto_url', rot: 'Foto (URL)', tipo: 'url' }, { k: 'link', rot: 'Link / rede', tipo: 'url' }, { k: 'status', rot: 'Status', tipo: 'select', ops: ['ativo', 'pendente', 'pausado'] }, { k: 'publico', rot: 'Aparece no site?', tipo: 'bool' }, { k: 'permissoes', rot: 'Acessos e permissões na plataforma', tipo: 'checks', ops: PERMS }] });
    }
    async function cand() {
      var l = await db('sk_applications?select=*&order=created_at.desc').catch(function () { return []; });
      alvo.innerHTML = '<div class="rolar"><table class="tab"><thead><tr><th>Pessoa</th><th>Empresa</th><th>Mensagem</th><th>Status</th><th></th></tr></thead><tbody>' + l.map(function (a) { var n = String(a.whatsapp || '').replace(/\D/g, ''); return '<tr><td>' + esc(a.nome) + '<br><small>' + esc(a.email) + '<br>' + esc(a.whatsapp || '') + '</small></td><td>' + esc(a.empresa || '') + '</td><td style="max-width:340px">' + esc(a.mensagem || '') + '</td><td><select data-ap="' + a.id + '" style="padding:6px;border-radius:8px;background:#0b0420;border:1px solid var(--linha2)">' + ['nova', 'em conversa', 'aprovada', 'recusada'].map(function (s) { return '<option' + (s === a.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td><td>' + (n ? '<a class="btn pq" target="_blank" rel="noopener" href="https://wa.me/' + n + '?text=' + encodeURIComponent('Olá, ' + a.nome + '! Recebemos sua candidatura ao EL SOPHORENKAKOREN MASTERMIND LUXE BUSINESS GROUP. Podemos conversar?') + '">WhatsApp</a>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' + (l.length ? '' : '<p class="vazio">Nenhuma candidatura ainda.</p>');
      $$('[data-ap]', alvo).forEach(function (s) { s.onchange = async function () { try { await db('sk_applications?id=eq.' + s.dataset.ap, { metodo: 'PATCH', corpo: { status: s.value } }); toast('Atualizado'); } catch (e) { toast(e.message, 1); } }; });
    }
    var F = { perfis: perfis, membros: membros, cand: cand };
    $$('#sub button').forEach(function (b) { b.onclick = function () { $$('#sub button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); F[b.dataset.s](); }; });
    perfis();
  };

  M['Comunidades & Planos'] = async function () {
    corpo.innerHTML = '<div class="abas" id="sub"><button aria-pressed="true" data-s="c">Comunidades</button><button aria-pressed="false" data-s="p">Planos & assinaturas</button></div><div id="sub-c"></div>';
    var alvo = $('#sub-c');
    async function com() { DADOS.coms = null; await crud({ alvo: alvo, tabela: 'sk_communities', nome: 'Comunidade', ordem: 'ordem.asc', colunas: [['nome', 'Comunidade'], ['slug', 'Slug'], ['publico', 'Pública', function (r) { return r.publico ? 'Sim' : 'Não'; }]],
      campos: [{ k: 'nome', rot: 'Nome', req: true, largo: true }, { k: 'slug', rot: 'Slug', req: true }, { k: 'ordem', rot: 'Ordem', tipo: 'number' }, { k: 'publico', rot: 'Pública?', tipo: 'bool' }, { k: 'descricao', rot: 'Frase de apresentação', tipo: 'textarea', largo: true }, { k: 'objetivo', rot: 'Objetivo', tipo: 'textarea', largo: true }, { k: 'requisitos', rot: 'Requisitos', tipo: 'textarea', largo: true }, { k: 'visao', rot: 'Visão', tipo: 'textarea', largo: true }, { k: 'quem_pode', rot: 'Quem pode participar', tipo: 'textarea', largo: true }, { k: 'capa_url', rot: 'Capa (URL)', tipo: 'url', largo: true }],
      antes: function (o) { o.slug = slugify(o.slug || o.nome); } }); }
    async function pla() { var ops = await comunidadesOps(); await crud({ alvo: alvo, tabela: 'sk_plans', nome: 'Plano', ordem: 'ordem.asc', padrao: { moeda: 'BRL', periodo: 'mensal', role_concedido: 'membro', publico: true },
      colunas: [['nome', 'Plano'], ['preco', 'Preço', function (r) { return SK.moeda(r.preco, r.moeda); }], ['periodo', 'Período'], ['role_concedido', 'Concede'], ['checkouts', 'Checkouts', function (r) { return (r.checkouts || []).length; }]],
      campos: [{ k: 'nome', rot: 'Nome', req: true }, { k: 'community_id', rot: 'Comunidade', tipo: 'select', ops: ops }, { k: 'preco', rot: 'Preço (vazio = entrada por candidatura)', tipo: 'number' }, { k: 'moeda', rot: 'Moeda', tipo: 'select', ops: MOEDAS }, { k: 'periodo', rot: 'Período', tipo: 'select', ops: ['mensal', 'trimestral', 'semestral', 'anual', 'vitalício', 'único'] }, { k: 'role_concedido', rot: 'Papel concedido', tipo: 'select', ops: ['membro', 'club', 'partner'] }, { k: 'ordem', rot: 'Ordem', tipo: 'number' }, { k: 'publico', rot: 'Visível?', tipo: 'bool' }, { k: 'beneficios', rot: 'Benefícios (separe por |)', tipo: 'tags', largo: true }],
      extra: function (r, box) { var ck = linhasCheckout(r.checkouts); box.appendChild(ck); return ck; }, antes: function (o, r, ck) { o.checkouts = ck.ler(); } }); }
    var F = { c: com, p: pla };
    $$('#sub button').forEach(function (b) { b.onclick = function () { $$('#sub button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); F[b.dataset.s](); }; });
    com();
  };

  M['Portfólio'] = async function () {
    var ops = await comunidadesOps();
    await crud({ tabela: 'sk_portfolio', nome: 'Item do portfólio', ordem: 'ordem.asc', padrao: { tipo: 'servico', publico: true },
      colunas: [['titulo', 'Título'], ['tipo', 'Tipo'], ['publico', 'Público', function (r) { return r.publico ? 'Sim' : 'Não'; }]],
      campos: [{ k: 'titulo', rot: 'Título', req: true, largo: true }, { k: 'tipo', rot: 'Tipo', tipo: 'select', ops: [['servico', 'Serviço'], ['produto', 'Produto'], ['foto', 'Foto'], ['video', 'Vídeo (YouTube)'], ['texto', 'Texto'], ['depoimento', 'Depoimento']] }, { k: 'community_id', rot: 'Comunidade', tipo: 'select', ops: ops }, { k: 'midia_url', rot: 'Foto ou vídeo (URL)', tipo: 'url', largo: true }, { k: 'conteudo', rot: 'Texto / depoimento', tipo: 'textarea', largo: true }, { k: 'autor', rot: 'Autor (depoimento)' }, { k: 'preco', rot: 'Preço exibido (ex.: a partir de R$ 997)' }, { k: 'link', rot: 'Link (compra / saiba mais)', tipo: 'url' }, { k: 'ordem', rot: 'Ordem', tipo: 'number' }, { k: 'publico', rot: 'Público?', tipo: 'bool' }] });
  };

  M['Partners'] = async function () {
    await crud({ tabela: 'sk_partners', nome: 'Partner', ordem: 'ordem.asc', padrao: { publico: true },
      colunas: [['nome', 'Partner'], ['titulo', 'Título'], ['destaque', 'Destaque', function (r) { return r.destaque ? '★' : ''; }]],
      campos: [{ k: 'nome', rot: 'Nome', req: true }, { k: 'titulo', rot: 'Título / segmento' }, { k: 'logo_url', rot: 'Logo/foto (URL)', tipo: 'url' }, { k: 'link', rot: 'Site / link', tipo: 'url' }, { k: 'instagram', rot: 'Instagram' }, { k: 'destaque', rot: 'Destaque?', tipo: 'bool' }, { k: 'ordem', rot: 'Ordem', tipo: 'number' }, { k: 'publico', rot: 'Público?', tipo: 'bool' }, { k: 'descricao', rot: 'Descrição / reconhecimento', tipo: 'textarea', largo: true }] });
  };

  M['Conectores & Automações'] = async function () {
    var l = await db('sk_connectors?select=*&order=ordem').catch(function (e) { toast(e.message, 1); return []; });
    var cats = []; l.forEach(function (c) { if (cats.indexOf(c.categoria) < 0) cats.push(c.categoria); });
    var hook = SK.SB + '/functions/v1/sk-pagamentos';
    corpo.innerHTML = '<div class="cartao" style="--cor:var(--c4)"><span class="tag">Automação pós-pagamento</span><h3>Fluxo automático: pagou → recebeu</h3><ol style="margin:10px 0 0 1.2em;color:var(--t2);display:grid;gap:6px">' +
      '<li><b>Stripe</b> (cartões globais) confirma o pagamento e chama o webhook abaixo.</li><li>O webhook registra o ingresso como <b>pago</b>, com o código, no banco.</li><li>O cliente recebe o acesso por <b>e-mail</b> (Resend) e o link do <b>WhatsApp</b>; o acesso aparece na <b>Área de Membros</b> (sala Zoom/YouTube, Drive, PDF, Hotmart).</li><li>PayPal, Mercado Pago, Hotmart, Luma, Ticket Tailor e Fever entram pelo <b>Make</b>, chamando o mesmo webhook com a chave secreta.</li></ol>' +
      '<label class="c" style="margin-top:12px"><span>URL do webhook</span><input readonly value="' + hook + '"></label><button class="btn pq" style="margin-top:8px" id="cp-hook">Copiar URL</button></div>' +
      cats.map(function (cat) { return '<h3 class="ouro" style="font-family:var(--serif);margin:28px 0 12px">' + esc(cat) + '</h3><div class="grade" style="--min:240px">' + l.filter(function (c) { return c.categoria === cat; }).map(function (c) { var u = SK.urlSegura(c.url); return '<div class="cartao"><h3 style="font-size:1rem">' + esc(c.nome) + '</h3><p>' + pil(c.status) + '</p><div class="barra" style="margin:10px 0 0">' + (u ? '<a class="btn pq" href="' + esc(u) + '" target="_blank" rel="noopener">Abrir painel</a>' : '') + '<select data-con="' + c.id + '" style="padding:8px;border-radius:8px;background:#0b0420;border:1px solid var(--linha2)">' + ['ativo', 'a conectar', 'pausado'].map(function (s) { return '<option' + (s === c.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div>'; }).join('') + '</div>'; }).join('') +
      '<div class="cartao" style="margin-top:28px"><h3>Adicionar conector / plataforma</h3><form class="f form2" id="fc"><label class="c"><span>Nome</span><input name="nome" required></label><label class="c"><span>Categoria</span><input name="categoria" required list="cats"><datalist id="cats">' + cats.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist></label><label class="c"><span>Link do painel</span><input name="url" type="url"></label></form><button class="btn ouro-b" id="fc-ok" style="margin-top:10px">Adicionar</button></div>';
    $('#cp-hook').onclick = function () { copiar(hook); };
    $$('[data-con]').forEach(function (s) { s.onchange = async function () { try { await db('sk_connectors?id=eq.' + s.dataset.con, { metodo: 'PATCH', corpo: { status: s.value } }); toast('Atualizado'); } catch (e) { toast(e.message, 1); } }; });
    $('#fc-ok').onclick = async function () { var f = $('#fc'); if (!f.reportValidity()) return; try { await db('sk_connectors', { metodo: 'POST', corpo: { nome: f.nome.value.trim(), categoria: f.categoria.value.trim(), url: f.url.value.trim() || null, ordem: 99 } }); M['Conectores & Automações'](); } catch (e) { toast(e.message, 1); } };
  };

  M['Analytics'] = async function () {
    var s = (await db('sk_settings?select=value&key=eq.site').catch(function () { return []; }))[0];
    s = s ? s.value : {};
    var r = await SK.rpc('sk_resumo').catch(function () { return {}; });
    corpo.innerHTML = '<div class="kpis"><div class="kpi" style="--cor:var(--c4)"><small>Ingressos pagos</small><b>' + (r.ingressos_pagos || 0) + '</b></div><div class="kpi" style="--cor:var(--c2)"><small>Pendentes</small><b>' + (r.pendentes || 0) + '</b></div><div class="kpi" style="--cor:var(--c7)"><small>Conversão pendente→pago</small><b>' + ((r.ingressos_pagos || 0) + (r.pendentes || 0) ? Math.round((r.ingressos_pagos || 0) / ((r.ingressos_pagos || 0) + (r.pendentes || 0)) * 100) : 0) + '%</b></div></div>' +
      '<div class="cartao"><h3>Google Analytics 4</h3><p>Cole o ID de medição (G-XXXXXXX). O site passa a medir visitas, cliques em checkout (begin_checkout), contatos e candidaturas automaticamente.</p><form class="f form2" id="fga"><label class="c"><span>ID de medição GA4</span><input name="ga4" value="' + esc(s.ga4 || '') + '" placeholder="G-XXXXXXXXXX" pattern="G-[A-Z0-9]{4,15}"></label><label class="c"><span>ID Google Ads (AW-…)</span><input name="ads_id" value="' + esc(s.ads_id || '') + '" placeholder="AW-XXXXXXXXX"></label><label class="c largo"><span>Relatório Looker Studio (link de compartilhamento)</span><input name="looker" type="url" value="' + esc(s.looker || '') + '"></label></form>' +
      '<div class="barra" style="margin-top:12px"><button class="btn ouro-b" id="ga-ok">Salvar</button><a class="btn" href="https://analytics.google.com" target="_blank" rel="noopener">Abrir Google Analytics</a><a class="btn" href="https://search.google.com/search-console" target="_blank" rel="noopener">Search Console</a>' + (SK.urlSegura(s.looker) ? '<a class="btn" href="' + esc(s.looker) + '" target="_blank" rel="noopener">Abrir relatório Looker</a>' : '') + '</div></div>';
    $('#ga-ok').onclick = async function () { var f = $('#fga'); if (!f.reportValidity()) return; var v = Object.assign({}, s, { ga4: f.ga4.value.trim(), ads_id: f.ads_id.value.trim(), looker: f.looker.value.trim() }); try { await db('sk_settings?key=eq.site', { metodo: 'PATCH', corpo: { value: v } }); toast('Analytics salvo'); } catch (e) { toast(e.message, 1); } };
  };

  M['Google Ads'] = async function () {
    var evs = await db('sk_events?select=id,titulo,slug,tipo,categoria,cidade,preco,moeda,inicio,descricao,status&order=inicio.asc.nullslast').catch(function () { return []; });
    corpo.innerHTML = '<div class="cartao"><h3>Anunciar eventos no Google Ads</h3><p>Escolha um evento (individual) ou vários (em massa). A Central gera o kit de campanha: link com rastreamento UTM, títulos (até 30 caracteres), descrições (até 90), palavras-chave e um arquivo CSV para importar no Google Ads Editor.</p>' +
      '<div class="barra" style="margin-top:12px"><button class="btn pq" id="todos">Selecionar todos publicados</button><label class="c"><span>Orçamento diário por campanha (R$)</span><input id="orc" type="number" value="30" min="1"></label><label class="c"><span>Região</span><input id="reg" value="Brasil"></label></div>' +
      '<div class="checks" id="sel">' + evs.map(function (e) { return '<label><input type="checkbox" value="' + e.id + '"> ' + esc(e.titulo) + ' ' + pil(e.status) + '</label>'; }).join('') + '</div>' +
      '<div class="barra" style="margin-top:14px"><button class="btn ouro-b" id="gerar">Gerar kit de campanha</button><a class="btn" href="https://ads.google.com/aw/campaigns/new" target="_blank" rel="noopener">Abrir Google Ads</a></div></div><div id="kit"></div>';
    $('#todos').onclick = function () { $$('#sel input').forEach(function (i) { var e = evs.filter(function (x) { return x.id === i.value; })[0]; i.checked = e.status === 'publicado'; }); };
    $('#gerar').onclick = function () {
      var ids = $$('#sel input:checked').map(function (i) { return i.value; }); if (!ids.length) return toast('Escolha ao menos um evento', 1);
      var orc = $('#orc').value, reg = $('#reg').value, linhas = [['Campaign', 'Campaign Daily Budget', 'Location', 'Ad Group', 'Final URL', 'Headline 1', 'Headline 2', 'Headline 3', 'Headline 4', 'Headline 5', 'Description 1', 'Description 2', 'Description 3', 'Keyword']];
      var html = '';
      ids.forEach(function (id) {
        var e = evs.filter(function (x) { return x.id === id; })[0];
        var url = SITE + 'eventos/?e=' + e.slug + '&utm_source=google&utm_medium=cpc&utm_campaign=' + e.slug;
        var c = function (s, n) { s = String(s); return s.length <= n ? s : s.slice(0, n - 1).trim() + '…'; };
        var H = [c(e.titulo, 30), 'EL SOPHORENKAKOREN', c(e.categoria.charAt(0).toUpperCase() + e.categoria.slice(1) + ' Premium', 30), c((e.tipo === 'online' ? 'Online e ao vivo' : e.cidade || 'Evento presencial'), 30), 'Vagas limitadas', 'Networking de alto nível', 'Garanta seu acesso hoje', c('Por ' + SK.moeda(e.preco, e.moeda), 30), 'Pagamento 100% seguro', 'Experiência de luxo'];
        var D = [c((e.descricao || e.titulo), 90), c('Masterminds, mentorias e networking com curadoria premium. Garanta sua vaga.', 90), c('Pague com cartão, Pix ou PayPal. Acesso enviado por e-mail e WhatsApp.', 90), c('Comunidade de negócios em padrão internacional. Vagas limitadas.', 90)];
        var K = [e.categoria + ' empresarial', e.categoria + ' de negócios', 'evento de networking', 'mentoria para empresários', 'mastermind empresarial', 'evento ' + (e.cidade || 'online')];
        K.forEach(function (k, i) { linhas.push(i === 0 ? ['EL SOPHO · ' + e.titulo, orc, reg, e.slug, url, H[0], H[1], H[2], H[3], H[4], D[0], D[1], D[2], '"' + k + '"'] : ['EL SOPHO · ' + e.titulo, '', '', e.slug, '', '', '', '', '', '', '', '', '', '"' + k + '"']); });
        html += '<div class="cartao" style="margin-top:16px"><h3>' + esc(e.titulo) + '</h3><label class="c"><span>Link final com UTM</span><input readonly value="' + esc(url) + '"></label><p style="margin-top:10px;color:var(--vio-2)">Títulos</p><textarea class="saida" readonly>' + esc(H.join('\n')) + '</textarea><p style="margin-top:10px;color:var(--vio-2)">Descrições</p><textarea class="saida" readonly style="min-height:110px">' + esc(D.join('\n')) + '</textarea><p style="margin-top:10px;color:var(--vio-2)">Palavras-chave</p><textarea class="saida" readonly style="min-height:90px">' + esc(K.map(function (k) { return '"' + k + '"'; }).join('\n')) + '</textarea></div>';
      });
      $('#kit').innerHTML = '<div class="barra" style="margin-top:18px"><button class="btn ouro-b" id="csv">Baixar CSV (Google Ads Editor)</button></div>' + html;
      $('#csv').onclick = function () { baixar('google-ads-el-sophorenkakoren.csv', csv(linhas)); };
    };
  };

  M['Redes Sociais'] = async function () {
    var redes = (await SK.config('redes')) || [];
    var evs = await db('sk_events?select=id,titulo,slug,tipo,cidade,inicio,preco,moeda&status=eq.publicado&order=inicio.asc.nullslast').catch(function () { return []; });
    corpo.innerHTML = '<div class="cartao"><h3>Divulgar nas 10 redes</h3><p>Escolha o evento (ou todos). A legenda é gerada com o link rastreado de cada rede. X, Facebook, LinkedIn, Pinterest e WhatsApp abrem prontos para publicar; YouTube, TikTok, Instagram, Tinder e Hinge copiam a legenda e abrem o app.</p>' +
      '<label class="c" style="margin-top:10px"><span>Evento</span><select id="ev-r"><option value="">Todos os eventos publicados</option>' + evs.map(function (e) { return '<option value="' + e.id + '">' + esc(e.titulo) + '</option>'; }).join('') + '</select></label>' +
      '<label class="c" style="margin-top:10px"><span>Legenda</span><textarea id="leg" class="saida"></textarea></label><div class="grade" id="bt-redes" style="--min:150px;margin-top:12px"></div></div>' +
      '<div class="cartao" style="margin-top:18px"><h3>Links oficiais das redes (@sophorenkakoren)</h3><form class="f" id="fr">' + REDES10.map(function (n) { var r = redes.filter(function (x) { return x.rede === n; })[0] || {}; return '<label class="c"><span>' + n + '</span><input name="' + n + '" type="url" value="' + esc(r.url || '') + '"></label>'; }).join('') + '</form><button class="btn ouro-b" id="fr-ok" style="margin-top:10px">Salvar redes</button></div>';
    function legenda(rede) {
      var id = $('#ev-r').value, l = id ? evs.filter(function (e) { return e.id === id; }) : evs;
      var u = function (e) { return SITE + 'eventos/?e=' + e.slug + '&utm_source=' + rede.toLowerCase() + '&utm_medium=social&utm_campaign=' + e.slug; };
      if (l.length === 1) { var e = l[0]; return '✦ ' + e.titulo + ' ✦\n🗓 ' + SK.data(e.inicio) + ' · 📍 ' + (e.cidade || 'Online') + '\nVagas limitadas · ' + SK.moeda(e.preco, e.moeda) + '\n\nGaranta seu acesso: ' + u(e) + '\n\n#elsophorenkakoren #mastermind #networking #negocios #mentoria'; }
      return '✦ Agenda EL SOPHORENKAKOREN ✦\n\n' + l.map(function (e) { return '• ' + e.titulo + ' — ' + SK.data(e.inicio); }).join('\n') + '\n\nIngressos: ' + SITE + 'eventos/?utm_source=' + rede.toLowerCase() + '&utm_medium=social\n\n#elsophorenkakoren #mastermind #networking #negocios';
    }
    function atual() { $('#leg').value = legenda('instagram'); }
    $('#ev-r').onchange = atual; atual();
    var SHARE = {
      X: function (t) { return 'https://x.com/intent/post?text=' + encodeURIComponent(t); },
      Facebook: function (t, u) { return 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u); },
      LinkedIn: function (t, u) { return 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(u); },
      Pinterest: function (t, u) { return 'https://www.pinterest.com/pin/create/button/?url=' + encodeURIComponent(u) + '&media=' + encodeURIComponent(SITE + 'assets/og.jpg') + '&description=' + encodeURIComponent(t); },
      WhatsApp: function (t) { return 'https://wa.me/?text=' + encodeURIComponent(t); },
      YouTube: function () { return 'https://studio.youtube.com/'; }, TikTok: function () { return 'https://www.tiktok.com/upload'; }, Instagram: function () { return 'https://www.instagram.com/'; }, Tinder: function () { return 'https://tinder.com/app/profile'; }, Hinge: function () { return 'https://hinge.co/'; }
    };
    $('#bt-redes').innerHTML = REDES10.map(function (n, i) { return '<button class="btn" data-r="' + n + '" style="border-color:' + SK.CHAKRAS[i % 7] + '">' + n + '</button>'; }).join('');
    $$('[data-r]').forEach(function (b) { b.onclick = async function () { var n = b.dataset.r, t = legenda(n), m = t.match(/https:\/\/\S+/), u = m ? m[0] : SITE; try { await navigator.clipboard.writeText(t); } catch (e) {} window.open(SHARE[n](t, u), '_blank', 'noopener'); toast('Legenda copiada · ' + n); }; });
    $('#fr-ok').onclick = async function () {
      var f = $('#fr'); if (!f.reportValidity()) return;
      var nova = REDES10.map(function (n) { var r = redes.filter(function (x) { return x.rede === n; })[0] || { rede: n, cor: '#E7C25A' }; return Object.assign({}, r, { url: f.elements[n].value.trim() }); });
      try { await db('sk_settings?key=eq.redes', { metodo: 'PATCH', corpo: { value: nova } }); toast('Redes salvas'); } catch (e) { toast(e.message, 1); }
    };
  };

  M['Shopping'] = async function () {
    var lojas = ((await SK.config('lojas')) || []).map(function (l) { return Object.assign({ descricao: '', ativo: true, destaque: false }, l); });
    /* domínio oficial esperado de cada plataforma, para evitar link errado ou golpe */
    var DOM = { 'YouTube Shopping': ['youtube.com', 'youtu.be'], 'Instagram Shopping': ['instagram.com'], 'TikTok Shop': ['tiktok.com', 'shop.tiktok.com'], 'Mercado Livre': ['mercadolivre.com.br', 'mercadolibre.com', 'mercadolivre.com'], 'Facebook Shop & Marketplace': ['facebook.com', 'fb.com', 'fb.me'], 'Pinterest Catálogo': ['pinterest.com', 'pin.it', 'br.pinterest.com'], 'WhatsApp Business Catálogo': ['wa.me', 'whatsapp.com'], 'X Shop': ['x.com', 'twitter.com'], 'Hotmart': ['hotmart.com', 'pay.hotmart.com', 'go.hotmart.com'], 'Loja Shopify': ['myshopify.com'] };
    function confere(loja, url) {
      if (!url) return { ok: true, txt: 'Em breve (sem link)' };
      var u; try { u = new URL(url); } catch (e) { return { ok: false, txt: 'Link inválido' }; }
      if (u.protocol !== 'https:') return { ok: false, txt: 'Use https://' };
      var d = DOM[loja]; if (!d) return { ok: true, txt: 'Link próprio' };
      var host = u.hostname.replace(/^www\./, '');
      return d.some(function (x) { return host === x || host.endsWith('.' + x); }) ? { ok: true, txt: '✓ Domínio oficial' } : { ok: false, txt: 'Domínio diferente do oficial (' + d[0] + ')' };
    }
    function linha(l, i) {
      var c = confere(l.loja, l.url);
      return '<div class="cartao" style="margin-bottom:12px;--cor:' + SK.CHAKRAS[i % 7] + '"><div class="form2">' +
        '<label class="c"><span>Loja / plataforma</span><input data-k="loja" value="' + esc(l.loja) + '" required></label>' +
        '<label class="c"><span>Link real da loja</span><input data-k="url" type="url" placeholder="https://" value="' + esc(l.url || '') + '"></label>' +
        '<label class="c largo"><span>Descrição curta (aparece no site)</span><input data-k="descricao" maxlength="140" value="' + esc(l.descricao || '') + '" placeholder="Ex.: e-books, mentorias e produtos EL SOPHORENKAKOREN"></label>' +
        '<label class="c"><span>Visível no site?</span><select data-k="ativo"><option value="true"' + (l.ativo !== false ? ' selected' : '') + '>Sim</option><option value="false"' + (l.ativo === false ? ' selected' : '') + '>Não</option></select></label>' +
        '<label class="c"><span>Destaque?</span><select data-k="destaque"><option value="false">Não</option><option value="true"' + (l.destaque ? ' selected' : '') + '>Sim</option></select></label></div>' +
        '<div class="barra" style="margin:10px 0 0"><span class="pilula" style="color:' + (c.ok ? '#2EF5A0' : '#FF6B8A') + '" data-st>' + esc(c.txt) + '</span>' + (SK.urlSegura(l.url) ? '<a class="btn pq" href="' + esc(l.url) + '" target="_blank" rel="noopener">Testar link</a>' : '') +
        '<button class="btn pq" type="button" data-up="' + i + '">↑</button><button class="btn pq" type="button" data-del="' + i + '">Remover</button></div></div>';
    }
    function ler() { return $$('#fl > .cartao').map(function (c) { var o = {}; $$('[data-k]', c).forEach(function (i) { o[i.dataset.k] = i.tagName === 'SELECT' ? i.value === 'true' : i.value.trim(); }); return o; }); }
    function render() {
      var ativas = lojas.filter(function (l) { return l.url; }).length;
      corpo.innerHTML = '<div class="kpis"><div class="kpi" style="--cor:var(--c4)"><small>Lojas com link</small><b>' + ativas + ' / ' + lojas.length + '</b></div><div class="kpi" style="--cor:var(--c3)"><small>Em breve</small><b>' + (lojas.length - ativas) + '</b></div></div>' +
        '<div class="cartao" style="margin-bottom:16px"><h3>EL SOPHORENKAKOREN SHOPPING</h3><p>Cole o link real de cada loja. A Central confere se o link é do domínio oficial da plataforma (proteção contra link errado). Lojas sem link aparecem no site como “Em breve”.</p></div>' +
        '<form id="fl">' + lojas.map(linha).join('') + '</form><div class="barra"><button class="btn pq" id="add-l">+ Nova loja</button><button class="btn ouro-b" id="fl-ok">Salvar lojas</button><a class="btn pq" href="/sophorenkakoren/shopping/" target="_blank">Ver página Shopping</a></div>';
      $$('#fl input[data-k="url"]').forEach(function (inp) { inp.oninput = function () { var c = inp.closest('.cartao'), r = confere($('[data-k="loja"]', c).value, inp.value.trim()), s = $('[data-st]', c); s.textContent = r.txt; s.style.color = r.ok ? '#2EF5A0' : '#FF6B8A'; }; });
      $$('[data-del]').forEach(function (b) { b.onclick = function () { lojas = ler(); lojas.splice(+b.dataset.del, 1); render(); }; });
      $$('[data-up]').forEach(function (b) { b.onclick = function () { lojas = ler(); var i = +b.dataset.up; if (i > 0) { var t = lojas[i - 1]; lojas[i - 1] = lojas[i]; lojas[i] = t; } render(); }; });
      $('#add-l').onclick = function () { lojas = ler(); lojas.push({ loja: 'Nova loja', url: '', descricao: '', ativo: true, destaque: false }); render(); };
      $('#fl-ok').onclick = async function () {
        var nova = ler().filter(function (l) { return l.loja; });
        var ruins = nova.filter(function (l) { return !confere(l.loja, l.url).ok; });
        if (ruins.length && !confirm('Atenção: ' + ruins.map(function (l) { return l.loja; }).join(', ') + ' com link fora do domínio oficial. Salvar mesmo assim?')) return;
        try { await db('sk_settings?key=eq.lojas', { metodo: 'PATCH', corpo: { value: nova } }); SK._cfg.lojas = nova; lojas = nova; toast('Lojas salvas'); render(); } catch (e) { toast(e.message, 1); }
      };
    }
    render();
  };

  M['Configurações'] = async function () {
    var s = (await db('sk_settings?select=value&key=eq.site').catch(function () { return []; }))[0]; s = s ? s.value : {};
    corpo.innerHTML = '<div class="cartao"><h3>Configurações do site</h3><form class="f form2" id="fs"><label class="c"><span>WhatsApp oficial (só números, com DDI)</span><input name="whatsapp" value="' + esc(s.whatsapp || '') + '" pattern="[0-9]{10,15}"></label><label class="c"><span>E-mail público</span><input name="email" type="email" value="' + esc(s.email || '') + '"></label><label class="c"><span>@ das redes</span><input name="handle" value="' + esc(s.handle || '') + '"></label></form><button class="btn ouro-b" id="fs-ok" style="margin-top:12px">Salvar</button></div>' +
      '<div class="cartao" style="margin-top:18px"><h3>Segurança</h3><ul style="margin:8px 0 0 1.2em;color:var(--t2);display:grid;gap:6px"><li>Login com senha criptografada (Supabase Auth) e sessão que expira sozinha.</li><li>Banco protegido por Row Level Security: cada papel só lê e grava o que pode.</li><li>Dados de cartão nunca passam pelo site: Stripe, PayPal e Mercado Pago são certificados PCI-DSS.</li><li>Links da sala e materiais só aparecem para quem tem ingresso pago.</li><li>Política de Segurança de Conteúdo (CSP) bloqueia scripts de terceiros não autorizados.</li></ul></div>';
    $('#fs-ok').onclick = async function () { var f = $('#fs'); if (!f.reportValidity()) return; var v = Object.assign({}, s, { whatsapp: f.whatsapp.value.trim(), email: f.email.value.trim(), handle: f.handle.value.trim().replace(/^@/, '') }); try { await db('sk_settings?key=eq.site', { metodo: 'PATCH', corpo: { value: v } }); toast('Salvo'); } catch (e) { toast(e.message, 1); } };
  };

  var SO_FUNDADOR = ['Comunidades & Planos', 'Conectores & Automações', 'Analytics', 'Shopping', 'Configurações'];
  function ir(nome) {
    $$('#c-abas button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === nome); });
    corpo = $('#c-corpo'); corpo.innerHTML = '<p class="vazio">Carregando…</p>';
    try { sessionStorage.setItem('sk_central_aba', nome); } catch (e) {}
    M[nome]();
  }

  document.addEventListener('sk:pronto', async function () {
    var bl = $('#c-bloqueio');
    P = await SK.perfil();
    if (!P) { bl.innerHTML = '<p>Acesso restrito. Entre com a conta do Fundador.</p><p style="margin-top:14px"><a class="btn ouro-b" href="/sophorenkakoren/membros/">Entrar</a></p>'; return; }
    if (P.role !== 'fundador' && P.role !== 'curador') { bl.innerHTML = '<p>Esta conta não tem permissão para a Central de Comando.</p>'; return; }
    bl.hidden = true; $('#central').hidden = false;
    var abas = Object.keys(M).filter(function (n) { return eFundador() || SO_FUNDADOR.indexOf(n) < 0; });
    $('#c-abas').innerHTML = abas.map(function (n) { return '<button data-m="' + esc(n) + '">' + esc(n) + '</button>'; }).join('');
    $$('#c-abas button').forEach(function (b) { b.onclick = function () { ir(b.dataset.m); }; });
    var ult = null; try { ult = sessionStorage.getItem('sk_central_aba'); } catch (e) {}
    ir(abas.indexOf(ult) >= 0 ? ult : 'Visão Geral');
  });
})();
