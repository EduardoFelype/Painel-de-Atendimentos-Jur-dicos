// Componente de paginação simples: botões de anterior/próxima página
// e indicação da página atual em relação ao total.
export function Paginacao({ paginaAtual, totalPages, onMudarPagina }) {
  const podeVoltar = paginaAtual > 1;
  const podeAvancar = paginaAtual < totalPages;

  return (
    <div className="paginacao">
      <button disabled={!podeVoltar} onClick={() => onMudarPagina(paginaAtual - 1)}>
        ◀ Anterior
      </button>

      <span>
        Página {paginaAtual} de {totalPages || 1}
      </span>

      <button disabled={!podeAvancar} onClick={() => onMudarPagina(paginaAtual + 1)}>
        Próxima ▶
      </button>
    </div>
  );
}
