// Testa apps-script/Codigo.gs com um servidor simulado (Sheet, email, cache e bloqueios falsos).
// Corre com:  node apps-script/testes/simulador.test.js
// Não usa contas Google nem envia nada a ninguém.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { execSync, execFileSync } = require('child_process');

const codigo = fs.readFileSync(process.env.CODIGO || path.join(__dirname, '..', 'Codigo.gs'), 'utf8');

function criarServidor() {
  const estado = { linhas: [], formatos: [], emails: [], agora: Date.UTC(2026, 11, 10, 12, 0, 5), cache: {}, lockOcupado: false, logs: [], gatilhos: [] };
  const folha = {
    getLastRow: () => estado.linhas.length,
    getMaxRows: () => 1000,
    deleteRow(n) { estado.linhas.splice(n - 1, 1); estado.formatos.splice(n - 1, 1); },
    setFrozenRows() {},
    getSheetId: () => 123,
    getParent: () => ({ getUrl: () => 'https://docs.google.com/spreadsheets/d/ID-DE-TESTE/edit' }),
    getRange(l, c, nl = 1, nc = 1) {
      const r = {
        setValues(v) { v.forEach((linha, i) => linha.forEach((x, j) => { (estado.linhas[l - 1 + i] = estado.linhas[l - 1 + i] || [])[c - 1 + j] = x; })); return r; },
        setValue(x) { (estado.linhas[l - 1] = estado.linhas[l - 1] || [])[c - 1] = x; return r; },
        setNumberFormat(f) { for (let j = 0; j < nc; j++) (estado.formatos[l - 1] = estado.formatos[l - 1] || [])[c - 1 + j] = f; return r; },
        setFontWeight() { return r; },
        getValues() { const out = []; for (let i = 0; i < nl; i++) { const lin = estado.linhas[l - 1 + i] || []; const row = []; for (let j = 0; j < nc; j++) { const v = lin[c - 1 + j]; row.push(v === undefined ? '' : v); } out.push(row); } return out; },
        setDataValidation(regra) { estado.validacao = regra; return r; },
      };
      return r;
    },
  };
  const ctx = {
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({ getSheetByName: () => folha, insertSheet: () => folha }),
      newDataValidation: () => { const b = { requireValueInList(l) { b.lista = l; return b; }, setAllowInvalid() { return b; }, build: () => ({ lista: b.lista }) }; return b; },
    },
    ScriptApp: {
      getProjectTriggers: () => estado.gatilhos.map((g) => ({ getHandlerFunction: () => g.fn, g })),
      deleteTrigger: (t) => { estado.gatilhos = estado.gatilhos.filter((g) => g !== t.g); },
      newTrigger: (fn) => { const g = { fn }; const b = { timeBased() { return b; }, onMonthDay(d) { g.dia = d; return b; }, atHour(h) { g.hora = h; return b; }, create() { estado.gatilhos.push(g); return {}; } }; return b; },
    },
    LockService: { getScriptLock: () => ({ waitLock() { if (estado.lockOcupado) throw new Error('timeout'); }, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => estado.cache[k] || null, put: (k, v) => { estado.cache[k] = v; } }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      computeDigest: (_a, t) => [...crypto.createHash('sha256').update(t).digest()],
      base64EncodeWebSafe: (b) => Buffer.from(b).toString('base64url'),
    },
    MailApp: { sendEmail: (m) => estado.emails.push(m) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ getContent: () => t, setMimeType() { return this; } }) },
    Logger: { log: (m) => estado.logs.push(m) },
    Date: class extends Date { constructor(...a) { super(...(a.length ? a : [estado.agora])); } static now() { return estado.agora; } },
    JSON, Math, Object, String, Number, Array,
  };
  vm.createContext(ctx);
  vm.runInContext(codigo, ctx);
  const post = (p) => JSON.parse(vm.runInContext('doPost', ctx)({ parameter: p }).getContent());
  return { estado, ctx, post, get: () => JSON.parse(vm.runInContext('doGet', ctx)().getContent()) };
}

