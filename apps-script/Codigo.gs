/**
 * Recolha de pedidos do site de Anabela Rocha (formulário de consulta e de consultores).
 * Valida no servidor, grava uma linha na Google Sheet e avisa a Dra. Anabela por email.
 *
 * Este script fica ligado à Sheet, na conta Google da Dra. Anabela (ela é a responsável pelos dados).
 * Não tem chaves nem segredos: o ID da Sheet não está aqui (usa a Sheet a que o script está ligado).
 * Guia de instalação: docs/formulario-google-sheets.md
 */

const CONFIG = {
  SHEET_NAME: 'Pedidos',
  NOTIFICATION_EMAIL: 'anabelarocha-46953p@adv.oa.pt',
  // Limites de envios (válidos, depois da validação) por minuto. O Apps Script não vê o IP de quem envia,
  // por isso o limite é global, mais um limite por email.
  MAX_POR_MINUTO: 6,
  MAX_POR_MINUTO_POR_EMAIL: 2,
  // Rejeita pedidos cujo conjunto de campos ultrapasse este tamanho (caracteres).
  MAX_TOTAL: 4000,
};

const ESTADOS = ['Novo', 'Contactado', 'Reunião marcada', 'Fechado'];
const COLUNAS = [
  'Data e hora', 'Origem', 'Estado', 'Tipo de contacto', 'Área', 'Nome completo', 'Agência',
  'Email', 'Telemóvel', 'Imóvel ou processo', 'Dias preferidos', 'Período do dia', 'Assunto',
  'Consentimento', 'Teste',
];

const TIPOS_VALIDOS = ['Cliente final', 'Consultor ou agência'];
const AREAS_VALIDAS = ['Direito imobiliário', 'Fiscalidade', 'Consultoria estratégica', 'Outro assunto'];
const ORIGENS_VALIDAS = { 'pagina-inicial': 'Página inicial', consultores: 'Consultores' };
const DIAS_VALIDOS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
const PERIODOS_VALIDOS = ['Manhã', 'Tarde', 'Indiferente'];

// Campos de texto aceites e tamanho máximo de cada um. Tudo o resto que chegar é ignorado.
const MAXIMOS = {
  nome: 120, agencia: 120, email: 160, telemovel: 20, imovel: 200, assunto: 1000,
  tipo: 40, area: 40, origem: 20, periodo: 20, dias: 60, consentimento: 5,
};

