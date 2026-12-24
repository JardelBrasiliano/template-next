import Link from 'next/link'
import type { ReactNode } from 'react'

import { SITE } from '@/constants/site'

import { LegalPage } from '../_components/LegalPage'

/**
 * Política de privacidade com os itens que a LGPD pede (art. 9): quem trata, que dado, para quê, com
 * que base legal, por quanto tempo, com quem divide e como o titular exerce os direitos do art. 18.
 *
 * @remarks
 * Cada `[MARCADOR]` é uma resposta que só o dono do produto tem. Tire a seção de cookies não
 * essenciais enquanto o site não tiver analytics nem publicidade.
 */
export function Privacidade(): ReactNode {
  return (
    <LegalPage title="Política de privacidade" updatedAt="[DATA_DA_ULTIMA_ATUALIZACAO]">
      <p>
        Esta política explica como o {SITE.name} usa os seus dados pessoais, conforme a Lei Geral de
        Proteção de Dados (Lei 13.709/2018).
      </p>

      <h2>Quem cuida dos seus dados</h2>
      <p>
        O controlador é [RAZAO_SOCIAL_OU_NOME], [CNPJ_OU_CPF], com endereço em [ENDERECO]. O
        encarregado pelo tratamento de dados pessoais é [NOME_DO_ENCARREGADO], no e-mail
        [EMAIL_DO_ENCARREGADO].
      </p>

      <h2>Que dados usamos e para quê</h2>
      <ul>
        <li>
          [DADO, COMO NOME E E-MAIL]: [FINALIDADE, COMO CRIAR E MANTER A SUA CONTA]. Base legal:
          [EXECUCAO_DE_CONTRATO_CONSENTIMENTO_OU_OUTRA].
        </li>
        <li>
          Endereço IP, navegador e páginas acessadas: manter o site seguro e investigar falhas. Base
          legal: legítimo interesse.
        </li>
      </ul>

      <h2>Por quanto tempo guardamos</h2>
      <p>
        Guardamos os dados da conta enquanto ela existir e por [PRAZO] depois do encerramento, para
        cumprir obrigações legais. Os registros de acesso ficam por 6 meses, como pede o Marco Civil
        da Internet (Lei 12.965/2014).
      </p>

      <h2>Com quem dividimos</h2>
      <p>
        Usamos fornecedores que guardam e processam os dados em nosso nome: [FORNECEDORES, COMO
        HOSPEDAGEM E BANCO DE DADOS]. Alguns ficam fora do Brasil, com as garantias que a LGPD exige
        para a transferência internacional. Não vendemos dados pessoais.
      </p>

      <h2>Cookies</h2>
      <p>
        Usamos cookies essenciais para manter você conectado e proteger o site. Eles não podem ser
        desligados sem que o site pare de funcionar. [SE HOUVER ANALYTICS OU PUBLICIDADE, LISTE AQUI
        OS COOKIES, A FINALIDADE E COMO RECUSAR.]
      </p>

      <h2>Seus direitos</h2>
      <p>Você pode pedir, a qualquer momento:</p>
      <ul>
        <li>a confirmação de que tratamos os seus dados e o acesso a eles;</li>
        <li>a correção de dados incompletos, errados ou desatualizados;</li>
        <li>
          a anonimização, o bloqueio ou a eliminação de dados desnecessários, excessivos ou tratados
          fora da lei;
        </li>
        <li>a portabilidade dos dados para outro fornecedor;</li>
        <li>a eliminação dos dados tratados com o seu consentimento;</li>
        <li>a lista de com quem dividimos os seus dados;</li>
        <li>a informação sobre o que acontece se você não der o consentimento;</li>
        <li>a revogação do consentimento.</li>
      </ul>
      <p>
        Para pedir, escreva para [EMAIL_DO_ENCARREGADO]. Respondemos em até 15 dias. Se não ficar
        satisfeito, você pode reclamar na Autoridade Nacional de Proteção de Dados (ANPD).
      </p>

      <h2>Segurança</h2>
      <p>
        O site só funciona por conexão criptografada (HTTPS), e o acesso aos dados é limitado a quem
        precisa deles para o serviço. Se houver um incidente que traga risco a você, avisamos você e
        a ANPD.
      </p>

      <h2>Mudanças nesta política</h2>
      <p>
        Quando esta política mudar, a data no topo muda junto. Mudança que afete os seus direitos é
        avisada por [CANAL, COMO E-MAIL OU AVISO NO SITE]. Veja também os{' '}
        <Link href="/termos">termos de uso</Link>.
      </p>
    </LegalPage>
  )
}
