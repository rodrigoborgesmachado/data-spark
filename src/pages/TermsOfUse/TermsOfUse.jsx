import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import { CONTACT_EMAIL, LEGAL_UPDATED_AT, PREMIUM } from "../../routes/plans";
export default function TermsOfUse() {
  return (
    <article className="verify info-page">
      <PageHeader eyebrow="Institucional" title="Termos de Uso" description={`Última atualização: ${LEGAL_UPDATED_AT}.`} />

      <section className="panel info-page__content">
        <h2>1. Aceitação</h2>
        <p>
          Ao utilizar o Data Spark, mantido pela SunSale System, o usuário
          concorda com estes Termos de Uso e com a{" "}
          <Link to="/politica-de-privacidade">Política de Privacidade</Link>.
          Quem não concordar deve deixar de usar a plataforma.
        </p>

        <h2>2. O serviço</h2>
        <p>
          O Data Spark oferece consultas a bases públicas, geradores de dados
          fictícios e utilidades online. As ferramentas podem ser usadas sem
          conta no plano gratuito, com os limites descritos em{" "}
          <Link to="/planos">Planos</Link>.
        </p>

        <h2>3. Conta</h2>
        <p>
          Para contratar o Premium é preciso criar uma conta. O login é feito
          pela conta SunSale, o mesmo acesso usado em outros projetos da SunSale
          System. O usuário é responsável por manter seus dados de acesso em
          sigilo e por toda atividade realizada na sua conta.
        </p>

        <h2>4. Plano gratuito e limites</h2>
        <p>
          Algumas ferramentas têm limite de uso diário no plano gratuito. Os
          limites podem ser ajustados para manter a plataforma disponível para
          todos, e a versão em vigor fica sempre publicada na página de Planos.
        </p>

        <h2>5. Plano Premium</h2>
        <ul>
          <li>O Premium custa {PREMIUM.price} por {PREMIUM.days} dias de acesso, em pagamento único, por Pix, cartão de crédito ou boleto.</li>
          <li>O pagamento é processado pelo Asaas, intermediador de pagamentos, e o acesso é liberado após a confirmação.</li>
          <li>A vigência é de {PREMIUM.days} dias contados da confirmação do pagamento. Não há renovação automática nem cobrança recorrente.</li>
          <li>Ao fim da vigência a conta volta ao plano gratuito, e os recursos Premium ficam indisponíveis até uma nova contratação.</li>
        </ul>

        <h2>6. Direito de arrependimento e reembolso</h2>
        <ul>
          <li>Conforme o art. 49 do Código de Defesa do Consumidor, o usuário pode desistir da contratação em até 7 dias corridos após a confirmação do pagamento, sem justificar, com reembolso integral do valor pago.</li>
          <li>Depois desse prazo o valor não é reembolsado, exceto em caso de cobrança indevida, cobrança em duplicidade ou falha da plataforma que impeça o uso do Premium.</li>
          <li>O reembolso é feito pelo mesmo meio de pagamento em até 10 dias úteis após a confirmação da solicitação, e o acesso Premium é encerrado.</li>
          <li>Para solicitar, envie um e-mail para <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> informando o e-mail da conta.</li>
        </ul>

        <h2>7. Uso aceitável</h2>
        <p>Não é permitido:</p>
        <ul>
          <li>usar robôs, scripts ou outras automações para fazer consultas em massa;</li>
          <li>contornar os limites do plano gratuito ou compartilhar uma conta Premium;</li>
          <li>usar os dados gerados para fraudes, cadastros reais ou para se passar por outra pessoa;</li>
          <li>tentar invadir, sobrecarregar ou prejudicar a plataforma e as APIs utilizadas.</li>
        </ul>
        <p>O descumprimento pode levar ao bloqueio do acesso, sem reembolso do período Premium.</p>

        <h2>8. Dados fictícios</h2>
        <p>
          Os geradores criam dados aleatórios com formato válido, como CPF, CNPJ
          e números de cartão, apenas para testes de sistemas. Eles não
          correspondem intencionalmente a pessoas, empresas ou contas reais e
          não devem ser usados fora de ambientes de teste.
        </p>

        <h2>9. Fontes públicas e disponibilidade</h2>
        <p>
          As consultas dependem de serviços de terceiros, como Receita Federal,
          ViaCEP, BrasilAPI, IBGE, tabela FIPE e CNJ. O Data Spark não garante
          que as informações estejam sempre atualizadas ou livres de
          inconsistências, nem a disponibilidade contínua desses serviços. Para
          fins oficiais, consulte a fonte original.
        </p>

        <h2>10. Responsabilidade</h2>
        <p>
          O usuário é responsável pelo uso que faz das informações e dos
          arquivos obtidos na plataforma. A SunSale System não se responsabiliza
          por decisões tomadas com base nesses resultados.
        </p>

        <h2>11. Propriedade intelectual</h2>
        <p>
          O código, a identidade visual e os textos do Data Spark pertencem à
          SunSale System, salvo conteúdos provenientes de APIs públicas.
        </p>

        <h2>12. Alterações</h2>
        <p>
          Estes termos podem ser atualizados. A data da última atualização fica
          no topo desta página, e mudanças não alteram as condições de um
          Premium já contratado.
        </p>

        <h2>13. Contato</h2>
        <p>
          Dúvidas sobre estes termos: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
    </article>
  );
}