const RE_EMAIL = /^[^\s@,;:<>()\[\]\\"]+@[^\s@,;:<>()\[\]\\"]+\.[^\s@,;:<>()\[\]\\"]{2,}$/;
const RE_TELEMOVEL = /^\+?[0-9 ]+$/;

// ---------------------------------------------------------------------------------------------
// Entrada

function doPost(e) {
  return responder(processar((e && e.parameter) || {}, false));
}

// Abrir o endereço no browser não mostra nada de útil nem dados.
function doGet() {
  return responder({ ok: false, error: 'metodo' });
}

/**
 * Faz todo o trabalho e devolve { ok, error?, campos? }. Separado do doPost para se poder testar.
 * teste = true só é usado pela função testarFormulario (corrida no editor), nunca a partir do site.
 */
function processar(p, teste) {
  // Honeypot: campo escondido que só os bots preenchem. Responde como se tivesse corrido bem
  // (para não dar pistas ao bot) mas não guarda nem envia nada.
  if (String(p.website || '').trim() !== '') return { ok: true };

  const lidos = ler(p);
  if (lidos.erros.length) return { ok: false, error: 'validacao', campos: lidos.erros };
  const d = lidos.dados;

  let lock;
  try {
    lock = LockService.getScriptLock();
    lock.waitLock(10000);
  } catch (erro) {
    return { ok: false, error: 'ocupado' };
  }

  try {
    if (!teste && excedeLimite(d.email)) return { ok: false, error: 'limite' };

    let url;
    try {
      const folha = obterFolha();
      gravar(folha, d, teste);
      url = folha.getParent().getUrl() + '#gid=' + folha.getSheetId();
    } catch (erro) {
      Logger.log('Falha ao gravar na Sheet: ' + erro);
      return { ok: false, error: 'gravacao' };
    }

    try {
      enviarEmail(d, url, teste);
    } catch (erro) {
      // O pedido já ficou guardado na Sheet, por isso não falhamos por causa do email.
      Logger.log('Falha ao enviar email: ' + erro);
    }
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

// ---------------------------------------------------------------------------------------------
// Validação (toda no servidor; o que o browser valida não conta)

function ler(p) {
  const erros = [];
  const bruto = {};
  let total = 0;
  Object.keys(MAXIMOS).forEach(function (campo) {
    const valor = limpar(p[campo]);
    total += valor.length;
    // Campos grandes demais são rejeitados, não cortados em silêncio.
    if (valor.length > MAXIMOS[campo]) erros.push(campo);
    bruto[campo] = valor;
  });
  if (total > CONFIG.MAX_TOTAL && erros.indexOf('total') < 0) erros.push('total');

  const d = {
    nome: bruto.nome,
    agencia: bruto.agencia,
    email: bruto.email.toLowerCase(),
    telemovel: bruto.telemovel,
    imovel: bruto.imovel,
    assunto: bruto.assunto,
    tipo: bruto.tipo,
    area: bruto.area,
    origem: bruto.origem,
    periodo: bruto.periodo,
    dias: bruto.dias ? bruto.dias.split(/\s*,\s*/).filter(Boolean) : [],
    consentimento: bruto.consentimento === 'sim',
  };

  if (d.nome.length < 2 || temControlo(p.nome) || temMarcacaoOuLigacao(d.nome)) erros.push('nome');
  if (temMarcacaoOuLigacao(d.agencia)) erros.push('agencia');
  if (!RE_EMAIL.test(d.email)) erros.push('email');
  const digitos = d.telemovel.replace(/\D/g, '');
  if (!RE_TELEMOVEL.test(d.telemovel) || digitos.length < 9 || digitos.length > 15) erros.push('telemovel');
  if (TIPOS_VALIDOS.indexOf(d.tipo) < 0) erros.push('tipo');
  if (d.area !== '' && AREAS_VALIDAS.indexOf(d.area) < 0) erros.push('area');
  if (!ORIGENS_VALIDAS[d.origem]) erros.push('origem');
  if (!d.consentimento) erros.push('consentimento');

  if (d.origem === 'consultores') {
    if (d.tipo !== 'Consultor ou agência') erros.push('tipo');
    if (d.agencia.length < 2) erros.push('agencia');
    if (!d.dias.length || d.dias.length > DIAS_VALIDOS.length || d.dias.some(function (x) { return DIAS_VALIDOS.indexOf(x) < 0; })) erros.push('dias');
    if (PERIODOS_VALIDOS.indexOf(d.periodo) < 0) erros.push('periodo');
  } else if (d.origem === 'pagina-inicial') {
    if (d.assunto.length < 5) erros.push('assunto');
  }

  // Sem repetidos na lista de erros.
  return { dados: d, erros: erros.filter(function (x, i) { return erros.indexOf(x) === i; }) };
}

function limpar(valor) {
  return String(valor === undefined || valor === null ? '' : valor).replace(/\s+/g, ' ').trim();
}

// Nomes não têm < > nem endereços. Recusar isto impede HTML e ligações clicáveis (phishing) no email
// e na folha, mesmo que um dia o email passe a ser HTML.
function temMarcacaoOuLigacao(valor) {
  return /[<>]|:\/\/|\bwww\.|\b[a-z0-9-]+\.(com|net|org|pt|io|ru|xyz|info)\b/i.test(valor);
}

// Caracteres de controlo (incluindo os que servem para injetar linhas num email ou numa célula).
function temControlo(valor) {
  return /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(String(valor || ''));
}

// ---------------------------------------------------------------------------------------------
// Limite de envios por minuto

function excedeLimite(email) {
  const cache = CacheService.getScriptCache();
  const minuto = Math.floor(Date.now() / 60000);
  const chaveGlobal = 'rl-g-' + minuto;
  const chaveEmail = 'rl-e-' + minuto + '-' + resumo(email);
  const global = Number(cache.get(chaveGlobal) || 0);
  const porEmail = Number(cache.get(chaveEmail) || 0);
  if (global >= CONFIG.MAX_POR_MINUTO || porEmail >= CONFIG.MAX_POR_MINUTO_POR_EMAIL) return true;
  cache.put(chaveGlobal, String(global + 1), 120);
  cache.put(chaveEmail, String(porEmail + 1), 120);
  return false;
}

// O email não fica na cache: só um resumo dele.
function resumo(texto) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texto)).slice(0, 16);
}

// ---------------------------------------------------------------------------------------------
// Folha

