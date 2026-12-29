import PageHeader from "../../components/PageHeader";
import { CONTACT_EMAIL, LEGAL_UPDATED_AT } from "../../routes/plans";
export default function PrivacyPolicy() {
  return (
    <article className="verify info-page">
      <PageHeader eyebrow="Institucional" title="Política de Privacidade" description={`Última atualização: ${LEGAL_UPDATED_AT}.`} />

      <section className="panel info-page__content">
        <h2>1. Introdução</h2>
        <p>
          Esta política explica quais dados o Data Spark trata, para que e
          quais são os seus direitos, conforme a Lei Geral de Proteção de Dados
          (Lei 13.709/2018). O controlador dos dados é a SunSale System.
        </p>

        <h2>2. O que fica só no seu navegador</h2>
        <p>Boa parte das ferramentas funciona inteiramente no seu dispositivo:</p>
        <ul>
          <li>imagens, vídeos, arquivos Markdown, planilhas do Mobills e faturas do cartão são processados no navegador, e os arquivos nunca são enviados a servidores;</li>
          <li>textos, JSON, senhas e GUIDs gerados, e os números das ferramentas de CPF e CNPJ, não são enviados nem armazenados;</li>
          <li>os lançamentos das faturas do cartão e as categorias que você corrigir ficam salvos no armazenamento local do navegador, e você pode apagá-los na própria página;</li>
          <li>tema, favoritos e listas de compras ficam salvos no armazenamento local (localStorage) do navegador, e você pode apagá-los limpando os dados do site.</li>
        </ul>

        <h2>3. Consultas</h2>
        <p>
          Nas consultas, o valor informado (CNPJ, CEP, número da OAB, nome,
          ano ou veículo) é enviado à API da SunSale System ou diretamente ao
          serviço público consultado: ReceitaWS, ViaCEP, BrasilAPI, IBGE, FIPE
          e CNJ. Esses serviços seguem as próprias políticas de privacidade.
        </p>

        <h3>Análise com IA dos gastos (Mobills e fatura do cartão)</h3>
        <p>
          A análise com IA é opcional e só acontece com a sua autorização. Ela
          envia à API da SunSale System e à OpenAI, que pode processar os dados
          fora do Brasil, os totais por mês e por categoria, as possíveis
          recorrências, os lugares em que você mais gasta e os maiores gastos do
          período, com a descrição deles. Você pode retirar nomes antes do envio.
          A planilha, o arquivo da fatura e o nome das contas não são enviados. A SunSale System
          não grava esses dados: guarda apenas o código do usuário e a data de cada
          análise, para controlar o limite mensal. As dicas e os grupos que você
          corrigir ficam salvos só no seu navegador, para comparar com a próxima
          planilha ou fatura, e podem ser apagados na própria página.
        </p>

        <h2>4. Conta</h2>
        <p>
          Quem cria uma conta para usar o Premium informa nome e e-mail. O
          login é feito pela conta SunSale, compartilhada com outros projetos
          da SunSale System. Esses dados são usados para identificar você,
          liberar o Premium e responder às suas solicitações.
        </p>

        <h2>5. Pagamento</h2>
        <p>
          O pagamento do Premium é processado pelo Asaas, que recebe os dados
          necessários para a cobrança, como nome, CPF ou CNPJ e e-mail. Dados
          de cartão são informados diretamente ao intermediador e não ficam
          armazenados no Data Spark. Guardamos o registro do pedido, do valor e
          do status do pagamento.
        </p>

        <h2>6. Dados salvos na nuvem</h2>
        <p>
          Com o Premium, a lista de compras, os favoritos, o histórico e os
          modelos de massa de teste podem ser sincronizados com a sua conta para uso em outros dispositivos.
          Esses dados ficam associados à conta até que você os apague ou peça
          a exclusão.
        </p>

        <h2>7. Dados técnicos</h2>
        <p>
          Como em qualquer site, os servidores registram dados técnicos das
          requisições, como endereço IP, navegador, data e horário. Eles são
          usados para segurança, prevenção de abuso, controle dos limites do
          plano gratuito e correção de erros.
        </p>

        <h2>8. Finalidades e bases legais</h2>
        <ul>
          <li>execução do contrato: manter a conta e liberar o Premium contratado;</li>
          <li>cumprimento de obrigação legal: guardar registros de pagamento e de acesso pelo prazo exigido em lei;</li>
          <li>consentimento: enviar os dados da análise com IA dos gastos;</li>
          <li>legítimo interesse: segurança, prevenção de fraudes e melhoria da plataforma.</li>
        </ul>

        <h2>9. Compartilhamento</h2>
        <p>
          O Data Spark não vende dados pessoais. Os dados são compartilhados
          apenas com quem é necessário para o serviço funcionar: o Asaas
          (pagamentos), a Microsoft Azure (hospedagem), o Google (estatísticas
          de acesso), a OpenAI (análise com IA, quando autorizada) e os serviços
          públicos consultados, além de autoridades quando exigido por lei.
        </p>

        <h2>10. Cookies, estatísticas e anúncios</h2>
        <p>
          O Data Spark usa o Google Analytics, carregado pelo Google Tag
          Manager, para medir de forma agregada quais páginas e ferramentas são
          acessadas. Ele usa cookies de análise e recebe dados técnicos da
          visita, como páginas vistas, dispositivo, navegador e localização
          aproximada, sem o conteúdo que você digita ou os arquivos que você
          processa. Você pode bloquear esses cookies nas configurações do
          navegador sem perder nenhuma funcionalidade.
        </p>
        <p>
          O Data Spark não usa cookies de publicidade. O armazenamento local é
          usado para o funcionamento das ferramentas e para manter você
          conectado à sua conta.
        </p>

        <h2>11. Retenção</h2>
        <p>
          Os dados da conta são mantidos enquanto ela existir. Registros de
          pagamento e de acesso são guardados pelo prazo exigido na legislação,
          mesmo após a exclusão da conta.
        </p>

        <h2>12. Seus direitos</h2>
        <p>
          Você pode pedir a confirmação do tratamento, o acesso, a correção, a
          portabilidade e a exclusão dos seus dados, além de informações sobre
          o compartilhamento e a revogação do consentimento. Envie o pedido para{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> a partir do
          e-mail da conta.
        </p>

        <h2>13. Segurança</h2>
        <p>
          Adotamos medidas razoáveis para proteger os dados contra acesso
          indevido, perda ou alteração, como conexões criptografadas (HTTPS) e
          acesso restrito aos sistemas.
        </p>

        <h2>14. Alterações</h2>
        <p>
          Esta política pode ser atualizada. A data da última atualização fica
          no topo desta página.
        </p>
      </section>
    </article>
  );
}
