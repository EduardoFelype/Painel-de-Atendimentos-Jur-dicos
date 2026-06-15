import { useState, useEffect } from "react";
import { buscarResumo } from "../services/api";

// Hook responsável por buscar os dados agregados (KPIs e gráficos)
// usados no topo do dashboard. É buscado apenas uma vez, ao montar a página.
export function useResumo() {
  const [resumo, setResumo] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    async function carregar() {
      try {
        const resposta = await buscarResumo();
        setResumo(resposta.dados);
      } catch (err) {
        setErro("Não foi possível carregar os indicadores do dashboard.");
      } finally {
        setCarregando(false);
      }
    }

    carregar();
  }, []);

  return { resumo, carregando, erro };
}