function obterFolha() {
  const livro = SpreadsheetApp.getActiveSpreadsheet();
  let folha = livro.getSheetByName(CONFIG.SHEET_NAME);
  if (!folha) folha = livro.insertSheet(CONFIG.SHEET_NAME);
  if (folha.getLastRow() === 0) {
    folha.getRange(1, 1, 1, COLUNAS.length).setValues([COLUNAS]).setFontWeight('bold');
    folha.setFrozenRows(1);
    // Lista de escolha na coluna Estado (Novo, Contactado, Reunião marcada, Fechado).
    const regra = SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build();
    folha.getRange(2, COLUNAS.indexOf('Estado') + 1, folha.getMaxRows() - 1, 1).setDataValidation(regra);
  }
  return folha;
}

function gravar(folha, d, teste) {
  const linha = Math.max(folha.getLastRow(), 1) + 1;
  const celulas = [
    protegerCelula(ORIGENS_VALIDAS[d.origem]),
    'Novo',
    protegerCelula(d.tipo),
    protegerCelula(d.area),
    protegerCelula(d.nome),
    protegerCelula(d.agencia),
    protegerCelula(d.email),
    d.telemovel, // só dígitos, espaços e um + inicial (validado acima): não pode ser uma fórmula perigosa
    protegerCelula(d.imovel),
    protegerCelula(d.dias.join(', ')),
    protegerCelula(d.periodo),
    protegerCelula(d.assunto),
    'Sim',
    teste ? 'TESTE' : '',
  ];
  // Texto simples (@) antes de escrever: a Sheet guarda o conteúdo como texto e nunca o interpreta como fórmula.
  folha.getRange(linha, 2, 1, celulas.length).setNumberFormat('@').setValues([celulas]);
  folha.getRange(linha, 1).setNumberFormat('dd/MM/yyyy HH:mm').setValue(new Date());
}

// Segunda barreira contra injeção de fórmulas: um texto que comece por = + - @ (ou por tab/enter)
// fica com uma plica à frente, o que também protege quando a folha é exportada para Excel ou CSV.
function protegerCelula(valor) {
  return /^[=+\-@\t\r＝＋－＠]/.test(valor) ? "'" + valor : valor;
}

// ---------------------------------------------------------------------------------------------
// Email: só nome, tipo de contacto e ligação para a folha. O texto do assunto fica só na folha.

function enviarEmail(d, urlFolha, teste) {
  const corpo = [
    teste ? 'ATENÇÃO: isto é um pedido de TESTE, com dados fictícios.\n' : '',
    'Recebeu um novo pedido de contacto pelo site.',
    '',
    'Nome: ' + d.nome,
    'Tipo de contacto: ' + d.tipo,
    '',
    'Ver o pedido na folha: ' + urlFolha,
  ].join('\n');

  MailApp.sendEmail({
    to: CONFIG.NOTIFICATION_EMAIL,
    subject: (teste ? '[TESTE] ' : '') + 'Novo pedido de contacto pelo site',
    body: corpo,
    name: 'Site Anabela Rocha',
  });
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

// ---------------------------------------------------------------------------------------------
// Teste no editor

/**
 * Correr uma vez no editor (Executar > testarFormulario) depois de colar o código.
 * Pede as autorizações necessárias, cria uma linha de TESTE e envia um email com [TESTE] no assunto.
 * Confirma também que um envio com o honeypot preenchido e um envio inválido NÃO criam linhas.
 * As linhas de teste podem ser apagadas depois.
 */
function testarFormulario() {
  const base = {
    nome: 'TESTE Pessoa Fictícia',
    email: 'teste@example.com',
    telemovel: '+351 000 000 000',
    tipo: 'Cliente final',
    area: 'Fiscalidade',
    assunto: 'TESTE: pedido fictício para confirmar o formulário. Pode apagar esta linha.',
    consentimento: 'sim',
    origem: 'pagina-inicial',
    website: '',
  };
  const antes = obterFolha().getLastRow();
  Logger.log('Envio válido: ' + JSON.stringify(processar(base, true)));
  Logger.log('Envio com honeypot: ' + JSON.stringify(processar(Object.assign({}, base, { website: 'spam' }), true)));
  Logger.log('Envio inválido: ' + JSON.stringify(processar(Object.assign({}, base, { email: 'invalido', consentimento: '' }), true)));
  Logger.log('Linhas criadas: ' + (obterFolha().getLastRow() - antes) + ' (deve ser 1)');
}
