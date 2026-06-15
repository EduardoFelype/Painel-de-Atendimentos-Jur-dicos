import { readFile } from "fs/promises";
import path from "path";

// Caminho do arquivo JSON que serve como nosso "banco de dados"
const DATA_PATH = path.join(process.cwd(), "data", "atendimentos.json");

// Função auxiliar: lê o arquivo JSON e devolve um array de atendimentos
async function carregarAtendimentos() {
  const conteudo = await readFile(DATA_PATH, "utf-8");
  return JSON.parse(conteudo);
}

// GET /api/atendimentos
// Lista os atendimentos com suporte a filtros (status, cliente, advogado, areaJuridica)
// e paginação (page, limit)
export async function listarAtendimentos(req, res) {
  try {
    const atendimentos = await carregarAtendimentos();

    const { status, cliente, advogado, areaJuridica, q, page = 1, limit = 10 } = req.query;

    // Aplica os filtros recebidos via query string.
    // Cada filtro só entra em ação se o parâmetro foi informado.
    let resultado = atendimentos;

    // Busca textual unificada: procura o termo em cliente, advogado
    // OU área jurídica ao mesmo tempo (usado pelo campo de busca do front).
    if (q) {
      const termo = q.toLowerCase();
      resultado = resultado.filter(
        (item) =>
          item.cliente.toLowerCase().includes(termo) ||
          item.advogado.toLowerCase().includes(termo) ||
          item.areaJuridica.toLowerCase().includes(termo)
      );
    }

    if (status) {
      resultado = resultado.filter(
        (item) => item.status.toLowerCase() === status.toLowerCase()
      );
    }

    if (cliente) {
      resultado = resultado.filter((item) =>
        item.cliente.toLowerCase().includes(cliente.toLowerCase())
      );
    }

    if (advogado) {
      resultado = resultado.filter((item) =>
        item.advogado.toLowerCase().includes(advogado.toLowerCase())
      );
    }

    if (areaJuridica) {
      resultado = resultado.filter(
        (item) => item.areaJuridica.toLowerCase() === areaJuridica.toLowerCase()
      );
    }

    // --- Paginação ---
    const pageNum = Number(page);
    const limitNum = Number(limit);

    // Validação simples dos parâmetros de paginação
    if (Number.isNaN(pageNum) || Number.isNaN(limitNum) || pageNum < 1 || limitNum < 1) {
      return res.status(400).json({
        sucesso: false,
        mensagem: "Os parâmetros 'page' e 'limit' devem ser números maiores que zero.",
      });
    }

    const totalItens = resultado.length;
    const totalPages = Math.ceil(totalItens / limitNum);

    const inicio = (pageNum - 1) * limitNum;
    const fim = inicio + limitNum;
    const itensPaginados = resultado.slice(inicio, fim);

    return res.status(200).json({
      sucesso: true,
      dados: itensPaginados,
      paginacao: {
        page: pageNum,
        limit: limitNum,
        totalItens,
        totalPages,
      },
    });
  } catch (erro) {
    console.error("Erro ao listar atendimentos:", erro);
    return res.status(500).json({
      sucesso: false,
      mensagem: "Erro interno ao buscar os atendimentos.",
    });
  }
}

// GET /api/atendimentos/:id
// Retorna um único atendimento pelo id
export async function buscarAtendimentoPorId(req, res) {
  try {
    const atendimentos = await carregarAtendimentos();
    const { id } = req.params;

    const atendimento = atendimentos.find((item) => String(item.id) === String(id));

    if (!atendimento) {
      return res.status(404).json({
        sucesso: false,
        mensagem: `Atendimento com id ${id} não foi encontrado.`,
      });
    }

    return res.status(200).json({
      sucesso: true,
      dados: atendimento,
    });
  } catch (erro) {
    console.error("Erro ao buscar atendimento:", erro);
    return res.status(500).json({
      sucesso: false,
      mensagem: "Erro interno ao buscar o atendimento.",
    });
  }
}

// GET /api/atendimentos/resumo
// Retorna os dados já agregados para os cards do dashboard e os gráficos
export async function buscarResumo(req, res) {
  try {
    const atendimentos = await carregarAtendimentos();

    const totalAtendimentos = atendimentos.length;

    const totalConcluidos = atendimentos.filter((item) => item.status === "Concluído").length;
    const totalCancelados = atendimentos.filter((item) => item.status === "Cancelado").length;
    const totalAgendados = atendimentos.filter((item) => item.status === "Agendado").length;

    // Receita total = soma do valor apenas dos atendimentos Concluídos
    const receitaTotal = atendimentos
      .filter((item) => item.status === "Concluído")
      .reduce((soma, item) => soma + item.valor, 0);

    // Distribuição por status (para o gráfico de pizza/barras)
    const distribuicaoStatus = {
      Concluído: totalConcluidos,
      Cancelado: totalCancelados,
      Agendado: totalAgendados,
    };

    // Evolução mensal: agrupa por ano-mês (ex: "2021-04")
    const evolucaoMensalMap = {};
    for (const item of atendimentos) {
      const mesAno = item.data.slice(0, 7); // "YYYY-MM"
      evolucaoMensalMap[mesAno] = (evolucaoMensalMap[mesAno] || 0) + 1;
    }

    // Transforma o mapa em array ordenado por data, formato melhor para gráficos
    const evolucaoMensal = Object.entries(evolucaoMensalMap)
      .sort(([mesA], [mesB]) => mesA.localeCompare(mesB))
      .map(([mes, total]) => ({ mes, total }));

    return res.status(200).json({
      sucesso: true,
      dados: {
        totalAtendimentos,
        totalConcluidos,
        totalCancelados,
        totalAgendados,
        receitaTotal: Number(receitaTotal.toFixed(2)),
        distribuicaoStatus,
        evolucaoMensal,
      },
    });
  } catch (erro) {
    console.error("Erro ao gerar resumo:", erro);
    return res.status(500).json({
      sucesso: false,
      mensagem: "Erro interno ao gerar o resumo do dashboard.",
    });
  }
}
