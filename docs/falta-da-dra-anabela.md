# Falta da Dra. Anabela

Lista do que depende de decisões ou de informação da Dra. Anabela. **Nada disto aparece no site público.** Vai sendo atualizada a cada etapa.

## Política de privacidade (aprovada pela Dra. Anabela em 10/12/2026)
- [x] **Texto aprovado** pela Dra. Anabela em 10/12/2026. A página já não tem `noindex` e mostra a data da última atualização (10 de dezembro de 2026).
- [x] **Fundamento jurídico:** responder ao pedido de contacto feito pela própria pessoa, antes de qualquer contrato (artigo 6.º, n.º 1, alínea b) do RGPD). A caixa do formulário confirma que a pessoa leu a política.
- [x] **Prazo de conservação:** 12 meses depois do pedido, salvo se a pessoa se tornar cliente (nesse caso, regras de conservação dos processos do escritório).
- [x] **Quem tem acesso:** a Dra. Anabela e o responsável técnico pela manutenção do site. Consta da política.
- [x] **Prazo de resposta** a pedidos de exercício de direitos: um mês, prorrogável nos termos do RGPD.
- [x] **Alojamento do site (GitHub Pages):** texto mantido, aprovado com a política.
- [ ] **Instalar a limpeza mensal na conta da Dra. Anabela**, seguindo `docs/limpeza-mensal.md` (antes de 1 de janeiro de 2027). O código está pronto e testado; falta pô-lo a correr na conta dela.
- [ ] **Apagar à mão os emails de aviso** com mais de 12 meses na caixa `adv.oa.pt` (o script não os alcança), por exemplo uma vez por ano.
- [ ] **Tipo de conta Google** (pessoal ou Google Workspace), condições em que a Google trata os dados e se há transferência para fora da União Europeia. Confirmar também qual o fornecedor do serviço de email do endereço adv.oa.pt.
- [ ] **Identificação adicional** do responsável (cédula profissional, NIF), se quiser que conste.

## Conteúdo do site
- [x] **Livro de Reclamações:** a Dra. Anabela confirmou (10/12/2026) que não se aplica a advogados. Não consta nada no site.
- [ ] **Opiniões:** só ativar se as regras de publicidade dos advogados (Estatuto da Ordem dos Advogados) o permitirem. Precisa de confirmação dela e do perfil Google com avaliações reais.
- [ ] **Parcerias:** só ativar com parceiros reais e autorizados por escrito, e se as regras da Ordem o permitirem.
- [ ] **Frases do site a rever** (podem soar a autoelogio ou promessa; não foram reescritas): "Aconselhamento jurídico de elevada exigência"; "O rigor jurídico ao serviço do essencial"; "Competência transversal"; "O detalhe muda tudo"; "Seriedade que se sente"; "apoio jurídico e fiscal especializado" (convém ver se "especializado" é compatível com as regras da Ordem); "intervenção especializada"; "atenção genuína às pessoas"; "Direito com critério. Relações com futuro."
- [ ] Confirmar o parágrafo "O seu trabalho é acompanhar o negócio. O meu é ajudá-lo…" na página de consultores.

## Domínio
- [ ] **Comprar `anabelarocha.pt`**, com a Dra. Anabela como titular (ainda não está registado). Depois seguir `docs/dominio-github-pages.md`: o código está pronto e a troca é o comando `node tools/trocar-dominio.js anabelarocha.pt`.

## Notas da reunião
- [ ] Nas notas da reunião estava "corrigir email e pôr telemóvel", mas o site já tem os contactos certos. Confirmar a que se referia.

## Imagens
- [ ] **`aperto-de-mao.jpg` (fotografia do aperto de mão)** foi **retirada do site** até haver licença de uso comercial. Origem desconhecida (sem metadados, entrou no repositório a 10/11/2026 sem fonte nem licença). Ou se encontra o comprovativo da licença (e se guarda), ou se escolhe outra fotografia, de preferência própria. A secção "Presença e critério" está composta sem foto. A cópia está em `~/Documents/anabela-rocha-originais/sem-licenca/`.
- [ ] **Fotografias e vídeos da sessão de 14/09/2026:** os originais identificam, nos metadados, quem fotografou (o nome não consta aqui, está nos ficheiros guardados à parte). Confirmar que a Dra. Anabela tem autorização para os usar no site e guardar esse registo.
- [x] **Histórico do Git:** resolvido a 10/12/2026. O repositório foi recomeçado do zero (commit inicial `4fedebf`) e os commits antigos que tinham os originais (`a2dcdfb` e `93b58cb`) já não existem no GitHub. O histórico atual só tem as versões otimizadas e sem metadados que estão publicadas. Já não há nada a limpar.

## Logótipos
- [ ] Os ficheiros `logo-preto.png` e `logo-branco.png` têm a palavra "ADVOGADA" desenhada na imagem. Já **não estão no projeto** (não eram usados); estão em `~/Documents/anabela-rocha-originais/sem-uso/`. Se forem precisos noutros materiais, a versão nova tem de ser feita pela Dra. Anabela ou pelo Hugo.

## Formulário
- [ ] Criar a folha e publicar o script na conta dela, seguindo `docs/formulario-google-sheets.md`. Só depois disso os formulários aparecem no site.
- [ ] Verificação em dois passos ligada na conta Google dela.
