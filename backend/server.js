import express from "express";
import cors from "cors";
import atendimentosRoutes from "./routes/atendimentosRoutes.js";

const app = express();
const PORT = process.env.PORT || 3001;

// Habilita CORS para que o front-end (React, rodando em outra porta) consiga
// fazer requisições para essa API sem ser bloqueado pelo navegador.
app.use(cors());

// Permite que o Express entenda corpos de requisição em JSON
app.use(express.json());

// Todas as rotas de atendimentos ficam prefixadas com /api
app.use("/api", atendimentosRoutes);

// Rota simples para verificar se a API está no ar
app.get("/", (req, res) => {
  res.json({ mensagem: "API de Atendimentos Jurídicos no ar 🚀" });
});

// Middleware para rotas não encontradas (404)
// Fica sempre depois de todas as rotas definidas acima
app.use((req, res) => {
  res.status(404).json({
    sucesso: false,
    mensagem: "Rota não encontrada.",
  });
});

// Middleware de tratamento de erros genéricos (500)
// Captura erros que não foram tratados dentro dos controllers
app.use((err, req, res, next) => {
  console.error("Erro não tratado:", err);
  res.status(500).json({
    sucesso: false,
    mensagem: "Erro interno do servidor.",
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
