import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import { EmptyState, LoadingState } from "./components/Feedback";
import Home from "./pages/Home/Home.jsx";
import RandomInfoPage from "./pages/RandomInfoPage/RandomInfoPage.jsx";
import VerifyCompany from "./pages/VerifyCompany/VerifyCompany.jsx";
import NamesIbge from "./pages/NamesIbge/NamesIbge.jsx";
import Holidays from "./pages/Holidays/Holidays.jsx";
import Banks from "./pages/Banks/Banks.jsx";
import Cep from "./pages/Cep/Cep.jsx";
import Fipe from "./pages/Fipe/Fipe.jsx";
import Ipva from "./pages/Ipva/Ipva.jsx";
import TextTools from "./pages/TextTools/TextTools.jsx";
import MarkdownRenderer from "./pages/MarkdownRenderer/MarkdownRenderer.jsx";
import PasswordGenerator from "./pages/PasswordGenerator/PasswordGenerator.jsx";
import DocumentTool from "./pages/DocumentTool/DocumentTool.jsx";
import TestData from "./pages/TestData/TestData.jsx";
import GuidGenerator from "./pages/GuidGenerator/GuidGenerator.jsx";
import JsonFormatter from "./pages/JsonFormatter/JsonFormatter.jsx";
import DateCalculator from "./pages/DateCalculator/DateCalculator.jsx";
import UnitConverter from "./pages/UnitConverter/UnitConverter.jsx";
import SandboxCards from "./pages/SandboxCards/SandboxCards.jsx";
import Cnj from "./pages/Cnj/Cnj.jsx";
import QrCode from "./pages/QrCode/QrCode.jsx";
import ListImage from "./pages/ListImage/ListImage.jsx";
import ShoppingList from "./pages/ShoppingList/ShoppingList.jsx";
import PriceComparator from "./pages/PriceComparator/PriceComparator.jsx";
import CyclingCalculators from "./pages/CyclingCalculators/CyclingCalculators.jsx";
import About from "./pages/About/About.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy/PrivacyPolicy.jsx";
import TermsOfUse from "./pages/TermsOfUse/TermsOfUse.jsx";
import Plans from "./pages/Plans/Plans.jsx";
import Contact from "./pages/Contact/Contact.jsx";
import Faq from "./pages/Faq/Faq.jsx";
import Account from "./pages/Account/Account.jsx";
import { ROUTES } from "./routes/config";
import PremiumGate from "./components/PremiumGate";

const MobillsAnalyzer = lazy(() => import("./pages/MobillsAnalyzer/MobillsAnalyzer.jsx"));
const CardBillAnalyzer = lazy(() => import("./pages/CardBillAnalyzer/CardBillAnalyzer.jsx"));
const ImageCompressor = lazy(() => import("./pages/ImageCompressor/ImageCompressor.jsx"));
const VideoCompressor = lazy(() => import("./pages/VideoCompressor/VideoCompressor.jsx"));
const ImageToSvg = lazy(() => import("./pages/ImageToSvg/ImageToSvg.jsx"));

