# Relatório final

## O que foi feito
**Etapa 1.** Título e Open Graph sem "Advocacia". Menu e ligações verificados (zero ligações partidas). Notas internas e TODO passaram a comentários. LinkedIn com ícone SVG no rodapé e nos contactos. Não existiam coordenadas, JSON-LD nem sitemap.
**Etapa 2.** Marca d'água AR fixa, por trás do conteúdo, a 4% (3% no telemóvel), com a mesma imagem de 15 KB.
**Etapa 3.** Página `consultores.html` (conteúdo, o que se oferece, formulário de pedido de reunião), secção resumida no início, menu, rodapé e `sitemap.xml`.
**Etapa 4.** Script `apps-script/Codigo.gs` com validação no servidor, proteção de fórmulas, honeypot, limite por minuto, email só com nome, tipo e ligação, colunas Origem e Estado. 132 testes num servidor simulado (ataques e limpeza mensal). Guia em `docs/formulario-google-sheets.md`. Comparativo com a Climiana em `docs/climiana-problemas.md`.
**Etapa 5.** Opiniões e Parcerias preparadas e escondidas (`docs/ativar-opinioes-parcerias.md`). Caixa de contactos no lugar do erro; formulários escondidos enquanto não houver endereço de envio.
**Etapa 6.** Política de privacidade aprovada pela Dra. Anabela em 10/12/2026 (fundamento, conservação de 12 meses, acessos, prazo de resposta), sem `noindex` e com data de atualização. Os dois formulários passaram a pedir só "Li a política de privacidade." Pontos ainda em aberto em `docs/falta-da-dra-anabela.md`.
**Etapa 8.** Formulários ligados ao Web App do Apps Script (`config.js`) e testados no site publicado. Limpeza mensal dos pedidos com mais de 12 meses, salvo Estado Cliente (`docs/limpeza-mensal.md`), por instalar na conta da Dra. Anabela.
**Etapa 7.** Contraste (axe a zero), Lighthouse, imagens, verificação final.

## Verificação
- **axe:** 0 violações nas 3 páginas, em computador e telemóvel.
- **Lighthouse (acessibilidade / boas práticas / SEO):** 100 / 100 / 100 em todas, exceto SEO 63 na política de privacidade, medido quando a página ainda tinha `noindex`. Esse `noindex` foi retirado a 10/12/2026 (política aprovada); o SEO da política não foi medido outra vez depois disso.
- **Desempenho:** início 100 (computador) e 99 (telemóvel, LCP 2,3 s: a fotografia do topo aparece logo, sem animação de entrada, e há uma versão mais leve para telemóvel); consultores e política 100.
- **CLS:** 0 em todas (resolvido com pré-carregamento dos tipos de letra).
- **Consola:** 0 erros nas 3 páginas, nos dois formatos.
- **Ligações internas:** zero partidas. **TODO ou rascunho visíveis:** nenhum.

## Imagens do site e origem
| Ficheiro | Uso | Origem |
|---|---|---|
| `assets/photos/web/anabela-escritorio.jpg` (+ `-540`), `anabela-carrossel-33.jpg` (+ `-540`), `anabela-estudio.jpg` | topo, capas de vídeo | Versões otimizadas, **sem metadados**, de fotografias Nikon D7500 de 14/09/2026. Os originais identificam a fotógrafa nos metadados (o nome não consta aqui). Falta confirmar a autorização de uso. |
| `assets/video/web/*.mp4` (3) | Presença e Escritório | Versões otimizadas de vídeos de 14/09/2026, sem metadados pessoais nem localização. Falta confirmar a autorização. |
| ~~`aperto-de-mao.jpg`~~ | **retirada do site** | Origem desconhecida e sem licença comprovada. Cópia em `~/Documents/anabela-rocha-originais/sem-licenca/`. |
| `assets/monograma-ar*.png` | logótipo, marca d'água | Monograma da Dra. Anabela. |
| `assets/fonts/*.woff2` | tipos de letra | DM Sans e DM Serif Display (Open Font License), servidos localmente. |

Ficheiros que **não eram usados** no site (`hero-anabela.jpg`, `perfil-anabela.jpg`, `logo-preto.png` e `logo-branco.png`, estes dois com "ADVOGADA" desenhado) saíram do projeto e estão em `~/Documents/anabela-rocha-originais/sem-uso/`.

Não há imagens geradas por IA no site.

## Metadados e originais
- **GPS:** nenhuma imagem nem vídeo tinha GPS ou localização.
- **Dados pessoais:** os 5 originais fotográficos tinham o nome da fotógrafa, a câmara, o programa de edição e XMP. As versões publicadas em `web/` já não tinham nada; limpei também os 3 vídeos publicados (identificador de software).
- **Originais retirados do repositório** (5 fotografias, 3 vídeos, 33 MB, mais `aperto-de-mao.jpg`) e guardados em `~/Documents/anabela-rocha-originais/` (cópias verificadas por checksum).
- **Histórico do Git:** **continua a ter todos esses ficheiros** (o pacote do repositório tem 32 MB; as versões vêm dos commits a2dcdfb e 93b58cb). Sendo o repositório **público**, qualquer pessoa pode descarregá-los do histórico. Limpar implica reescrever o histórico (git filter-repo ou BFG), o que muda o identificador de todos os commits, obriga a um push forçado, e quem tiver um clone ou fork continua a ter os ficheiros. O GitHub guarda cópias em cache e referências durante algum tempo, pelo que para os apagar de vez é preciso pedir ao suporte do GitHub. Não fiz esta limpeza porque é irreversível e muda o repositório todo.

## O que só se pode fazer fora do código
- ~~Criar a folha e publicar o script na conta Google da Dra. Anabela~~ (feito a 10/12/2026, `docs/formulario-google-sheets.md`). Falta instalar a limpeza mensal (`docs/limpeza-mensal.md`) e apagar à mão os emails de aviso com mais de 12 meses.
- Comprar e ligar o domínio anabelarocha.pt (`docs/dominio-github-pages.md`). A troca no código está preparada e testada (`tools/trocar-dominio.js`); falta o registo do domínio (titular: a Dra. Anabela) e o DNS.
- Criar o perfil profissional no Google (só depois faz sentido a secção Opiniões).
- Confirmar as regras de publicidade dos advogados (Estatuto da Ordem dos Advogados) antes de ativar Opiniões e Parcerias.
- Guardar licenças e autorizações das fotografias, dos vídeos e da imagem do aperto de mão.

## Falta da Dra. Anabela
Ver `docs/falta-da-dra-anabela.md`.
