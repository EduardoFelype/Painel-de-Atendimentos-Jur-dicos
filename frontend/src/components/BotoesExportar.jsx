import Papa from "papaparse";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { buscarAtendimentos } from "../services/api";
import { formatarData, formatarMoeda } from "./TabelaAtendimentos";

// Componente com os botões "Exportar CSV" e "Exportar PDF".
//
// IMPORTANTE: o requisito pede que a exportação reflita EXATAMENTE
// os filtros/busca ativos, e não apenas os itens da página atual.
// Por isso, ao clicar, fazemos uma nova chamada à API pedindo um
// limite bem alto (1000), garantindo que todos os registros que
// batem com o filtro sejam incluídos — não só os 10 da tela.
export function BotoesExportar({ filtros }) {
  // Busca todos os atendimentos que batem com os filtros atuais,
  // ignorando a paginação da tela.
  async function buscarTodosFiltrados() {
    const resposta = await buscarAtendimentos({ ...filtros, page: 1, limit: 1000 });
    return resposta.dados;
  }

  // Monta as linhas no formato usado tanto pelo CSV quanto pelo PDF
  function montarLinhas(atendimentos) {
    return atendimentos.map((item) => ({
      Cliente: item.cliente,
      Data: formatarData(item.data),
      Hora: item.hora,
      Advogado: item.advogado,
      "Área Jurídica": item.areaJuridica,
      Status: item.status,
      Valor: formatarMoeda(item.valor),
    }));
  }

  async function exportarCSV() {
    const atendimentos = await buscarTodosFiltrados();

    if (atendimentos.length === 0) {
      alert("Não há dados para exportar com os filtros atuais.");
      return;
    }

    const linhas = montarLinhas(atendimentos);
    const csv = Papa.unparse(linhas);

    // Cria um arquivo temporário em memória e dispara o download
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "atendimentos.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  async function exportarPDF() {
    const atendimentos = await buscarTodosFiltrados();

    if (atendimentos.length === 0) {
      alert("Não há dados para exportar com os filtros atuais.");
      return;
    }

    const linhas = montarLinhas(atendimentos);
    const doc = new jsPDF();

    doc.text("Relatório de Atendimentos Jurídicos", 14, 15);

    // autoTable monta a tabela automaticamente a partir das colunas e linhas
    autoTable(doc, {
      startY: 22,
      head: [Object.keys(linhas[0])],
      body: linhas.map((linha) => Object.values(linha)),
      styles: { fontSize: 8 },
    });

    doc.save("atendimentos.pdf");
  }

  return (
    <div className="botoes-exportar">
      <button onClick={exportarCSV}>Exportar CSV</button>
      <button onClick={exportarPDF}>Exportar PDF</button>
    </div>
  );
}