export default function App() {
  const verifyRoute = ROUTES.find((r) => r.type === "verify");
  const dataRoutes = ROUTES.filter((r) => r.type === "data");
  const toolsRoutes = ROUTES.filter((r) => r.type === "tools");
  const qrRoute = ROUTES.find((r) => r.type === "qr");

  return (
    <AppLayout>
      <Suspense fallback={<LoadingState>Carregando ferramenta…</LoadingState>}>
          <Routes>
            {/* Home */}
            <Route path="/" element={<Home />} />

            {/* Dynamic random pages */}
            {ROUTES.filter(r => r.type === "random").map(r => (
              <Route
                key={r.path}
                path={r.path}
                element={
                  <RandomInfoPage
                    key={r.path}
                    title={r.title}
                    path={r.apiPath}
                    params={r.params}
                  />
                }
              />
            ))}

            {verifyRoute && (
              <Route
                path={verifyRoute.path}
                element={<VerifyCompany title={verifyRoute.title} />}
              />
            )}

            {dataRoutes.map((r) => {
              if (r.path === "/ibge-nomes") {
                return <Route key={r.path} path={r.path} element={<NamesIbge />} />;
              }
              if (r.path === "/feriados") {
                return <Route key={r.path} path={r.path} element={<Holidays />} />;
              }
              if (r.path === "/bancos") {
                return <Route key={r.path} path={r.path} element={<Banks />} />;
              }
              if (r.path === "/cep") {
                return <Route key={r.path} path={r.path} element={<Cep />} />;
              }
              if (r.path === "/fipe") {
                return <Route key={r.path} path={r.path} element={<Fipe />} />;
              }
              if (r.path === "/ipva") {
                return <Route key={r.path} path={r.path} element={<Ipva />} />;
              }
              if (r.path === "/cnj") {
                return <Route key={r.path} path={r.path} element={<Cnj />} />;
              }
              return null;
            })}

            {toolsRoutes.map((r) => (
              r.path === "/calculos-ciclistas" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<CyclingCalculators title={r.title} />}
                />
              ) : r.path === "/ferramentas/analisador-mobills" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<PremiumGate title={r.title} description={r.description}><MobillsAnalyzer title={r.title} /></PremiumGate>}
                />
              ) : r.path === "/ferramentas/analisador-fatura" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<PremiumGate title={r.title} description={r.description}><CardBillAnalyzer title={r.title} /></PremiumGate>}
                />
              ) : r.path === "/compressor-imagens" ? (
                <Route key={r.path} path={r.path} element={<ImageCompressor title={r.title} />} />
              ) : r.path === "/compressor-videos" ? (
                <Route key={r.path} path={r.path} element={<VideoCompressor title={r.title} />} />
              ) : r.path === "/imagem-svg" ? (
                <Route key={r.path} path={r.path} element={<ImageToSvg title={r.title} />} />
              ) : r.path === "/markdown" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<MarkdownRenderer title={r.title} />}
                />
              ) : r.path === "/senhas" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<PasswordGenerator title={r.title} />}
                />
              ) : r.path === "/cpf" || r.path === "/cnpj" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<DocumentTool key={r.path} type={r.path.slice(1)} title={r.title} />}
                />
              ) : r.path === "/massa-de-teste" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<TestData title={r.title} />}
                />
              ) : r.path === "/guid" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<GuidGenerator title={r.title} />}
                />
              ) : r.path === "/json" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<JsonFormatter title={r.title} />}
                />
              ) : r.path === "/calculadora-datas" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<DateCalculator title={r.title} />}
                />
              ) : r.path === "/conversor-unidades" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<UnitConverter title={r.title} />}
                />
              ) : r.path === "/lista-imagem" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<ListImage title={r.title} />}
                />
              ) : r.path === "/lista-compras" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<ShoppingList title={r.title} />}
                />
              ) : r.path === "/comparador-precos" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<PriceComparator title={r.title} />}
                />
              ) : r.path === "/cartoes-sandbox" ? (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<SandboxCards title={r.title} />}
                />
              ) : (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<TextTools title={r.title} />}
                />
              )
            ))}

            {qrRoute && (
              <Route
                path={qrRoute.path}
                element={<QrCode title={qrRoute.title} />}
              />
            )}

            <Route path="/sobre" element={<About />} />
            <Route path="/politica-de-privacidade" element={<PrivacyPolicy />} />
            <Route path="/termos-de-uso" element={<TermsOfUse />} />
            <Route path="/planos" element={<Plans />} />
            <Route path="/contato" element={<Contact />} />
            <Route path="/perguntas-frequentes" element={<Faq />} />
            <Route path="/conta" element={<Account />} />
            <Route path="*" element={<EmptyState title="Página não encontrada">Escolha uma ferramenta no menu ou volte ao início.</EmptyState>} />
          </Routes>
      </Suspense>
    </AppLayout>
  );
}
