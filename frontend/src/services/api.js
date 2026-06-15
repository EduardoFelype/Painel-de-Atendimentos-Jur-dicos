import axios from "axios";

// URL base da nossa API. Em um projeto real, isso viria de uma variável
// de ambiente (.env), mas para manter simples deixamos fixo aqui.
const api = axios.create({
  baseURL: "http://localhost:3001/api",
});

// Busca a lista de atendimentos, aplicando filtros e paginação.
// "params" é um objeto que pode conter: status, cliente, advogado,
// areaJuridica, page, limit. O axios converte isso em query string.
export async function buscarAtendimentos(params) {
  const resposta = await api.get("/atendimentos", { params });
  return resposta.data;
}

// Busca os dados agregados para os cards e gráficos do dashboard.
export async function buscarResumo() {
  const resposta = await api.get("/atendimentos/resumo");
  return resposta.data;
}
