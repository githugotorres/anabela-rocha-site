# Ligar o domínio anabelarocha.pt

**Estado:** o código está pronto. Falta comprar o domínio e fazer os passos abaixo, pela ordem. A troca no código é um só comando (`tools/trocar-dominio.js`), testado, que se pode simular antes de aplicar. Os valores de DNS são os habituais do GitHub Pages: confirmar na documentação atual do GitHub ("Managing a custom domain for your GitHub Pages site") antes de os usar.

Última verificação: a 10/12/2026 o `anabelarocha.pt` não resolvia em lado nenhum (NXDOMAIN). Isso não prova que esteja livre: quem o confirma é o registador, na pesquisa de disponibilidade.

## Passo 0. Antes de comprar (decisões)

- **Titular do domínio: a Dra. Anabela**, com o email e os dados dela. O domínio é da marca dela, e quem é titular manda no domínio. Não registar em nome do Hugo.
- O Hugo deve ter acesso técnico (para mudar o DNS), mas a conta do registador é da Dra. Anabela. Ligar a **verificação em dois passos** nessa conta e a **renovação automática** (um domínio que expira deixa o site e, se for o caso, os emails sem funcionar).
- Os domínios `.pt` são registados através de registadores acreditados. Os requisitos para o titular (por exemplo, NIF) variam: confirmar com o registador escolhido, no momento da compra.
- O endereço principal é `anabelarocha.pt` (sem `www`). O `www.anabelarocha.pt` passa a reencaminhar para ele.
- Os emails continuam em `adv.oa.pt`. Comprar este domínio não altera nada nos emails.

## Passo 1. Verificar o domínio no GitHub (evita que outra pessoa o reclame)

1. No GitHub, na conta que aloja o site: **Settings** (da conta, não do repositório) > **Pages** > **Add a domain**.
2. Escrever `anabelarocha.pt`. O GitHub mostra um registo **TXT** (nome e valor).
3. Criar esse registo TXT no DNS do registador (passo seguinte) e carregar em **Verify**.

## Passo 2. DNS, no registador

- Domínio raiz `anabelarocha.pt`, registos **A** para:
  `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- Opcional (IPv6), registos **AAAA** para:
  `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
- `www.anabelarocha.pt`: registo **CNAME** para `githugotorres.github.io`
- O registo **TXT** do passo 1.
- Apagar registos A, AAAA ou CNAME antigos que apontem para outro sítio (o registador pode criar alguns por defeito, por exemplo para uma página de "domínio estacionado").

Esperar que o DNS propague (de minutos a algumas horas). Verificar no terminal:

```bash
dig +short A anabelarocha.pt          # tem de mostrar os 4 endereços 185.199.x.153
dig +short CNAME www.anabelarocha.pt  # tem de mostrar githugotorres.github.io.
```

**Só passar ao passo 3 quando o `dig` mostrar isto.** Se o `CNAME` ficar no repositório antes de o DNS estar certo, o endereço antigo do site passa a reencaminhar para um domínio que ainda não funciona.

## Passo 3. Trocar o domínio no código (um comando)

No terminal, na pasta do projeto:

```bash
node tools/trocar-dominio.js anabelarocha.pt --simular   # só mostra o que mudaria
node tools/trocar-dominio.js anabelarocha.pt             # aplica
node tools/trocar-dominio.test.js                        # (opcional) volta a testar o comando
git diff                                                 # rever
```

O que o comando faz, e só isto:
- cria o ficheiro `CNAME` com `anabelarocha.pt`;
- põe o `sitemap.xml` com os três endereços novos (sem o aviso de "endereço provisório");
- cria o `robots.txt`, a apontar para o sitemap novo;
- acrescenta em cada página a ligação `canonical` e, nas páginas com Open Graph (início e consultores), o `og:url`.

Não toca no `config.js` nem no script do Google: o URL `/exec` é absoluto e o formulário funciona a partir de qualquer endereço do site. Pode correr-se outra vez sem duplicar nada, e também serve para mudar de domínio mais tarde.

Depois: commit e push.

## Passo 4. Ativar o domínio no GitHub

1. Repositório `githugotorres/anabela-rocha-site` > **Settings > Pages**.
2. Em **Custom domain**, ver se aparece `anabelarocha.pt` (vem do ficheiro `CNAME`). Se estiver vazio, escrever o domínio e guardar.
3. Esperar por **DNS check successful** (pode demorar até 24 horas) e ligar **Enforce HTTPS**.
4. Se o GitHub fizer um commit seu (por exemplo, a atualizar o `CNAME`), correr `git pull` antes do próximo push.

## Passo 5. Verificar o site no novo endereço

```bash
curl -sI https://anabelarocha.pt | head -1                 # HTTP/2 200
curl -sI http://anabelarocha.pt | grep -i location         # redireciona para https
curl -sI https://www.anabelarocha.pt | grep -i location    # redireciona para https://anabelarocha.pt/
curl -s https://anabelarocha.pt/sitemap.xml | head -4      # endereços novos
curl -s https://anabelarocha.pt | grep canonical           # https://anabelarocha.pt/
```

E no browser, em `https://anabelarocha.pt`:
- as 3 páginas abrem, sem aviso de segurança;
- um envio de teste em **cada** formulário aparece na folha (e apagar as linhas de teste depois);
- o endereço antigo (`githugotorres.github.io/anabela-rocha-site/`) reencaminha para o novo.

## Se algo correr mal

- Fazer `git revert` do commit do passo 3 e push, e em **Settings > Pages** limpar o **Custom domain**. O site volta ao endereço do GitHub.
- Se o problema for só o DNS, não mexer no código: esperar pela propagação e voltar a correr os `dig`.

## Depois do domínio

- Opcional: registar o site no Google Search Console e submeter o `sitemap.xml`.
- **Perfil da Empresa no Google (Google Business Profile)** da Dra. Anabela: fora do código. Só depois de existir (e de a Dra. Anabela confirmar as regras da Ordem) faz sentido ativar a secção Opiniões (`docs/ativar-opinioes-parcerias.md`).
- Se for criada uma imagem de partilha, acrescentar `og:image` com endereço absoluto.
