// Componente simples para indicar que dados estão sendo carregados.
// Recebe uma mensagem opcional para dar contexto sobre o que está carregando.
export function Loading({ mensagem = "Carregando..." }) {
  return <p className="loading">{mensagem}</p>;
}