const valido = (extra = {}) => Object.assign({
  origem: 'pagina-inicial', tipo: 'Cliente final', area: 'Fiscalidade', assunto: 'Preciso de ajuda com uma compra de imóvel.',
  nome: 'Maria Silva', telemovel: '+351 912 345 678', email: 'maria@example.com', consentimento: 'sim', website: '',
}, extra);
const consultor = (extra = {}) => Object.assign({
  origem: 'consultores', tipo: 'Consultor ou agência', nome: 'João Costa', agencia: 'Agência Exemplo', telemovel: '912345678',
  email: 'joao@example.com', imovel: 'Moradia T3, Braga', dias: 'Segunda, Quarta', periodo: 'Tarde', consentimento: 'sim', website: '',
}, extra);

let falhas = 0, total = 0;
const ok = (nome, cond, detalhe = '') => { total++; if (!cond) falhas++; console.log(`${cond ? '  ✔' : '  ✘'} ${nome}${detalhe ? ' — ' + detalhe : ''}`); };
const dados = (s) => s.estado.linhas.slice(1);
const seriaFormula = (valor, formato) => formato !== '@' && /^[=+\-@]/.test(String(valor));

console.log('\n1. Injeção de fórmulas');
{
  const s = criarServidor();
  const ataques = ['=IMPORTXML(A1,"//a")', '=SUM(A1:A9)', '+cmd|calc!A1', '-2+3', '@SUM(1+1)', '\t=1+1', '＝1+1'];
  ataques.forEach((a, i) => {
    s.estado.cache = {};
    const r = s.post(valido({ nome: a + ' Nome', assunto: a + ' texto', email: `y${i}@example.com`, area: '' }));
    ok(`guarda (sem executar) o texto ${JSON.stringify(a).slice(0, 34)}`, r.ok === true, JSON.stringify(r));
  });
  s.estado.cache = {};
  const antes = dados(s).length;
  const r = s.post(valido({ nome: '=1+1', assunto: '=HYPERLINK("http://mal.example","x") assunto', email: 'z@example.com' }));
  ok('pedido com nome "=1+1" é guardado', r.ok && dados(s).length === antes + 1);
  const linha = s.estado.linhas[s.estado.linhas.length - 1], fmt = s.estado.formatos[s.estado.linhas.length - 1];
  const nomeCol = 5, assuntoCol = 12;
  ok('nome guardado como texto (formato @)', fmt[nomeCol] === '@');
  ok('nome começa com plica, nunca com "="', linha[nomeCol] === "'=1+1");
  ok('assunto guardado como texto e com plica', fmt[assuntoCol] === '@' && linha[assuntoCol].startsWith("'="));
  const perigosas = s.estado.linhas.flatMap((l, i) => l.map((v, j) => seriaFormula(v, (s.estado.formatos[i] || [])[j]) ? `${i}:${j}` : null)).filter(Boolean);
  ok('nenhuma célula da folha poderia ser interpretada como fórmula', perigosas.length === 0, perigosas.join(','));
  ok('o verificador apanharia uma célula sem proteção (controlo)', seriaFormula('=1+1', 'General') === true);
}

console.log('\n2. Campos gigantes');
{
  const s = criarServidor();
  const casos = { 'nome com 10 000 caracteres': { nome: 'A'.repeat(10000) }, 'assunto com 1 001 caracteres': { assunto: 'x'.repeat(1001) },
    'assunto com 1 MB': { assunto: 'x'.repeat(1000000) }, 'email com 5 000 caracteres': { email: 'a'.repeat(5000) + '@example.com' },
    'telemóvel com 200 dígitos': { telemovel: '9'.repeat(200) } };
  Object.entries(casos).forEach(([nome, extra]) => {
    const r = s.post(valido(extra));
    ok(`rejeita ${nome}`, r.ok === false && r.error === 'validacao', JSON.stringify(r).slice(0, 80));
  });
  const r = s.post(valido({ nome: 'A'.repeat(120) }));
  ok('aceita nome no limite (120)', r.ok === true);
  const total = s.post(consultor({ nome: 'n'.repeat(120), agencia: 'a'.repeat(120), imovel: 'i'.repeat(200), email: 'big@example.com', assunto: 's'.repeat(1000), area: 'Fiscalidade' }));
  ok('todos os campos no limite máximo não passam o tamanho total', total.ok === true || !(total.campos || []).includes('total'));
  const nada = criarServidor(); Object.values(casos).forEach((e) => nada.post(valido(e)));
  ok('os pedidos gigantes não deixaram nenhuma linha na folha', dados(nada).length === 0);
  ok('nem enviaram email', nada.estado.emails.length === 0);
  const campos = criarServidor(); const rr = campos.post(valido({ nome: 'x', ...Object.fromEntries(Array.from({ length: 5000 }, (_, i) => ['extra' + i, 'y'])) }));
  ok('campos desconhecidos são ignorados', rr.ok === false && rr.error === 'validacao', 'só falhou pelo nome curto');
}

