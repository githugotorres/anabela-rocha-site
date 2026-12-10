#!/usr/bin/env node
// Põe o domínio definitivo no site. Só mexe no que depende do domínio:
//   CNAME, sitemap.xml, robots.txt, e em cada página a ligação canonical (e og:url, onde há Open Graph).
// Pode correr-se outra vez (com o mesmo domínio ou outro) sem duplicar nada.
//
//   node tools/trocar-dominio.js anabelarocha.pt             aplica
//   node tools/trocar-dominio.js anabelarocha.pt --simular   mostra o que faria, sem escrever nada
//
// Correr só depois de o DNS estar configurado: ver docs/dominio-github-pages.md.
const fs = require('fs');
const path = require('path');

// página: caminho depois do domínio ('' = raiz)
const PAGINAS = [['index.html', ''], ['consultores.html', 'consultores.html'], ['privacidade.html', 'privacidade.html']];

function validarDominio(entrada) {
  const d = String(entrada || '').trim().toLowerCase();
  if (!d) return { erro: 'Falta o domínio. Exemplo: node tools/trocar-dominio.js anabelarocha.pt' };
  if (/^[a-z]+:\/\//.test(d) || d.includes('/')) return { erro: 'Usar só o domínio, sem https:// nem barras: ' + d };
  if (d.startsWith('www.')) return { erro: 'Usar o domínio sem "www." (o endereço principal é ' + d.slice(4) + '): ' + d };
  if (!/^(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/.test(d)) return { erro: 'Domínio inválido: ' + d };
  return { dominio: d };
}

function ajustarPagina(html, url) {
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  // Tira o que este script já tinha posto, para poder correr-se mais do que uma vez.
  let s = html
    .replace(/^[ \t]*<link rel="canonical"[^>]*>\r?\n/gm, '')
    .replace(/^[ \t]*<meta property="og:url"[^>]*>\r?\n/gm, '');
  const depois = (re, linha) => {
    const m = s.match(re);
    if (!m) return false;
    const fimDaLinha = s.indexOf('\n', m.index) + 1;
    const indent = (s.slice(s.lastIndexOf('\n', m.index) + 1, m.index).match(/^[ \t]*/) || [''])[0];
    s = s.slice(0, fimDaLinha) + indent + linha + eol + s.slice(fimDaLinha);
    return true;
  };
  if (!depois(/<\/title>/, `<link rel="canonical" href="${url}" />`)) throw new Error('página sem <title>');
  depois(/<meta property="og:type"[^>]*>/, `<meta property="og:url" content="${url}" />`);
  return s;
}

function gerar(raiz, dominio) {
  const base = `https://${dominio}/`;
  const ficheiros = {};
  PAGINAS.forEach(([ficheiro, caminho]) => {
    ficheiros[ficheiro] = ajustarPagina(fs.readFileSync(path.join(raiz, ficheiro), 'utf8'), base + caminho);
  });
  ficheiros['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    PAGINAS.map(([, caminho]) => `  <url><loc>${base}${caminho}</loc></url>\n`).join('') + '</urlset>\n';
  ficheiros['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${base}sitemap.xml\n`;
  ficheiros['CNAME'] = dominio + '\n';
  return ficheiros;
}

function principal(argv) {
  let simular = false;
  let raiz = path.join(__dirname, '..'); // --raiz serve só para os testes
  const posicionais = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--simular') simular = true;
    else if (argv[i] === '--raiz') raiz = path.resolve(argv[++i] || '.');
    else posicionais.push(argv[i]);
  }
  const v = validarDominio(posicionais[0]);
  if (v.erro) { console.error(v.erro); return 1; }
  const novos = gerar(raiz, v.dominio);
  let mudados = 0;
  Object.entries(novos).forEach(([ficheiro, conteudo]) => {
    const caminho = path.join(raiz, ficheiro);
    const atual = fs.existsSync(caminho) ? fs.readFileSync(caminho, 'utf8') : null;
    if (atual === conteudo) { console.log('  igual    ' + ficheiro); return; }
    mudados++;
    console.log((simular ? '  mudaria  ' : '  escrito  ') + ficheiro + (atual === null ? ' (novo)' : ''));
    if (!simular) fs.writeFileSync(caminho, conteudo);
  });
  console.log(simular ? `\nSimulação: nada foi escrito (${mudados} ficheiros mudariam).` : `\nFeito: ${mudados} ficheiros alterados para https://${v.dominio}/`);
  return 0;
}

if (require.main === module) process.exit(principal(process.argv.slice(2)));
module.exports = { validarDominio, gerar, PAGINAS };
