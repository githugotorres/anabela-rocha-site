# Recolha de pedidos: folha Google, script e email

Este guia explica, passo a passo, como pôr a funcionar o envio dos dois formulários do site (consulta e consultores). Foi escrito para o Hugo fazer **com a Dra. Anabela ao lado**, no computador dela, porque a folha e o script têm de ficar **na conta Google dela** (ela é a responsável pelos dados dos clientes).

Tempo estimado: 20 a 30 minutos.

## O que vai acontecer, em resumo

1. Cada pedido enviado pelo site chega a um pequeno programa (o "script"), que corre na conta Google da Dra. Anabela.
2. O script confere os dados. Se estiverem bem, escreve uma linha numa folha (Google Sheets) e envia um email à Dra. Anabela.
3. O email **não** traz o texto do pedido. Traz só o nome, o tipo de contacto e uma ligação para a folha. Assim os dados ficam todos num só sítio, protegido pela conta dela.

## Duas coisas que não se podem confundir

| | Quem pode | Como está definido |
|---|---|---|
| **Enviar um pedido pelo site** | Qualquer pessoa (é um site público) | Na publicação do script: "Quem tem acesso: Qualquer pessoa" |
| **Ver a folha com os pedidos** | Só a Dra. Anabela e o Hugo | Na partilha da folha: "Acesso geral: Restrito" + duas pessoas |

"Qualquer pessoa" no script quer dizer apenas: qualquer pessoa pode **entregar** um pedido, como quem mete uma carta numa caixa do correio. Quem entrega não consegue ler o que está na caixa, nem as cartas dos outros. Ler a folha é uma coisa completamente separada, e só se consegue com sessão iniciada numa das duas contas autorizadas.

Por isso, o passo "Qualquer pessoa" **não** torna a folha pública. Mas é preciso confirmar a partilha da folha no passo 2.

## Passo 1. Criar a folha (na conta da Dra. Anabela)

