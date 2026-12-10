// Testa tools/trocar-dominio.js numa cópia do site (nunca mexe nos ficheiros reais).
// Corre com:  node tools/trocar-dominio.test.js
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const { validarDominio, PAGINAS } = require('./trocar-dominio.js');

const raizReal = path.join(__dirname, '..');
const script = path.join(__dirname, 'trocar-dominio.js');
let falhas = 0, total = 0;
const ok = (nome, cond, detalhe = '') => { total++; if (!cond) falhas++; console.log(`${cond ? '  ✔' : '  ✘'} ${nome}${detalhe ? ' — ' + detalhe : ''}`); };

function copia() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dominio-'));
  [...PAGINAS.map((p) => p[0]), 'sitemap.xml'].forEach((f) => fs.copyFileSync(path.join(raizReal, f), path.join(d, f)));
  return d;
}
const correr = (dir, ...args) => spawnSync('node', [script, ...args, '--raiz', dir], { encoding: 'utf8' });
const ler = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');
const hash = (dir) => crypto.createHash('sha256').update(fs.readdirSync(dir).sort().map((f) => f + ler(dir, f)).join('|')).digest('hex');
const contar = (texto, re) => (texto.match(re) || []).length;

console.log('\n1. Domínios inválidos são recusados');
['', 'https://anabelarocha.pt', 'anabelarocha.pt/index', 'www.anabelarocha.pt', 'anabelarocha', 'anabela rocha.pt', '-x.pt', 'x..pt', 'x.pt;rm -rf'].forEach((d) => {
  ok(`recusa ${JSON.stringify(d)}`, validarDominio(d).erro !== undefined);
});
ok('aceita anabelarocha.pt', validarDominio('anabelarocha.pt').dominio === 'anabelarocha.pt');
ok('aceita maiúsculas e espaços (normaliza)', validarDominio('  AnabelaRocha.PT ').dominio === 'anabelarocha.pt');
{
  const d = copia(); const antes = hash(d);
  const r = correr(d, 'www.anabelarocha.pt');
  ok('domínio inválido na linha de comandos: erro e nada escrito', r.status === 1 && hash(d) === antes);
}

console.log('\n2. Troca para anabelarocha.pt');
{
  const d = copia();
  const original = Object.fromEntries(PAGINAS.map(([f]) => [f, ler(d, f)]));
  const r = correr(d, 'anabelarocha.pt');
  ok('termina sem erro', r.status === 0, r.stderr);
  ok('CNAME tem só o domínio', ler(d, 'CNAME') === 'anabelarocha.pt\n');
  const mapa = ler(d, 'sitemap.xml');
  ['', 'consultores.html', 'privacidade.html'].forEach((c) => ok(`sitemap tem https://anabelarocha.pt/${c}`, mapa.includes(`<loc>https://anabelarocha.pt/${c}</loc>`)));
  ok('sitemap tem exatamente 3 endereços', contar(mapa, /<loc>/g) === 3);
  ok('robots.txt aponta para o sitemap novo', ler(d, 'robots.txt').includes('Sitemap: https://anabelarocha.pt/sitemap.xml') && ler(d, 'robots.txt').includes('Allow: /'));
  PAGINAS.forEach(([f, c]) => {
    const h = ler(d, f);
    ok(`${f}: uma só canonical, com o endereço certo`, contar(h, /rel="canonical"/g) === 1 && h.includes(`<link rel="canonical" href="https://anabelarocha.pt/${c}" />`));
    const temOg = original[f].includes('property="og:type"');
    ok(`${f}: og:url ${temOg ? 'uma só vez' : 'não se acrescenta (a página não tem Open Graph)'}`, contar(h, /property="og:url"/g) === (temOg ? 1 : 0));
    ok(`${f}: o canonical está dentro do <head>`, h.indexOf('rel="canonical"') < h.indexOf('</head>'));
    // Sem as linhas acrescentadas, a página é igual à original: nada mais foi tocado.
    const semNovas = h.replace(/^[ \t]*<link rel="canonical"[^>]*>\n/m, '').replace(/^[ \t]*<meta property="og:url"[^>]*>\n/m, '');
    ok(`${f}: fora das 1 ou 2 linhas novas, é igual à original`, semNovas === original[f]);
  });
  const todos = [...PAGINAS.map((p) => p[0]), 'sitemap.xml', 'robots.txt', 'CNAME'].map((f) => ler(d, f)).join('\n');
  ok('já não sobra o endereço provisório do GitHub Pages', !todos.includes('github.io'));
}

console.log('\n3. Correr outra vez, ou trocar de domínio');
{
  const d = copia();
  correr(d, 'anabelarocha.pt'); const primeira = hash(d);
  const r = correr(d, 'anabelarocha.pt');
  ok('segunda corrida com o mesmo domínio não muda nada', hash(d) === primeira && /0 ficheiros alterados/.test(r.stdout));
  correr(d, 'outro-dominio.pt');
  const todos = [...PAGINAS.map((p) => p[0]), 'sitemap.xml', 'robots.txt', 'CNAME'].map((f) => ler(d, f)).join('\n');
  ok('trocar de domínio não deixa o anterior para trás', !todos.includes('anabelarocha.pt') && todos.includes('outro-dominio.pt'));
  ok('e continua a haver uma só canonical por página', PAGINAS.every(([f]) => contar(ler(d, f), /rel="canonical"/g) === 1));
}

console.log('\n4. --simular');
{
  const d = copia(); const antes = hash(d);
  const r = correr(d, 'anabelarocha.pt', '--simular');
  ok('não escreve nada', hash(d) === antes && !fs.existsSync(path.join(d, 'CNAME')) && !fs.existsSync(path.join(d, 'robots.txt')));
  ok('diz o que mudaria', /mudaria\s+CNAME/.test(r.stdout) && /mudaria\s+sitemap\.xml/.test(r.stdout) && /Simulação/.test(r.stdout));
}

console.log(`\n${total - falhas}/${total} testes passaram${falhas ? `, ${falhas} FALHARAM` : ''}.`);
process.exit(falhas ? 1 : 0);
