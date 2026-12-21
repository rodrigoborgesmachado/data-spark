import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import { CATEGORIES, ROUTES } from "../../routes/config";
export default function About() {
  return (
    <article className="verify info-page">
      <PageHeader eyebrow="Institucional" title="Sobre o Data Spark" />

      <section className="panel info-page__content">
        <p>
          O Data Spark é uma plataforma web que reúne em um só lugar consultas
          a bases públicas brasileiras, geradores de dados fictícios para testes
          e utilidades para o dia a dia. A proposta é resolver em poucos cliques
          o que normalmente exigiria vários sites, planilhas ou scripts.
        </p>
        <p>
          As ferramentas funcionam direto no navegador, sem instalar nada.
          Arquivos de imagem, vídeo, Markdown e planilhas são processados no
          próprio dispositivo e não são enviados a servidores.
        </p>

        <h2>Para quem foi pensado</h2>
        <ul>
          <li>Desenvolvedores e QAs que precisam de dados para testar sistemas;</li>
          <li>Analistas que consultam CNPJ, CEP, bancos e outras bases públicas;</li>
          <li>Estudantes e profissionais que querem resolver tarefas rápidas;</li>
          <li>Qualquer pessoa que precise comprimir um arquivo, gerar um QR Code ou organizar uma lista.</li>
        </ul>

        <h2>Gratuito e Premium</h2>
        <p>
          Todas as ferramentas podem ser usadas gratuitamente, sem criar conta.
          Algumas têm um limite de uso diário, e o plano Premium libera o uso
          ilimitado e recursos extras por um valor simbólico anual. Veja os
          detalhes em <Link to="/planos">Planos</Link>.
        </p>

        <h2>Ferramentas</h2>
        {CATEGORIES.map((category) => {
          const tools = ROUTES.filter((route) => route.category === category.key);
          return tools.length ? <div key={category.key}>
            <h3>{category.label}</h3>
            <ul>
              {tools.map((tool) => <li key={tool.path}><Link to={tool.path}>{tool.title}</Link>: {tool.description}</li>)}
            </ul>
          </div> : null;
        })}

        <h2>Quem mantém</h2>
        <p>
          O Data Spark é desenvolvido e mantido pela SunSale System e recebe
          novas ferramentas e melhorias com frequência. Sugestões e problemas
          podem ser enviados pela página de <Link to="/contato">Contato</Link>.
        </p>
      </section>
    </article>
  );
}