console.log('\n3. Email e telemóvel inválidos');
{
  const s = criarServidor();
  ['abc', 'a@b', 'a@b.c', 'a b@example.com', 'a@example.com\nBcc: vitima@example.com', 'a@example.com,b@example.com', '"x"@example.com', '<a@example.com>', '', 'a@@example.com', 'a@example.com;b@example.com']
    .forEach((e) => { const r = s.post(valido({ email: e })); ok(`rejeita email ${JSON.stringify(e)}`, r.ok === false && (r.campos || []).includes('email')); });
  ['12345', 'abc123456789', '=1+1', '+351 933 453 014; DROP', '9'.repeat(16), '+', '12 34', '+351+912345678', ''].forEach((t) => {
    const r = s.post(valido({ telemovel: t })); ok(`rejeita telemóvel ${JSON.stringify(t)}`, r.ok === false && (r.campos || []).includes('telemovel'));
  });
  ['912345678', '+351 912 345 678', '+351912345678', '933 453 014'].forEach((t) => {
    const x = criarServidor(); ok(`aceita telemóvel ${JSON.stringify(t)}`, x.post(valido({ telemovel: t })).ok === true);
  });
  ok('nada foi guardado nem enviado', dados(s).length === 0 && s.estado.emails.length === 0);
}

console.log('\n3b. HTML e ligações no nome');
{
  const s = criarServidor();
  ['<img src=x onerror=alert(1)>', '<a href="http://exemplo.com">clique</a>', 'Maria http://exemplo.com', 'Maria www.exemplo.com', 'Ana exemplo.com'].forEach((n) => {
    const r = s.post(valido({ nome: n })); ok(`rejeita nome ${JSON.stringify(n)}`, r.ok === false && (r.campos || []).includes('nome'));
    const c = s.post(consultor({ agencia: n, email: 'c@example.com' })); ok(`rejeita agência ${JSON.stringify(n)}`, c.ok === false && (c.campos || []).includes('agencia'));
  });
  ok('nada guardado nem enviado', dados(s).length === 0 && s.estado.emails.length === 0);
  ['José da Silva-Costa', "Maria D'Ávila", 'João Pedro Jr.'].forEach((n) => { const x = criarServidor(); ok(`aceita nome legítimo ${JSON.stringify(n)}`, x.post(valido({ nome: n })).ok === true); });
  const x = criarServidor(); x.post(valido()); ok('o email é só texto (sem htmlBody)', !('htmlBody' in x.estado.emails[0]));
}

console.log('\n4. Valores fora das listas e campos em falta');
{
  const s = criarServidor();
  const maus = [['tipo', 'Hacker'], ['origem', 'teste'], ['origem', 'qualquer'], ['area', 'Penal'], ['consentimento', ''], ['consentimento', 'nao'], ['nome', 'A'], ['assunto', 'ola']];
  maus.forEach(([c, v]) => { const r = s.post(valido({ [c]: v })); ok(`rejeita ${c}=${JSON.stringify(v)}`, r.ok === false && r.error === 'validacao'); });
  [['dias', 'Domingo'], ['dias', ''], ['dias', 'Segunda, Terça, Quarta, Quinta, Sexta, Sábado'], ['periodo', 'Noite'], ['agencia', '']].forEach(([c, v]) => {
    const r = s.post(consultor({ [c]: v })); ok(`consultores: rejeita ${c}=${JSON.stringify(v)}`, r.ok === false && r.error === 'validacao');
  });
  ok('consultores com tipo trocado é rejeitado', s.post(consultor({ tipo: 'Cliente final' })).ok === false);
  ok('nada foi guardado', dados(s).length === 0);
}

