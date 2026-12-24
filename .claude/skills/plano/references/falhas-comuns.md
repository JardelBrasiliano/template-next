# Falhas que mais escapam

Vieram das revisões e dos relatórios de um projeto feito com este template, que já tinha plano e testes.
Para cada linha que a spec pode ter, decida no plano e ponha em "Foco de revisão", com o nome do teste. Não
se aplica? Não cite.

| A spec tem | O que escapa | Decida |
| --- | --- | --- |
| botão que grava | entre o sucesso e a troca de página ele volta a ficar ativo, e o segundo clique grava de novo | ocupado com `isPending \|\| isSuccess` |
| gravação ou busca que pode falhar | sem internet o TanStack Query pausa: a tela fica em "Salvando", a mensagem não aparece e o envio sai sozinho depois | `networkMode: 'always'`, e teste com `onlineManager.setOnline(false)` |
| formulário de edição | abre com o valor velho do cache, ou uma busca repetida apaga o que foi digitado | esperar só a primeira busca, e não desmontar o formulário depois |
| busca ou filtro | "nada cadastrado" e "nada com esse filtro" saem com o mesmo texto | os dois textos |
| mensagem de falha | a spec não traz o texto, e quem executa inventa | o texto exato, com o que fazer |
| envio de arquivo | a rede cai depois de gravar, e a limpeza apaga o arquivo que valeu | o que fica guardado em cada queda |
| item que outra pessoa pode remover | a tela avisa, e a lista segue mostrando o item | invalidar também nesse erro |
| modal, ou item que some | o foco do teclado se perde | para onde o foco vai |
| número calculado | a tela refaz a conta | a função e o arquivo dela |
| design | letra e tamanho escolhidos pelo nome do token | fonte e tamanho do título e do número maior, conferidos na imagem |
| token, componente ou regra nova | `DS_REFERENCE.md` ou o documento fica para trás | o arquivo em `Altera` da mesma tarefa |
