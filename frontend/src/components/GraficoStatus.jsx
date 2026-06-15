import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

// Cores fixas para cada status, mantendo consistência visual com os KPI cards
const CORES_STATUS = {
  Concluído: "#22c55e", // verde
  Cancelado: "#ef4444", // vermelho
  Agendado: "#3b82f6", // azul
};

// Recebe um objeto no formato { Concluído: 387, Cancelado: 57, Agendado: 55 }
// e transforma em um gráfico de pizza.
export function GraficoStatus({ distribuicao }) {
  // Transforma o objeto em um array no formato que o Recharts espera: [{ name, value }]
  const dadosGrafico = Object.entries(distribuicao).map(([status, total]) => ({
    name: status,
    value: total,
  }));

  return (
    <div className="grafico-container">
      <h3>Distribuição por Status</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={dadosGrafico}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={90}
            label={({ name, value }) => `${name}: ${value}`}
          >
            {dadosGrafico.map((entrada) => (
              <Cell key={entrada.name} fill={CORES_STATUS[entrada.name]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
