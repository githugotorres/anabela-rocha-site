# Ligar o domínio anabelarocha.pt (a fazer no fim)

**Não está feito.** Isto fica para o fim, depois de a Dra. Anabela aprovar o site, e é uma tarefa fora do código (GitHub e fornecedor do domínio). Os valores de DNS abaixo são os habituais do GitHub Pages: confirmar na documentação atual do GitHub ("Managing a custom domain for your GitHub Pages site") antes de os usar.

## No GitHub
1. Repositório `githugotorres/anabela-rocha-site` > **Settings > Pages**.
2. Em **Custom domain**, escrever `anabelarocha.pt` e guardar. O GitHub cria um ficheiro `CNAME` na raiz do repositório (se não criar, criar à mão um ficheiro `CNAME` com uma só linha: `anabelarocha.pt`).
3. Esperar que o GitHub valide o DNS (pode demorar até 24 horas) e ligar **Enforce HTTPS**.
4. Boa prática: em **Settings > Pages**, verificar o domínio (Verify domain), para que mais ninguém o possa reclamar.

## No fornecedor do domínio (DNS)
- Domínio raiz `anabelarocha.pt`, registos **A** para:
  `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- Opcional (IPv6), registos **AAAA** para:
  `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
- `www.anabelarocha.pt`: registo **CNAME** para `githugotorres.github.io`
- Apagar registos A/AAAA/CNAME antigos que apontem para outro sítio.

## No código (depois de o domínio funcionar)
- `sitemap.xml`: trocar `https://githugotorres.github.io/anabela-rocha-site/` por `https://anabelarocha.pt/` nos três endereços.
- Acrescentar, em cada página, `<link rel="canonical" href="https://anabelarocha.pt/...">` e `og:url`.
- Se for criada uma imagem de partilha, acrescentar `og:image` com endereço absoluto.
- Rever os atalhos: o site usa endereços relativos, por isso não deve haver mais nada a mudar.

## Perfil profissional no Google
Também fora do código: criar o Perfil da Empresa (Google Business Profile) da Dra. Anabela. É só depois de existir (e de a Dra. Anabela confirmar as regras da Ordem) que faz sentido ativar a secção Opiniões (`docs/ativar-opinioes-parcerias.md`).
