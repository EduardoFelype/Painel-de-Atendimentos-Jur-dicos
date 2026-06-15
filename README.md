# Painel de Atendimentos Jurídicos

Aplicação web full stack para visualização, busca e análise de dados de
atendimentos jurídicos de um escritório de advocacia. Desenvolvida como
teste técnico para a vaga de **Desenvolvedor Full Stack Júnior**.

O projeto é dividido em duas partes:

- **`backend/`** — API REST em Node.js + Express
- **`frontend/`** — Interface em React (Vite)

---

## Sumário

- [Como executar o projeto](#como-executar-o-projeto)
  - [1. Back-end](#1-back-end)
  - [2. Front-end](#2-front-end)
- [Endpoints da API](#endpoints-da-api)
- [Dependências utilizadas](#dependências-utilizadas)
- [Decisões técnicas](#decisões-técnicas)
- [Limitações conhecidas](#limitações-conhecidas)
- [Melhorias futuras](#melhorias-futuras)

---

## Como executar o projeto

É necessário ter o **Node.js** instalado (recomendado versão 18 ou superior,
pois o projeto usa `node --watch` e ES Modules).

O backend e o frontend são executados **separadamente**, em dois terminais.

### 1. Back-end

```bash
cd backend
npm install
npm run dev
```

O servidor sobe em `http://localhost:3001`.

Para verificar se está funcionando, acesse `http://localhost:3001/` no
navegador — deve retornar:

```json
{ "mensagem": "API de Atendimentos Jurídicos no ar 🚀" }
```

> O script `npm run dev` usa `node --watch`, que reinicia o servidor
> automaticamente a cada alteração nos arquivos. Para rodar sem essa
> funcionalidade, use `npm start`.

### 2. Front-end

Em um **segundo terminal**:

```bash
cd frontend
npm install
npm run dev
```

A aplicação React sobe em `http://localhost:5173` (porta padrão do Vite) e
já está configurada para consumir a API em `http://localhost:3001`.

> **Importante:** o backend precisa estar rodando antes (ou ao mesmo tempo)
> para que o dashboard carregue os dados corretamente.

---

## Endpoints da API

| Método | Rota                       | Descrição                                                                 |
| ------ | -------------------------- | -------------------------------------------------------------------------- |
| GET    | `/api/atendimentos`        | Lista atendimentos, com filtros e paginação                                |
| GET    | `/api/atendimentos/:id`     | Retorna um atendimento específico pelo `id`                                |
| GET    | `/api/atendimentos/resumo`  | Retorna dados agregados (KPIs e gráficos) usados no dashboard              |

### Query params disponíveis em `/api/atendimentos`

| Parâmetro     | Tipo   | Descrição                                                                      |
| ------------- | ------ | -------------------------------------------------------------------------------- |
| `q`           | string | Busca textual: procura o termo em **cliente**, **advogado** e **área jurídica**  |
| `status`      | string | Filtra por status exato (`Concluído`, `Cancelado`, `Agendado`)                   |
| `areaJuridica`| string | Filtra por área jurídica exata                                                    |
| `cliente`     | string | Filtro adicional por nome do cliente (busca parcial)                             |
| `advogado`    | string | Filtro adicional por nome do advogado (busca parcial)                            |
| `page`        | number | Número da página (padrão: `1`)                                                    |
| `limit`       | number | Itens por página (padrão: `10`)                                                   |

**Exemplo:**

```
GET /api/atendimentos?q=trabalhista&status=Cancelado&page=1&limit=10
```

### Formato de resposta

Todas as respostas seguem o padrão:

```json
{
  "sucesso": true,
  "dados": [ /* ... */ ],
  "paginacao": {
    "page": 1,
    "limit": 10,
    "totalItens": 499,
    "totalPages": 50
  }
}
```

Em caso de erro:

```json
{
  "sucesso": false,
  "mensagem": "Descrição do erro"
}
```

| Código | Quando ocorre                                              |
| ------ | ----------------------------------------------------------- |
| `400`  | Parâmetros de paginação inválidos (ex: `page=abc`)          |
| `404`  | Atendimento não encontrado / rota inexistente               |
| `500`  | Erro interno (ex: falha ao ler o arquivo de dados)          |

---

## Dependências utilizadas

### Back-end

| Pacote     | Motivo                                                                              |
| ---------- | -------------------------------------------------------------------------------------- |
| `express`  | Framework para criar a API REST, rotas e middlewares de forma simples                  |
| `cors`     | Libera requisições de origens diferentes, permitindo que o React (porta 5173) consuma a API (porta 3001) |

### Front-end

| Pacote            | Motivo                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------ |
| `react`           | Biblioteca principal para construção da interface                                          |
| `vite`            | Ferramenta de build/dev server — mais rápida que o Create React App                        |
| `axios`           | Cliente HTTP para consumir a API (sintaxe mais prática que `fetch` para query params e tratamento de erro) |
| `recharts`        | Biblioteca de gráficos para React — usada nos gráficos de pizza (status) e linha (evolução mensal) |
| `papaparse`       | Converte os dados filtrados em CSV para exportação                                          |
| `jspdf` + `jspdf-autotable` | Geração do relatório em PDF a partir dos dados filtrados, com tabela formatada automaticamente |

---

## Decisões técnicas

- **ES Modules (`import`/`export`) em todo o projeto**: tanto o backend
  quanto o frontend usam a mesma sintaxe de módulos, o que padroniza o
  código e facilita a leitura.

- **Sem banco de dados**: conforme solicitado, os dados vêm de um arquivo
  `atendimentos.json` (`backend/data/atendimentos.json`), lido a cada
  requisição. Para o volume de dados do projeto (499 registros), essa
  leitura é praticamente instantânea e mantém o código simples.

- **Endpoint `/resumo` separado**: os KPIs (Total de Atendimentos,
  Concluídos, Cancelados, Receita Total) e os dados dos gráficos são
  calculados sobre **todos** os registros, em um endpoint próprio. Isso
  evita que os cards mostrem números incorretos baseados apenas na página
  atual da tabela.

- **Busca textual unificada (`q`)**: o campo de busca do frontend envia um
  único parâmetro `q`, que o backend compara (com `OR`) contra `cliente`,
  `advogado` e `areaJuridica`. Já os filtros de status e área jurídica
  (dropdowns) usam comparação exata e se combinam com `q` via `AND` —
  ou seja, é possível buscar "trabalhista" e filtrar por status
  "Cancelado" ao mesmo tempo.

- **Debounce na busca (400ms)**: a busca em tempo real não dispara uma
  requisição a cada tecla digitada. Um pequeno atraso aguarda o usuário
  parar de digitar antes de consultar a API, reduzindo o número de
  chamadas sem prejudicar a sensação de "tempo real".

- **Exportação reflete os filtros, não a página**: ao clicar em "Exportar
  CSV/PDF", o frontend faz uma nova requisição à API com os mesmos
  filtros/busca ativos, mas pedindo até 1000 itens (acima do total de
  499), garantindo que **todos** os registros que batem com o filtro
  sejam exportados — não apenas os 10 da página visível.

- **Organização em hooks + services**: toda comunicação com a API fica
  centralizada em `src/services/api.js`. A lógica de busca de dados
  (estado, loading, erro) fica em hooks customizados
  (`useAtendimentos`, `useResumo`), separada dos componentes visuais.

- **CSS puro, mobile-first**: sem frameworks de CSS. O layout é pensado
  primeiro para telas pequenas (cards e filtros em coluna única) e, a
  partir de 768px (`@media (min-width: 768px)`), os elementos se
  reorganizam em grade (4 colunas de KPI, 2 colunas de gráficos, filtros
  em linha).

### Sobre os dados (`atendimentos.json`)

O arquivo mock foi construído a partir de uma planilha real de agendamentos
(datas, horários, advogados e organização). Por questões de privacidade
(LGPD), os nomes dos clientes foram substituídos por nomes fictícios e o CPF
foi removido.

Os campos **`areaJuridica`**, **`status`** e **`valor`** não existiam na
planilha original nesse formato — foram **gerados de forma plausível** para
viabilizar os requisitos do dashboard (KPIs de Concluído/Cancelado, Receita
Total, distribuição por área jurídica). Essa etapa de modelagem foi
necessária porque a fonte original não continha uma classificação de
status/área compatível com os requisitos do teste.

---

## Limitações conhecidas

- A exportação usa um limite fixo (`limit=1000`) para buscar "todos" os
  registros filtrados, partindo do princípio de que a base nunca passa
  desse número. Em uma base maior, seria necessário um endpoint de
  exportação dedicado.
- Não há testes automatizados (unitários ou end-to-end).
- Não há autenticação/autorização — não fazia parte dos requisitos.
- A URL da API está fixa em `src/services/api.js` (`http://localhost:3001/api`),
  em vez de vir de uma variável de ambiente.

## Melhorias futuras

- Migrar a fonte de dados para um banco real (ex: SQLite ou PostgreSQL),
  mantendo a mesma API.
- Adicionar testes com Vitest (frontend) e Jest/Supertest (backend).
- Criar um endpoint `/api/atendimentos/exportar` dedicado, que devolva
  todos os itens filtrados sem depender de um limite fixo.
- Mover a URL da API para uma variável de ambiente (`.env`).
- Aplicar code splitting (import dinâmico) no `jsPDF`, que atualmente é
  o maior chunk do bundle.
