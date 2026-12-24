import Link from 'next/link'
import type { ReactNode } from 'react'

import { SITE } from '@/constants/site'

import { LegalPage } from '../_components/LegalPage'

/**
 * Termos de uso: o que o serviço oferece, o que a pessoa pode e não pode fazer, e como resolver
 * conflito.
 *
 * @remarks
 * Cada `[MARCADOR]` é uma resposta que só o dono do produto tem. Serviço pago precisa também de preço,
 * cobrança, cancelamento e reembolso, conforme o Código de Defesa do Consumidor.
 */
export function Termos(): ReactNode {
  return (
    <LegalPage title="Termos de uso" updatedAt="[DATA_DA_ULTIMA_ATUALIZACAO]">
      <p>
        Estes termos valem para quem usa o {SITE.name}, oferecido por [RAZAO_SOCIAL_OU_NOME],
        [CNPJ_OU_CPF]. Ao usar o site, você concorda com eles.
      </p>

      <h2>O serviço</h2>
      <p>[O QUE O PRODUTO FAZ, EM UMA OU DUAS FRASES.]</p>

      <h2>Sua conta</h2>
      <ul>
        <li>Os dados do cadastro precisam ser verdadeiros e estar em dia.</li>
        <li>A senha é sua: não a divida. Se alguém usar a sua conta, avise-nos.</li>
        <li>[IDADE MINIMA, SE HOUVER.]</li>
      </ul>

      <h2>O que não é permitido</h2>
      <ul>
        <li>usar o serviço para algo ilegal ou que prejudique outra pessoa;</li>
        <li>tentar acessar dados ou contas de outras pessoas;</li>
        <li>sobrecarregar, copiar ou testar a segurança do site sem autorização escrita.</li>
      </ul>
      <p>
        Achou uma falha de segurança? Relate em [EMAIL_DE_SEGURANCA], sem acessar dado de outra
        pessoa. Quem descumprir estes termos pode ter a conta suspensa ou encerrada.
      </p>

      <h2>Disponibilidade</h2>
      <p>
        Trabalhamos para o serviço ficar no ar, mas ele pode parar para manutenção ou por falha de
        terceiros. [COMPROMISSO DE DISPONIBILIDADE, SE HOUVER.]
      </p>

      <h2>Seus dados</h2>
      <p>
        O uso dos seus dados pessoais está na{' '}
        <Link href="/privacidade">política de privacidade</Link>.
      </p>

      <h2>Mudanças nestes termos</h2>
      <p>
        Quando estes termos mudarem, a data no topo muda junto. Mudança importante é avisada por
        [CANAL, COMO E-MAIL OU AVISO NO SITE] antes de valer.
      </p>

      <h2>Contato e foro</h2>
      <p>
        Dúvidas: [EMAIL_DE_CONTATO]. Fica eleito o foro do domicílio do consumidor, conforme o
        Código de Defesa do Consumidor.
      </p>
    </LegalPage>
  )
}
