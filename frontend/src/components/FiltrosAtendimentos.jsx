import { useState, useEffect } from "react";

const STATUS_OPCOES = ["Concluído", "Cancelado", "Agendado"];
const AREA_OPCOES = ["Trabalhista", "Cível", "Previdenciário", "Família", "Consumidor", "Administrativo"];

// Componente de filtros do dashboard: busca textual + dropdowns de
// status e área jurídica. Avisa o componente pai (Dashboard) sempre
// que o usuário muda algum filtro, através do callback "onFiltrar".
export function FiltrosAtendimentos({ onFiltrar }) {
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("");
  const [areaJuridica, setAreaJuridica] = useState("");

  // Debounce da busca textual: só avisa o componente pai 400ms depois
  // que o usuário parou de digitar. Isso evita disparar uma requisição
  // para a API a cada letra digitada.
  useEffect(() => {
    const timer = setTimeout(() => {
      onFiltrar({ busca, status, areaJuridica });
    }, 400);

    return () => clearTimeout(timer);
  }, [busca, status, areaJuridica]);

  return (
    <div className="filtros">
      <input
        type="text"
        placeholder="Buscar por cliente, advogado ou área..."
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        className="filtros-busca"
      />

      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">Todos os status</option>
        {STATUS_OPCOES.map((opcao) => (
          <option key={opcao} value={opcao}>
            {opcao}
          </option>
        ))}
      </select>

      <select value={areaJuridica} onChange={(e) => setAreaJuridica(e.target.value)}>
        <option value="">Todas as áreas</option>
        {AREA_OPCOES.map((opcao) => (
          <option key={opcao} value={opcao}>
            {opcao}
          </option>
        ))}
      </select>
    </div>
  );
}
