// Card genérico usado para exibir um indicador (KPI) no topo do dashboard.
// Reaproveitado para Total de Atendimentos, Concluídos, Cancelados e Receita,
// mudando apenas o título, valor e cor recebidos via props.
export function KpiCard({ titulo, valor, cor }) {
  return (
    <div className="kpi-card" style={{ borderTopColor: cor }}>
      <span className="kpi-titulo">{titulo}</span>
      <span className="kpi-valor">{valor}</span>
    </div>
  );
}
