# Quando parar

Pare na hora, sem tentar um atalho, quando:

| Condição | O que levar ao dono |
| --- | --- |
| O mesmo check falha após 2 voltas | o erro, o que foi tentado, a sua hipótese |
| Precisa de segredo, conta ou chave | o nome da variável, onde obter, onde colocar |
| A spec não decide algo que muda o resultado | as opções, com consequência e recomendação |
| O visual da primeira tela ainda não foi aprovado | as fotos e o endereço da tela |
| Mudança destrutiva de dado (apagar ou renomear coluna, limpar tabela) | o que se perde e como voltar |
| Dependência nova | o pacote, o motivo e `/dependencia <pacote>` |
| Algo fora do escopo, mas necessário | por que é necessário, e o menor caminho |
| A trava bloqueou, e o caminho certo é do dono | a mensagem da trava |

Não são motivo: erro de tipo, teste vermelho na primeira volta, escolha de nome, dúvida que a
documentação responde.

## Como registrar

1. Faça commit do que está verde. O que está pela metade fica sem commit, e você diz isso.
2. No `PROGRESS.md`:

   ```
   - Spec em andamento: 003 (tarefa 2 de 4)
   - Próximo passo: responder a pergunta e rodar /implementar 003
   - Bloqueio: falta EMAIL_API_KEY no .env.development.local
   ```

3. Faça uma pergunta só, com a recomendação.

No modo `mvp`, uma spec travada só para as que dependem dela. Se a próxima é independente, diga ao dono
que dá para seguir com `/implementar NNN` em outra sessão.
