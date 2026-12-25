# Roteiro de segurança antes da `main`

A pergunta é uma só: alguém de fora, ou uma conta comum, consegue ler, mudar ou gastar o que não é dela?
Estilo, critério de aceite e desempenho ficam de fora.

1. Rode o comando do pedido. Ele lista os arquivos por tipo e diz se é para ler o diff ou o arquivo
   inteiro. No diff, abra também o que decide o achado: quem chama e quem protege.
2. Cheque só os tipos que apareceram. Rota de webhook segue também a linha de pagamento:

| Tipo | Checar |
| --- | --- |
| rota | o servidor exige login? A entrada passa por schema? O id que vem do pedido é da conta logada? Página logada nova está protegida no `src/proxy.ts`? |
| login | a identidade vem de token validado no servidor? O endereço de retorno só aceita caminho do próprio site? O erro esconde se o e-mail existe? |
| pagamento | a assinatura do webhook é conferida antes de gravar? O mesmo evento duas vezes credita uma só? Preço e plano vêm do servidor? Quem libera o acesso é o webhook, e não a página de retorno? |
| variável | nenhum segredo com `NEXT_PUBLIC_`, na resposta ou no log? A CSP ganhou só a origem necessária? |
| servidor | módulo com segredo tem `server-only`? A resposta leva só os campos usados? HTML inserido à mão vem de fonte fixa? |
| pacote novo | é o pacote conhecido, e não um de nome parecido? |
| banco | leia `doc/tecnico/rls-e-permissoes.md`. Toda tabela com RLS e uma policy por operação? O `with check` confere o dono da linha citada? O `grant` é só das colunas certas? Função `security definer` lê `auth.uid()`? Bucket privado? <!-- linha:supabase --> |

3. O código chama serviço cobrado por uso (IA, e-mail, SMS, mapa)? Confira login, limite por conta e
   tamanho máximo da entrada.

Cada achado diz quem ataca, o que envia e o que consegue. Sem esse caminho confirmado no código, vai em
"A conferir". Dado de outra conta, acesso pago de graça e gasto sem limite são **Crítico**.

Painel da hospedagem, WAF e configuração do serviço de login não aparecem no código. Não afirme nada
sobre eles.