1. A Dra. Anabela inicia sessão na conta Google dela.
2. Abrir [sheets.google.com](https://sheets.google.com) e criar uma folha em branco.
3. Dar-lhe o nome `Site, pedidos de contacto`.
4. Não é preciso criar colunas nem separadores: o script cria tudo sozinho no primeiro pedido (separador `Pedidos`, com as colunas Data e hora, Origem, Estado, Tipo de contacto, Área, Nome completo, Agência, Email, Telemóvel, Imóvel ou processo, Dias preferidos, Período do dia, Assunto, Consentimento, Teste).

## Passo 2. Partilhar a folha só com duas pessoas

1. Na folha, carregar em **Partilhar** (canto superior direito).
2. Em **Adicionar pessoas**, escrever o email Google do Hugo, escolher **Editor** e **Enviar**.
3. Em **Acesso geral**, confirmar que diz **Restrito** ("Só as pessoas com acesso podem abrir com este link"). Se disser "Qualquer pessoa com o link", mudar para Restrito.
4. Confirmar que a lista de pessoas tem **só duas**: a Dra. Anabela (proprietária) e o Hugo (editor).
5. Nunca usar **Ficheiro > Partilhar > Publicar na Web** nesta folha.

Nota: quem é editor da folha também consegue abrir o script e ver o código e as publicações. É por isso que só há duas pessoas. Se um dia o Hugo deixar de precisar de acesso, a Dra. Anabela remove-o na mesma janela de Partilhar.

## Passo 3. Colar o script

1. Na folha: menu **Extensões > Apps Script**. Abre-se uma janela nova com um editor.
2. Apagar todo o código que lá estiver.
3. Abrir o ficheiro `apps-script/Codigo.gs` deste projeto, copiar **tudo** e colar no editor.
4. Carregar no ícone da disquete (Guardar). Dar um nome ao projeto, por exemplo `Pedidos do site`.

O script **não tem chaves nem segredos** e não leva o ID da folha: usa a folha a que está ligado. Por isso o ficheiro pode estar no GitHub sem problema.

## Passo 4. Autorizar e testar

1. No editor, na barra de cima, escolher a função **`testarFormulario`** e carregar em **Executar**.
2. O Google vai pedir autorização (ler e escrever na folha, enviar emails). A Dra. Anabela aceita. Se aparecer "O Google não validou esta aplicação", é normal porque o script é dela e não está na loja: escolher **Avançadas** e depois **Aceder a Pedidos do site (não seguro)**.
3. Confirmar três coisas:
   - Na folha apareceu o separador `Pedidos`, com **uma** linha em que a coluna "Teste" diz `TESTE`, o Estado é `Novo` e a coluna Estado tem uma lista (Novo, Contactado, Reunião marcada, Cliente, Fechado).
   - Chegou um email a anabelarocha-46953p@adv.oa.pt com `[TESTE]` no assunto, com o nome, o tipo de contacto e a ligação para a folha, **sem** o texto do pedido (ver também o spam).
   - No editor, em **Registo de execução**, aparece `Linhas criadas: 1 (deve ser 1)`.
4. Apagar a linha de teste.

## Passo 5. Publicar como Aplicação Web

1. No editor: **Implementar > Nova implementação**.
2. Na roda dentada, escolher o tipo **Aplicação Web**.
3. Preencher:
   - **Descrição:** `Pedidos do site`
   - **Executar como:** `Eu` (a conta da Dra. Anabela)
   - **Quem tem acesso:** `Qualquer pessoa`
4. Carregar em **Implementar** e **copiar o URL da aplicação Web**. Termina em `/exec`.

Porque é que é "Eu" e "Qualquer pessoa": "Executar como Eu" faz com que o script escreva na folha **com a permissão da Dra. Anabela**, sem quem envia precisar de ter acesso a nada. "Qualquer pessoa" só permite entregar o pedido (passo "Duas coisas que não se podem confundir").

O URL `/exec` não é um segredo e vai ficar visível no site, porque o browser de quem preenche o formulário precisa dele. Não dá acesso à folha. Se alguma vez for abusado, cria-se uma nova implementação e troca-se o URL (ver "Se alguém abusar do formulário", mais abaixo).

## Passo 6. Ligar o site

1. No ficheiro `config.js` do projeto, colar o URL em `formEndpoint`:

   ```js
   window.SITE_CONFIG = {
     formEndpoint: 'https://script.google.com/macros/s/.../exec',
   };
   ```
2. Guardar, fazer commit e push (o GitHub Pages publica a alteração).
3. No site publicado, enviar um pedido de teste em **cada** um dos dois formulários (consulta e consultores), com dados fictícios (nome `TESTE`, email `teste@example.com`). Confirmar a linha na folha (Origem "Página inicial" e "Consultores") e o email. Apagar as linhas de teste.

## Passo 7. Verificações de segurança (2 minutos)

Fazer **antes** de começar a usar o site a sério:

- [ ] Abrir o link da folha numa **janela anónima** do browser: tem de pedir sessão ou dizer "Precisa de acesso". Se abrir a folha, a partilha está mal: voltar ao passo 2.
- [ ] Colar o URL `/exec` no browser: tem de mostrar `{"ok":false,"error":"metodo"}` e nenhum dado.
- [ ] Em **Partilhar** na folha: só duas pessoas e "Restrito".
- [ ] A conta Google da Dra. Anabela tem verificação em dois passos ligada (Conta Google > Segurança). A folha é tão segura quanto a conta.

## O que o script faz para se proteger

Todas estas proteções estão no servidor (no script), não dependem do site. Cada uma tem um teste de ataque em `apps-script/testes/simulador.test.js` (ver a secção seguinte).

- **Validação de todos os campos:** tamanho máximo de cada campo, formato do email e do telemóvel, valores só das listas permitidas, consentimento obrigatório. Campos grandes demais são recusados, não cortados.
- **Fórmulas:** o texto é sempre guardado como texto. Se começar por `=`, `+`, `-` ou `@`, fica com uma plica à frente, que também protege se a folha for exportada para Excel. Um nome como `=IMPORTXML(...)` não faz nada.
- **Honeypot:** um campo escondido que só os robôs preenchem. Se vier preenchido, o script responde "ok" mas não guarda nem envia nada.
- **Limite por minuto:** no máximo 6 pedidos por minuto no total e 2 por minuto do mesmo email. Isto protege a quota de emails e a folha de serem inundadas.
- **Email sem conteúdo:** só nome, tipo de contacto e ligação.
- **Sem segredos no GitHub:** o script não tem chaves e o ID da folha não está no código. O teste procura isto no repositório inteiro.

Limitação honesta: o Apps Script não mostra o endereço IP de quem envia, por isso o limite é global. Um atacante determinado pode usar os 6 pedidos por minuto e bloquear momentaneamente pedidos legítimos. Para um site deste tipo é um risco baixo. Os valores estão no topo do `Codigo.gs` (`MAX_POR_MINUTO`).

## Testar o script sem Google (para o Hugo)

```bash
node apps-script/testes/simulador.test.js
```

Corre o script contra uma folha, um email, uma cache e bloqueios simulados. Não usa contas nem envia nada. Tem de mostrar `132/132 testes passaram`. Correr sempre que se mexer no `Codigo.gs`.

## Usar a folha no dia a dia

- Cada pedido novo chega com Estado **Novo**. A Dra. Anabela muda para **Contactado**, **Reunião marcada**, **Cliente** ou **Fechado** na lista da coluna.
- Quando um contacto se tornar cliente, mudar o Estado para **Cliente** antes de passarem 12 meses. As linhas com Estado Cliente nunca são apagadas pela limpeza mensal; todas as outras são apagadas 12 meses depois do pedido (ver `docs/limpeza-mensal.md`).
- A coluna **Origem** diz de que formulário veio (Página inicial ou Consultores).
- Linhas de teste: coluna "Teste" com `TESTE`. Podem ser apagadas.

## Alterar o script mais tarde

Depois de mudar o código no editor: **Implementar > Gerir implementações**, lápis na implementação existente, **Versão: Nova versão**, **Implementar**. Assim o URL mantém-se. "Nova implementação" cria um URL diferente que obrigaria a mudar o `config.js`.

## Se alguém abusar do formulário

1. No editor: **Implementar > Gerir implementações** e arquivar a implementação atual.
2. Criar uma **Nova implementação** (passo 5) e colar o novo URL no `config.js`.
3. O URL antigo deixa de funcionar.

## Limites e conservação

- O Google limita os emails enviados por Apps Script por dia (cerca de 100 em contas gratuitas, mais em Google Workspace). Para o volume de um site de advogada não deve ser problema; o limite por minuto ajuda a não gastar a quota com spam. Confirmar a quota atual na documentação do Google.
- Se o email falhar, o pedido fica na mesma guardado na folha.
- O prazo de conservação é de 12 meses depois do pedido, salvo se a pessoa se tornar cliente (política de privacidade, ponto 5). A limpeza mensal da folha está em `docs/limpeza-mensal.md`; instalá-la depois de o formulário estar a funcionar. Os emails de aviso têm de ser apagados à mão (explicado nesse guia).
