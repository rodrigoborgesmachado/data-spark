import { EmptyState, ErrorState, LoadingState } from "../../components/Feedback";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import PageHeader from "../../components/PageHeader";
import { useEffect, useMemo, useState } from "react";
import {
  fetchFipeBrands,
  fetchFipeModels,
  fetchFipePrice,
  fetchFipeYears,
} from "../../services/api";
import {
  estimateIpva,
  IPVA_RULES,
  IPVA_YEAR,
  MOTO_CCS,
  parseFipeValue,
  POWERS,
  PROPULSIONS,
  VEHICLE_TYPES,
} from "../../utils/ipva";

const money = (value) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const percent = (value) => `${value.toLocaleString("pt-BR")}%`;

export default function Ipva() {
  const [uf, setUf] = useState("");
  const [type, setType] = useState("carros");
  const [propulsion, setPropulsion] = useState("combustao");
  const [power, setPower] = useState("ate100");
  const [motoCc, setMotoCc] = useState(150);

  const [brands, setBrands] = useState([]);
  const [brand, setBrand] = useState("");
  const [models, setModels] = useState([]);
  const [model, setModel] = useState("");
  const [years, setYears] = useState([]);
  const [year, setYear] = useState("");
  const [price, setPrice] = useState(null);

  const [loadingBrands, setLoadingBrands] = useState(true);
  const [loadingModels, setLoadingModels] = useState(false);
  const [loadingYears, setLoadingYears] = useState(false);
  const [loadingPrice, setLoadingPrice] = useState(false);

  const [errBrands, setErrBrands] = useState("");
  const [errModels, setErrModels] = useState("");
  const [errYears, setErrYears] = useState("");
  const [errPrice, setErrPrice] = useState("");

  const rule = IPVA_RULES.find((r) => r.uf === uf);
  const usesPower = type === "carros" && rule && Array.isArray(rule.carros) && rule.carros.some((t) => t.power);
  const usesMotoCc = type === "motos" && rule?.motoExemptCc;

  useEffect(() => {
    async function load() {
      try {
        setErrBrands("");
        setLoadingBrands(true);
        const data = await fetchFipeBrands(type);
        setBrands(data || []);
      } catch (err) {
        setErrBrands(err?.message || "Erro ao carregar marcas.");
      } finally {
        setLoadingBrands(false);
      }
    }
    load();
  }, [type]);

  const loadModels = async (brandCode) => {
    try {
      setErrModels("");
      setLoadingModels(true);
      const data = await fetchFipeModels(brandCode, type);
      setModels(data?.modelos || []);
    } catch (err) {
      setErrModels(err?.message || "Erro ao carregar modelos.");
    } finally {
      setLoadingModels(false);
    }
  };

  const loadYears = async (brandCode, modelCode) => {
    try {
      setErrYears("");
      setLoadingYears(true);
      const data = await fetchFipeYears(brandCode, modelCode, type);
      setYears(data || []);
    } catch (err) {
      setErrYears(err?.message || "Erro ao carregar anos.");
    } finally {
      setLoadingYears(false);
    }
  };

  const loadPrice = async () => {
    try {
      setErrPrice("");
      setLoadingPrice(true);
      const data = await fetchFipePrice(brand, model, year, type);
      setPrice(data || null);
    } catch (err) {
      setPrice(null);
      setErrPrice(err?.message || "Erro ao carregar preço.");
    } finally {
      setLoadingPrice(false);
    }
  };

  const changeType = (value) => {
    setType(value);
    setBrand("");
    setBrands([]);
    setModel("");
    setModels([]);
    setYear("");
    setYears([]);
    setPrice(null);
  };

  const value = price ? parseFipeValue(price.valor) : 0;
  const estimate = useMemo(() => {
    if (!rule || !price) return null;
    return estimateIpva(rule, { type, propulsion, power, motoCc, value, modelYear: price.anoModelo });
  }, [rule, price, type, propulsion, power, motoCc, value]);

  return (
    <section className="verify">
      <PageHeader eyebrow="IPVA" title={`IPVA ${IPVA_YEAR}`} description={<>
            Escolha o estado e o veículo para estimar o IPVA {IPVA_YEAR} a partir do valor FIPE.
          </>} />

      <div className="panel">
        <div className="form__group">
          <label htmlFor="uf">Estado</label>
          <div className="form__row">
            <Form.Select id="uf" className="input tool-select" value={uf} onChange={(e) => setUf(e.target.value)}>
              <option value="" disabled hidden>
                Selecione o estado
              </option>
              {IPVA_RULES.map((r) => (
                <option key={r.uf} value={r.uf}>
                  {r.name}
                </option>
              ))}
            </Form.Select>
          </div>
        </div>

        <div className="form__group">
          <label htmlFor="tipo">Tipo de veículo</label>
          <div className="form__row">
            <Form.Select id="tipo" className="input tool-select" value={type} onChange={(e) => changeType(e.target.value)}>
              {VEHICLE_TYPES.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </Form.Select>
          </div>
        </div>

        {type === "carros" && (
          <div className="form__group">
            <label htmlFor="propulsao">Combustível</label>
            <div className="form__row">
              <Form.Select id="propulsao" className="input tool-select" value={propulsion} onChange={(e) => setPropulsion(e.target.value)}>
                {PROPULSIONS.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
              </Form.Select>
            </div>
          </div>
        )}

        {usesPower && (
          <div className="form__group">
            <label htmlFor="potencia">Potência do motor</label>
            <div className="form__row">
              <Form.Select id="potencia" className="input tool-select" value={power} onChange={(e) => setPower(e.target.value)}>
                {POWERS.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
              </Form.Select>
            </div>
          </div>
        )}

        {usesMotoCc && (
          <div className="form__group">
            <label htmlFor="cilindrada">Cilindrada</label>
            <div className="form__row">
              <Form.Select id="cilindrada" className="input tool-select" value={motoCc} onChange={(e) => setMotoCc(Number(e.target.value))}>
                {MOTO_CCS.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </Form.Select>
            </div>
          </div>
        )}

        <div className="form__group">
          <label htmlFor="marca">Marca</label>
          <div className="form__row">
            <Form.Select
              id="marca"
              className="input tool-select"
              value={brand}
              onChange={(e) => {
                const code = e.target.value;
                setBrand(code);
                setModel("");
                setModels([]);
                setYear("");
                setYears([]);
                setPrice(null);
                if (code) loadModels(code);
              }}
              disabled={loadingBrands}
            >
              <option value="" disabled hidden>
                Selecione a marca
              </option>
              {brands.map((b) => (
                <option key={`${b.codigo}-${b.nome}`} value={b.codigo}>
                  {b.nome}
                </option>
              ))}
            </Form.Select>
          </div>
          {errBrands && <ErrorState>{errBrands}</ErrorState>}
          {loadingBrands && <LoadingState>Carregando marcas...</LoadingState>}
        </div>

        <div className="form__group">
          <label htmlFor="modelo">Modelo</label>
          <div className="form__row">
            <Form.Select
              id="modelo"
              className="input tool-select"
              value={model}
              onChange={(e) => {
                const code = e.target.value;
                setModel(code);
                setYear("");
                setYears([]);
                setPrice(null);
                if (code) loadYears(brand, code);
              }}
              disabled={!brand || loadingModels}
            >
              <option value="" disabled hidden>
                Selecione o modelo
              </option>
              {models.map((m) => (
                <option key={`${m.codigo}-${m.nome}`} value={m.codigo}>
                  {m.nome}
                </option>
              ))}
            </Form.Select>
          </div>
          {errModels && <ErrorState>{errModels}</ErrorState>}
          {loadingModels && <LoadingState>Carregando modelos...</LoadingState>}
        </div>

        <div className="form__group">
          <label htmlFor="ano">Ano/Combustível</label>
          <div className="form__row">
            <Form.Select
              id="ano"
              className="input tool-select"
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setPrice(null);
              }}
              disabled={!model || loadingYears}
            >
              <option value="" disabled hidden>
                Selecione o ano
              </option>
              {years.map((y) => (
                <option key={`${y.codigo}-${y.nome}`} value={y.codigo}>
                  {y.nome}
                </option>
              ))}
            </Form.Select>
            <Button className="btn" type="button" onClick={loadPrice} disabled={!uf || !year || loadingPrice}>
              {loadingPrice ? "Calculando..." : "Calcular IPVA"}
            </Button>
          </div>
          {errYears && <ErrorState>{errYears}</ErrorState>}
          {loadingYears && <LoadingState>Carregando anos...</LoadingState>}
          {errPrice && <ErrorState>{errPrice}</ErrorState>}
        </div>
      </div>

      {estimate && (
        <div className="result-card">
          <div className="result-card__head">
            <div>
              <p className="eyebrow">IPVA {IPVA_YEAR} estimado em {rule.name}</p>
              <h2 className="result-card__title">
                {estimate.exempt ? "Isento" : money(estimate.total)}
              </h2>
              <p className="muted">
                {price.marca} • {price.modelo} • {price.anoModelo}
              </p>
            </div>
          </div>

          <ul className="kv kv--compact">
            <li className="kv__row">
              <div className="kv__key">Valor FIPE</div>
              <div className="kv__val">{price.valor} ({price.mesReferencia?.trim()})</div>
            </li>
            {estimate.exempt ? (
              <li className="kv__row">
                <div className="kv__key">Isenção</div>
                <div className="kv__val">{estimate.reason}</div>
              </li>
            ) : (
              <>
                <li className="kv__row">
                  <div className="kv__key">Alíquota</div>
                  <div className="kv__val">{percent(estimate.rate)}</div>
                </li>
                {rule.discount > 0 && (
                  <li className="kv__row">
                    <div className="kv__key">À vista ({percent(rule.discount)} de desconto)</div>
                    <div className="kv__val">{money(estimate.cash)}</div>
                  </li>
                )}
                {estimate.installment && (
                  <li className="kv__row">
                    <div className="kv__key">Parcelado</div>
                    <div className="kv__val">{rule.installments}x de {money(estimate.installment)}</div>
                  </li>
                )}
              </>
            )}
            <li className="kv__row">
              <div className="kv__key">Regras usadas</div>
              <div className="kv__val">
                {rule.year === IPVA_YEAR ? `Divulgadas para ${IPVA_YEAR}` : `De ${rule.year}, porque ${rule.name} ainda não publicou as de ${IPVA_YEAR}`}
                {" • "}
                <a href={rule.source} target="_blank" rel="noopener noreferrer">Fonte oficial</a>
              </div>
            </li>
          </ul>

          {rule.note && <p className="muted">{rule.note}</p>}
          <p className="muted">
            Estimativa calculada sobre o valor FIPE atual. O valor oficial depende da tabela de valor venal que a Secretaria da Fazenda de cada estado publica para {IPVA_YEAR}. Confira antes de pagar.
          </p>
        </div>
      )}
      {!loadingBrands && !loadingModels && !loadingYears && !loadingPrice && !errBrands && !errModels && !errYears && !errPrice && !estimate && <EmptyState>Escolha o estado, o tipo de veículo, a marca, o modelo e o ano para estimar o IPVA {IPVA_YEAR}.</EmptyState>}
    </section>
  );
}