console.log('\n5. Limite de envios por minuto');
{
  const s = criarServidor();
  const resultados = Array.from({ length: 8 }, (_, i) => s.post(valido({ email: `pessoa${i}@example.com` })));
  ok('os primeiros 6 pedidos passam', resultados.slice(0, 6).every((r) => r.ok === true));
  ok('o 7.º e o 8.º são recusados com "limite"', resultados.slice(6).every((r) => r.ok === false && r.error === 'limite'));
  ok('só ficaram 6 linhas e 6 emails', dados(s).length === 6 && s.estado.emails.length === 6);
  s.estado.agora += 61000;
  ok('passado um minuto volta a aceitar', s.post(valido({ email: 'outra@example.com' })).ok === true);
  const t = criarServidor();
  const mesmo = [1, 2, 3].map(() => t.post(valido({ email: 'mesma@example.com' })));
  ok('o mesmo email só passa 2 vezes por minuto', mesmo[0].ok && mesmo[1].ok && mesmo[2].error === 'limite');
  ok('a mesma pessoa com maiúsculas não contorna o limite', t.post(valido({ email: 'MESMA@example.com' })).error === 'limite');
  const u = criarServidor(); u.estado.lockOcupado = true;
  ok('com o servidor ocupado responde "ocupado" e não grava', u.post(valido()).error === 'ocupado' && dados(u).length === 0);
}

console.log('\n6. Honeypot');
{
  const s = criarServidor();
  const r = s.post(valido({ website: 'http://spam.example' }));
  ok('responde ok (para não dar pistas ao bot)', r.ok === true);
  ok('mas não guarda nada', dados(s).length === 0);
  ok('nem envia email', s.estado.emails.length === 0);
  ok('mesmo com o resto inválido, o honeypot ganha', s.post(valido({ website: ' x ', email: 'mau' })).ok === true && dados(s).length === 0);
}

console.log('\n7. Folha e email (caminho normal)');
{
  const s = criarServidor();
  ok('pedido de consulta é guardado', s.post(valido({ assunto: 'Assunto confidencial sobre herança' })).ok === true);
  ok('pedido de consultor é guardado', s.post(consultor()).ok === true);
  const [c, a, b] = s.estado.linhas;
  ok('cabeçalho tem Origem e Estado', c.includes('Origem') && c.includes('Estado'));
  ok('Estado começa em "Novo"', a[2] === 'Novo' && b[2] === 'Novo');
  ok('Origem distingue os dois formulários', a[1] === 'Página inicial' && b[1] === 'Consultores');
  ok('lista de Estado: Novo, Contactado, Reunião marcada, Cliente, Fechado', JSON.stringify(s.estado.validacao.lista) === JSON.stringify(['Novo', 'Contactado', 'Reunião marcada', 'Cliente', 'Fechado']));
  ok('consultores guarda agência, imóvel, dias e período', b[6] === 'Agência Exemplo' && b[9] === 'Moradia T3, Braga' && b[10] === 'Segunda, Quarta' && b[11] === 'Tarde');
  const m = s.estado.emails[0];
  ok('email vai para a Dra. Anabela', m.to === 'anabelarocha-46953p@adv.oa.pt');
  ok('email tem nome, tipo de contacto e ligação para a folha', m.body.includes('Maria Silva') && m.body.includes('Cliente final') && m.body.includes('https://docs.google.com/spreadsheets/'));
  ok('email NÃO tem o texto do assunto', !m.body.includes('herança') && !m.subject.includes('herança'));
  ok('email NÃO tem email nem telemóvel de quem escreveu', !m.body.includes('maria@example.com') && !m.body.includes('912 345 678'));
  ok('o assunto do email não leva o nome (nada de dados no cabeçalho)', !m.subject.includes('Maria'));
  ok('GET ao endereço não devolve dados', s.get().ok === false && !JSON.stringify(s.get()).includes('Maria'));
}

