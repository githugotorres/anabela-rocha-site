# Limpeza mensal dos pedidos (12 meses)

A política de privacidade diz que os dados são apagados 12 meses depois do pedido, salvo se a pessoa se tornar cliente. Este guia põe isso a funcionar sozinho: todos os meses, o script apaga da folha as linhas com mais de 12 meses, **exceto** as que tiverem o Estado **Cliente**.

Faz-se **com a Dra. Anabela ao lado**, na conta Google dela (é lá que estão a folha e o script). Tempo estimado: 15 minutos. Fazer **antes de 1 de janeiro de 2027**, que é a primeira data em que o acionador corre.

## Como funciona, em duas linhas

- A idade conta-se a partir da data do pedido (coluna "Data e hora"). Não há coluna de último contacto.
- Uma linha com Estado **Cliente** nunca é apagada. Por isso, quando um contacto se tornar cliente, a Dra. Anabela muda o Estado para **Cliente** (antes de passarem 12 meses).

## Passo 1. Colar o código novo

1. No terminal do projeto, copiar o código: `pbcopy < apps-script/Codigo.gs`
2. Abrir a folha `Site, pedidos de contacto` e o menu **Extensões > Apps Script**.
3. Clicar no código, Cmd+A, Delete (fica vazio) e colar com Cmd+V.
4. Guardar (Cmd+S).

## Passo 2. Atualizar a lista de Estado

1. Na barra de cima do editor, escolher a função **`atualizarListaEstado`** e carregar em **Executar**.
2. O Google pede autorização outra vez, porque o código novo também cria acionadores. A Dra. Anabela aceita, como no passo 4 do guia `docs/formulario-google-sheets.md` ("Avançadas" e depois "Aceder a… (não seguro)").
3. Confirmar: no **Registo de execução** aparece `Lista de Estado: Novo, Contactado, Reunião marcada, Cliente, Fechado.`
4. Na folha, separador `Pedidos`, clicar numa célula vazia da coluna Estado e ver que a lista já tem **Cliente**.

## Passo 3. Criar o acionador

1. Escolher a função **`criarAcionadorMensal`** e carregar em **Executar**.
2. Confirmar: o registo diz `Acionador criado: limparPedidosAntigos, no dia 1 de cada mês, entre as 03:00 e as 04:00.`
3. No menu da esquerda, abrir **Acionadores** (ícone do relógio). Tem de aparecer **um** acionador: função `limparPedidosAntigos`, "Baseado no tempo", mensal.

Se correr `criarAcionadorMensal` outra vez, não cria um segundo: substitui o que já existe.

## Passo 4. Publicar nova versão, sem mudar o URL

1. **Implementar > Gerir implementações**.
2. Clicar no **lápis** na implementação existente.
3. Em **Versão**, escolher **Nova versão** e carregar em **Implementar**.
4. **Não** usar "Nova implementação": isso criaria outro URL e obrigaria a mudar o `config.js`.
5. Confirmar que o URL é o mesmo: abri-lo no browser (o que está no `formEndpoint` do `config.js`). Tem de mostrar `{"ok":false,"error":"metodo"}`.

## Passo 5. Testar com linhas fictícias antigas

Para ter a certeza de que apaga o que deve e só isso, usam-se três linhas inventadas.

1. Na folha, separador `Pedidos`, escrever três linhas novas por baixo da última. Em cada uma, preencher só a **Data e hora** (coluna A), o **Estado** (coluna C, pela lista) e o **Nome completo** (coluna F):

   | Data e hora | Estado | Nome completo |
   |---|---|---|
   | `01/01/2025` | Novo | `TESTE antiga` |
   | `01/01/2025` | Cliente | `TESTE cliente antiga` |
   | a data de hoje | Novo | `TESTE recente` |

2. A data tem de ficar **alinhada à direita** na célula (é assim que se vê que o Google a reconheceu como data). Se ficar à esquerda é texto, e essa linha é ignorada.
3. No editor, correr **`verPedidosAntigos`** (só mostra, não apaga). O registo tem de dizer `Linhas que seriam apagadas: 1 (linhas N)`, em que N é a linha de `TESTE antiga`.
4. Correr **`limparPedidosAntigos`**. O registo tem de dizer `Linhas apagadas: 1.`
5. Na folha: `TESTE antiga` desapareceu. `TESTE cliente antiga` e `TESTE recente` continuam.
6. Apagar à mão as duas linhas que sobraram.

Se alguma coisa não bater certo, não avançar: dizer ao Hugo o que o registo mostrou.

## Depois de instalado

- O registo de cada limpeza fica em **Execuções** (menu da esquerda do editor). Só tem números (quantas linhas apagou), nunca dados de pessoas.
- Se a folha estiver ocupada no momento em que o acionador corre, a limpeza fica para o mês seguinte (o registo diz `Limpeza adiada`).
- Para parar a limpeza: **Acionadores**, três pontos no acionador, **Eliminar acionador**.
- Para mudar o prazo, alterar `MESES_CONSERVACAO` no topo do `Codigo.gs`, publicar nova versão (passo 4) e atualizar a política de privacidade.

## O que o script não faz

- **Emails de aviso.** Cada pedido gera um email para `anabelarocha-46953p@adv.oa.pt` com o nome, o tipo de contacto e a ligação para a folha. Esses emails estão numa caixa que o script não alcança. Convém a Dra. Anabela apagar à mão os avisos com mais de 12 meses, por exemplo uma vez por ano (pesquisar por "Novo pedido de contacto pelo site").
- **Pedidos sem data válida na coluna A** ficam sempre. O registo conta-os (`Ignoradas por não terem data válida`), para se ver se há algum.
