import { useState } from "react";
import { useAtendimentos } from "../hooks/useAtendimentos";
import { useResumo } from "../hooks/useResumo";
import { KpiCard } from "../components/KpiCard";
import { GraficoStatus } from "../components/GraficoStatus";
import { GraficoEvolucao } from "../components/GraficoEvolucao";
import { FiltrosAtendimentos } from "../components/FiltrosAtendimentos";
import { TabelaAtendimentos } from "../components/TabelaAtendimentos";
import { Paginacao } from "../components/Paginacao";
import { BotoesExportar } from "../components/BotoesExportar";
import { Loading } from "../components/Loading";
import { ErroMensagem } from "../components/ErroMensagem";

export function Dashboard() {
  // Estado dos filtros aplicados na tabela (busca + dropdowns)
  const [filtrosBusca, setFiltrosBusca] = useState({ busca: "", status: "", areaJuridica: "" });
  const [pagina, setPagina] = useState(1);

  // Monta o objeto de parâmetros que será enviado para a API.
  // Convertemos "busca" para "q" (nome esperado pelo backend) e
  // removemos campos vazios para não poluir a query string.
  const paramsApi = {
    page: pagina,
    limit: 10,
    ...(filtrosBusca.busca && { q: filtrosBusca.busca }),
    ...(filtrosBusca.status && { status: filtrosBusca.status }),
    ...(filtrosBusca.areaJuridica && { areaJuridica: filtrosBusca.areaJuridica }),
  };

  const { dados, paginacao, carregando, erro } = useAtendimentos(paramsApi);
  const { resumo, carregando: carregandoResumo, erro: erroResumo } = useResumo();

  // Quando os filtros mudam, voltamos para a página 1
  function handleFiltrar(novosFiltros) {
    setFiltrosBusca(novosFiltros);
    setPagina(1);
  }

  return (
    <div className="dashboard">
      <h1>Painel de Atendimentos Jurídicos</h1>

      {/* --- Seção de KPIs e gráficos --- */}
      {carregandoResumo && <Loading mensagem="Carregando indicadores..." />}
      {erroResumo && <ErroMensagem mensagem={erroResumo} />}

      {resumo && (
        <>
          <div className="kpi-grid">
            <KpiCard titulo="Total de Atendimentos" valor={resumo.totalAtendimentos} cor="#3b82f6" />
            <KpiCard titulo="Total Concluídos" valor={resumo.totalConcluidos} cor="#22c55e" />
            <KpiCard titulo="Total Cancelados" valor={resumo.totalCancelados} cor="#ef4444" />
            <KpiCard
              titulo="Receita Total"
              valor={resumo.receitaTotal.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
              cor="#f59e0b"
            />
          </div>

          <div className="graficos-grid">
            <GraficoStatus distribuicao={resumo.distribuicaoStatus} />
            <GraficoEvolucao evolucaoMensal={resumo.evolucaoMensal} />
          </div>
        </>
      )}

      {/* --- Seção de filtros, tabela e exportação --- */}
      <div className="secao-tabela">
        <div className="tabela-topo">
          <FiltrosAtendimentos onFiltrar={handleFiltrar} />
          <BotoesExportar filtros={paramsApi} />
        </div>

        {carregando && <Loading mensagem="Carregando atendimentos..." />}
        {erro && <ErroMensagem mensagem={erro} />}

        {!carregando && !erro && (
          <>
            <TabelaAtendimentos atendimentos={dados} />

            {paginacao && (
              <Paginacao
                paginaAtual={paginacao.page}
                totalPages={paginacao.totalPages}
                onMudarPagina={setPagina}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
