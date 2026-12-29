import { useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { CATEGORIES, UNCATEGORIZED } from "../../utils/cardBill/categories.js";
import { formatDate, formatMoney, formatNumber, normalizeText } from "../../utils/mobills/formatters.js";

const PAGE_SIZE = 25;

export default function BillPurchases({ bill, onCategoryChange }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [order, setOrder] = useState("amount");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const uncategorized = bill.purchases.filter((item) => item.category === UNCATEGORIZED).length;
  const items = useMemo(() => {
    const term = normalizeText(search);
    return bill.purchases
      .filter((item) => (!category || item.category === category) && (!term || normalizeText(item.title).includes(term)))
      .sort((a, b) => (order === "amount" ? b.amount - a.amount : b.date - a.date));
  }, [bill, category, order, search]);

  return (
    <section className="panel">
      <div>
        <p className="eyebrow">Lançamentos</p>
        <h2 className="panel__title">Compras da fatura</h2>
        <p className="muted">
          As categorias são sugeridas pelo nome do estabelecimento. A correção vale para todas as compras no mesmo lugar, em todas as faturas.
          {uncategorized ? ` ${formatNumber(uncategorized)} compras estão sem categoria.` : ""}
        </p>
      </div>
      <div className="mobills-table-actions">
        <Form.Control className="tool-input" type="search" placeholder="Buscar compra" aria-label="Buscar compra" value={search} onChange={(event) => setSearch(event.target.value)} />
        <Form.Select className="tool-select mobills-compact-select" aria-label="Filtrar por categoria" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">Todas as categorias</option>
          {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
        </Form.Select>
        <Form.Select className="tool-select mobills-compact-select" aria-label="Ordenar" value={order} onChange={(event) => setOrder(event.target.value)}>
          <option value="amount">Maiores valores</option>
          <option value="date">Mais recentes</option>
        </Form.Select>
      </div>
      {items.length ? (
        <div className="mobills-ai-table">
          <table>
            <thead><tr><th>Data</th><th>Compra</th><th className="is-number">Valor</th><th>Categoria</th></tr></thead>
            <tbody>
              {items.slice(0, limit).map((item) => (
                <tr key={item.id}>
                  <td>{formatDate(item.date)}</td>
                  <td>{item.title}</td>
                  <td className="is-number">{formatMoney(item.amount)}</td>
                  <td>
                    <Form.Select size="sm" className="tool-select mobills-compact-select" aria-label={`Categoria de ${item.title}`} value={item.category} onChange={(event) => onCategoryChange(item.key, event.target.value)}>
                      {CATEGORIES.map((option) => <option key={option}>{option}</option>)}
                    </Form.Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="muted">Nenhuma compra encontrada com esses filtros.</p>}
      {items.length > limit ? <Button variant="outline-secondary" className="btn btn--ghost" type="button" onClick={() => setLimit((value) => value + PAGE_SIZE)}>Mostrar mais ({formatNumber(items.length - limit)})</Button> : null}
    </section>
  );
}
