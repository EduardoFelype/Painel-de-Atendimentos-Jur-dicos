import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// Recebe um array no formato [{ mes: "2021-04", total: 321 }, ...]
// e transforma em um gráfico de linha mostrando a evolução mensal.
export function GraficoEvolucao({ evolucaoMensal }) {
  return (
    <div className="grafico-container">
      <h3>Evolução Mensal de Atendimentos</h3>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={evolucaoMensal}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="mes" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
