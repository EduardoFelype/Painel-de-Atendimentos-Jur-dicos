// Componente simples para exibir mensagens de erro de forma padronizada.
export function ErroMensagem({ mensagem }) {
  return <p className="erro">⚠️ {mensagem}</p>;
}
