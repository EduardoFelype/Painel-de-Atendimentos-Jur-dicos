import { useState, useEffect } from "react";
import { buscarAtendimentos } from "../services/api";

// Hook responsável por buscar os atendimentos na API sempre que os
// filtros ou a página mudarem. Devolve os dados, o estado de loading,
// o estado de erro e as informações de paginação.
//
// IMPORTANTE: "filtros" é um objeto recriado a cada renderização do
// componente que usa esse hook (ex: { page: 1, limit: 10 }). Como
// {} !== {} em JavaScript mesmo com o mesmo conteúdo, usar "filtros"
// direto como dependência do useEffect causaria um loop infinito de
// requisições. Por isso comparamos o conteúdo via JSON.stringify.
export function useAtendimentos(filtros) {
  const [dados, setDados] = useState([]);
  const [paginacao, setPaginacao] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    let cancelado = false;

    async function carregar() {
      setCarregando(true);
      setErro(null);

      try {
        const resposta = await buscarAtendimentos(filtros);

        // Evita atualizar o estado se o componente já foi desmontado
        // ou se os filtros mudaram antes dessa resposta chegar.
        if (!cancelado) {
          setDados(resposta.dados);
          setPaginacao(resposta.paginacao);
        }
      } catch (err) {
        if (!cancelado) {
          setErro("Não foi possível carregar os atendimentos. Tente novamente.");
        }
      } finally {
        if (!cancelado) {
          setCarregando(false);
        }
      }
    }

    carregar();

    // Cleanup: se o efeito rodar de novo antes da resposta chegar,
    // marcamos essa execução como cancelada.
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(filtros)]);

  return { dados, paginacao, carregando, erro };
}