console.log('\n8. Nenhum segredo no código público');
{
  const ficheiros = execSync('git ls-files', { cwd: path.join(__dirname, '..', '..') }).toString().split('\n').filter((f) => /\.(js|gs|html|md|css|json|xml)$/.test(f) && !f.includes('testes/'));
  const padroes = { 'URL de Web App do Apps Script': /script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}/, 'ID de folha Google': /spreadsheets\/d\/[A-Za-z0-9_-]{30,}/, 'chave de API Google': /AIza[0-9A-Za-z_-]{30,}/, 'chave privada': /BEGIN (RSA |EC )?PRIVATE KEY/, 'ID longo em SPREADSHEET_ID': /SPREADSHEET_ID\s*[:=]\s*['"][A-Za-z0-9_-]{20,}/ };
  Object.entries(padroes).forEach(([nome, re]) => {
    // O URL /exec do Web App é público por desenho (o browser precisa dele) e vive só em config.js.
    const achados = ficheiros.filter((f) => !(nome === 'URL de Web App do Apps Script' && f === 'config.js') && re.test(fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8')));
    ok(`sem ${nome}`, achados.length === 0, achados.join(', '));
  });
}

console.log('\n8b. Nenhum segredo em todo o histórico do Git');
{
  const raiz = path.join(__dirname, '..', '..');
  const padroes = { 'URL de Web App': 'script\\.google\\.com/macros/s/[A-Za-z0-9_-]{20,}', 'ID de folha Google': 'spreadsheets/d/[A-Za-z0-9_-]{30,}', 'chave de API Google': 'AIza[0-9A-Za-z_-]{30,}', 'chave privada': 'BEGIN (RSA |EC )?PRIVATE KEY', 'token GitHub': 'gh[pousr]_[A-Za-z0-9]{30,}', 'SPREADSHEET_ID preenchido': "SPREADSHEET_ID\\s*[:=]\\s*['\"][A-Za-z0-9_-]{20,}" };
  const commits = execSync('git rev-list --all', { cwd: raiz }).toString().trim().split('\n');
  Object.entries(padroes).forEach(([nome, re]) => {
    let achados = '';
    try { achados = execFileSync('git', ['grep', '-lE', re, ...commits, '--', '.', ':(exclude)apps-script/testes', ...(nome === 'URL de Web App' ? [':(exclude)config.js'] : [])], { cwd: raiz, maxBuffer: 1 << 26 }).toString(); } catch (e) { achados = e.status === 1 ? '' : 'ERRO NA PESQUISA: ' + e.message; }
    ok(`sem ${nome} em ${commits.length} commits`, achados.trim() === '', achados.trim().split('\n')[0]);
  });
}

console.log('\n9. Limpeza mensal (12 meses, salvo Cliente)');
{
  // "Agora" do simulador: 10/12/2026. O limite é 10/12/2025.
  const mk = (s, ano, mes, dia) => new s.ctx.Date(Date.UTC(ano, mes - 1, dia, 12, 0, 0));
  const linha = (data, estadoLinha, nome) => [data, 'Página inicial', estadoLinha, 'Cliente final', 'Fiscalidade', nome, '', nome + '@example.com', '912345678', '', '', '', 'texto', 'Sim', ''];
  const preparar = () => {
    const s = criarServidor();
    s.estado.linhas = [COLUNAS_TESTE.slice(),
      linha(mk(s, 2025, 1, 5), 'Novo', 'antiga-novo'),                 // linha 2: apaga
      linha(mk(s, 2025, 1, 5), 'Cliente', 'antiga-cliente'),           // linha 3: fica (Cliente)
      linha(mk(s, 2025, 1, 5), ' cliente ', 'antiga-cliente-minusc'),  // linha 4: fica (Cliente, com espaços e minúsculas)
      linha(mk(s, 2025, 12, 9), 'Contactado', 'quase-13-meses'),       // linha 5: apaga (mais de 12 meses)
      linha(mk(s, 2025, 12, 11), 'Novo', 'quase-12-meses'),            // linha 6: fica (menos de 12 meses)
      linha(mk(s, 2026, 12, 9), 'Novo', 'recente'),                    // linha 7: fica
      linha('01/01/2025', 'Novo', 'data-em-texto'),                    // linha 8: fica (sem data válida)
      linha(mk(s, 2024, 6, 1), 'Fechado', 'antiga-fechada'),           // linha 9: apaga
      linha(mk(s, 2024, 6, 1), '', 'antiga-sem-estado'),               // linha 10: apaga
      linha(mk(s, 2024, 6, 1), 'Reunião marcada', 'antiga-reuniao'),   // linha 11: apaga
    ];
    return s;
  };
  const COLUNAS_TESTE = ['Data e hora', 'Origem', 'Estado', 'Tipo de contacto', 'Área', 'Nome completo', 'Agência', 'Email', 'Telemóvel', 'Imóvel ou processo', 'Dias preferidos', 'Período do dia', 'Assunto', 'Consentimento', 'Teste'];
  const nomes = (s) => s.estado.linhas.slice(1).map((l) => l[5]);
  const correr = (s, fn) => vm.runInContext(fn, s.ctx)();

  let s = preparar();
  correr(s, 'verPedidosAntigos');
  ok('verPedidosAntigos não apaga nada', s.estado.linhas.length === 11);
  ok('verPedidosAntigos diz quantas apagaria (5) e quais', s.estado.logs[0].includes('apagadas: 5 (linhas 2, 5, 9, 10, 11)'), s.estado.logs[0]);
  ok('verPedidosAntigos conta 1 linha sem data válida', s.estado.logs[0].includes('data válida: 1'));

  s = preparar();
  correr(s, 'limparPedidosAntigos');
  ok('apaga as 5 linhas antigas que não são Cliente (novo, contactado, fechado, sem estado, reunião)', s.estado.linhas.length === 6, String(s.estado.linhas.length));
  ok('ficam exatamente as linhas certas', JSON.stringify(nomes(s)) === JSON.stringify(['antiga-cliente', 'antiga-cliente-minusc', 'quase-12-meses', 'recente', 'data-em-texto']), nomes(s).join(','));
  ok('nunca apaga o cabeçalho', s.estado.linhas[0][0] === 'Data e hora');
  ok('Cliente fica sempre, mesmo com anos (e com espaços ou minúsculas)', nomes(s).includes('antiga-cliente') && nomes(s).includes('antiga-cliente-minusc'));
  ok('linha só com menos de 12 meses fica', nomes(s).includes('quase-12-meses') && nomes(s).includes('recente'));
  ok('linha sem data válida fica (nunca se apaga por engano)', nomes(s).includes('data-em-texto'));
  ok('o registo diz 5 apagadas e 1 ignorada', s.estado.logs[0] === 'Linhas apagadas: 5. Ignoradas por não terem data válida: 1.', s.estado.logs[0]);
  ok('o registo não tem nomes nem emails', !/example|antiga|recente/.test(s.estado.logs.join(' ')));
  correr(s, 'limparPedidosAntigos');
  ok('correr outra vez não apaga mais nada', s.estado.linhas.length === 6 && s.estado.logs[1].startsWith('Linhas apagadas: 0.'));
  s.estado.cache = {};
  const r = s.post(valido({ email: 'depois@example.com' }));
  ok('depois da limpeza, um pedido novo grava-se a seguir às linhas que ficaram', r.ok && s.estado.linhas.length === 7 && s.estado.linhas[6][5] === 'Maria Silva');

  s = preparar(); s.estado.lockOcupado = true;
  correr(s, 'limparPedidosAntigos');
  ok('com a folha ocupada adia e não apaga nada', s.estado.linhas.length === 11 && s.estado.logs[0].startsWith('Limpeza adiada'));

  s = criarServidor(); s.estado.linhas = [COLUNAS_TESTE.slice()];
  correr(s, 'limparPedidosAntigos');
  ok('folha só com cabeçalho: não faz nada nem dá erro', s.estado.linhas.length === 1 && s.estado.logs[0].startsWith('Linhas apagadas: 0.'));

  s = criarServidor();
  s.estado.gatilhos.push({ fn: 'outraFuncao' });
  correr(s, 'criarAcionadorMensal'); correr(s, 'criarAcionadorMensal');
  const meus = s.estado.gatilhos.filter((g) => g.fn === 'limparPedidosAntigos');
  ok('criarAcionadorMensal cria um só acionador, mesmo corrido duas vezes', meus.length === 1);
  ok('o acionador é mensal, dia 1, às 3 horas', meus[0].dia === 1 && meus[0].hora === 3);
  ok('não mexe nos outros acionadores', s.estado.gatilhos.some((g) => g.fn === 'outraFuncao'));

  s = criarServidor(); s.estado.linhas = [COLUNAS_TESTE.slice()];
  correr(s, 'atualizarListaEstado');
  ok('atualizarListaEstado põe Cliente na lista', s.estado.validacao && s.estado.validacao.lista.includes('Cliente'));
}

console.log(`\n${total - falhas}/${total} testes passaram${falhas ? `, ${falhas} FALHARAM` : ''}.`);
process.exit(falhas ? 1 : 0);
