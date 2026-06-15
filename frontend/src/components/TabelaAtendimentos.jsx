// Formata uma data no padrão "YYYY-MM-DD" para "DD/MM/YYYY" (padrão brasileiro)
function formatarData(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

// Formata um valor numérico para o formato de moeda brasileira (R$)
function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Tabela que exibe a lista de atendimentos recebida via props.
// Não busca dados sozinha: recebe tudo pronto do componente pai (Dashboard).
export function TabelaAtendimentos({ atendimentos }) {
  if (atendimentos.length === 0) {
    return <p className="tabela-vazia">Nenhum atendimento encontrado para os filtros aplicados.</p>;
  }

  return (
    <table className="tabela-atendimentos">
      <thead>
        <tr>
          <th>Cliente</th>
          <th>Data</th>
          <th>Hora</th>
          <th>Advogado</th>
          <th>Área Jurídica</th>
          <th>Status</th>
          <th>Valor</th>
        </tr>
      </thead>
      <tbody>
        {atendimentos.map((item) => (
          <tr key={item.id}>
            <td>{item.cliente}</td>
            <td>{formatarData(item.data)}</td>
            <td>{item.hora}</td>
            <td>{item.advogado}</td>
            <td>{item.areaJuridica}</td>
            <td>
              <span className={`status-badge status-${item.status.toLowerCase()}`}>
                {item.status}
              </span>
            </td>
            <td>{formatarMoeda(item.valor)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Exportamos as funções de formatação também, para reaproveitar
// na exportação de CSV e PDF.
export { formatarData, formatarMoeda };
