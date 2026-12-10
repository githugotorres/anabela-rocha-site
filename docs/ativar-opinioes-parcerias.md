# Ativar Opiniões e Parcerias

As duas secções estão prontas em `index.html`, mas **escondidas** (atributo `hidden`), bem como as suas entradas no menu. Não aparecem no site, não entram nos leitores de ecrã e não têm nenhum conteúdo de exemplo.

**Só ativar depois de a Dra. Anabela confirmar por escrito.** As regras de publicidade dos advogados (Estatuto da Ordem dos Advogados e regulamentos associados) podem limitar:
- a publicação de opiniões de clientes (testemunhos, avaliações, mesmo vindas do Google);
- o destaque de parceiros e a utilização dos seus nomes e logótipos.

O Hugo não é jurista: a decisão sobre se pode ativar é dela (ou do conselho de deontologia da Ordem).

## Opiniões
1. Quando o perfil Google da Dra. Anabela existir e tiver avaliações, copiar cada uma **tal como está**, com autorização de quem a escreveu, para um `<li class="review">` dentro de `data-review-list` (modelo no comentário do HTML). Nunca escrever, editar ou "melhorar" uma opinião.
2. Acrescentar a ligação "Ver todas as opiniões no Google" (modelo no comentário) com o URL do perfil.
3. Tirar o atributo `hidden` da secção `id="opinioes"` e da entrada `<a href="#opinioes" hidden>` no menu (nas 3 páginas: `index.html`, `consultores.html`, `privacidade.html`).
4. Pôr o número da secção no `section-label` (a numeração atual é 01 a 05) e rever a ordem do menu.

## Parcerias
1. Para cada parceiro **autorizado por escrito** (uso do nome e do logótipo), pôr o logótipo em `assets/parceiros/` (SVG ou PNG otimizado, com licença/autorização guardada) e acrescentar um `<li class="partner">` em `data-partner-list` (modelo no comentário).
2. Tirar o atributo `hidden` da secção `id="parcerias"` e da entrada `<a href="#parcerias" hidden>` no menu (nas 3 páginas).
3. Verificar o texto alternativo, os links e a ordem do menu.

## Depois de ativar
Correr de novo o verificador de links e o axe, e atualizar o `sitemap.xml` se houver páginas novas.
