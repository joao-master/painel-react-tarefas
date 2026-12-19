// Camada de acesso aos dados das tarefas.
//
// O painel foi feito para consumir uma API REST de tarefas
// (GET/POST/PUT/DELETE em /tarefas), como a API de Tarefas em
// C# que está no meu GitHub.
//
// Para a página funcionar sozinha, sem backend rodando, quando a
// API não responde ela usa o localStorage do navegador como
// reserva. A tela mostra um aviso quando está nesse modo.
//
// Para apontar para a API de verdade, copie o .env.example para
// .env (ele já vem com a porta da API em C#):
//   VITE_API_URL=http://localhost:5012

// Tira a barra do final, se tiver, para não montar "//tarefas".
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const CHAVE_LOCAL = "painel-tarefas-local";

const tarefasIniciais = [
  { id: 1, titulo: "Estudar React", descricao: "Componentes, props e useState", concluida: true },
  { id: 2, titulo: "Publicar o analisador de logs", descricao: "Subir no GitHub e colocar no LinkedIn", concluida: false },
  { id: 3, titulo: "Revisar videoaulas da PCMG", descricao: "Medicina Legal e Informática", concluida: false },
];

function lerLocal() {
  const salvo = localStorage.getItem(CHAVE_LOCAL);
  if (salvo) return JSON.parse(salvo);
  localStorage.setItem(CHAVE_LOCAL, JSON.stringify(tarefasIniciais));
  return tarefasIniciais;
}

function salvarLocal(tarefas) {
  localStorage.setItem(CHAVE_LOCAL, JSON.stringify(tarefas));
}

// Tenta falar com a API. Se não tiver API configurada ou ela não
// responder, cai para o modo local e avisa quem chamou.
async function chamarApi(caminho, opcoes) {
  if (!API_URL) throw new Error("sem API configurada");
  const resposta = await fetch(`${API_URL}${caminho}`, {
    headers: { "Content-Type": "application/json" },
    ...opcoes,
  });
  if (!resposta.ok) throw new Error(`API respondeu ${resposta.status}`);
  return resposta.status === 204 ? null : resposta.json();
}

export async function listarTarefas() {
  try {
    const tarefas = await chamarApi("/tarefas");
    return { tarefas, modoLocal: false };
  } catch {
    return { tarefas: lerLocal(), modoLocal: true };
  }
}

export async function criarTarefa(dados, tarefasAtuais) {
  try {
    const nova = await chamarApi("/tarefas", {
      method: "POST",
      body: JSON.stringify(dados),
    });
    return { tarefas: [...tarefasAtuais, nova], modoLocal: false };
  } catch {
    const nova = { ...dados, id: Date.now(), concluida: false };
    const tarefas = [...tarefasAtuais, nova];
    salvarLocal(tarefas);
    return { tarefas, modoLocal: true };
  }
}

export async function atualizarTarefa(tarefa, tarefasAtuais) {
  const tarefas = tarefasAtuais.map((t) => (t.id === tarefa.id ? tarefa : t));
  try {
    await chamarApi(`/tarefas/${tarefa.id}`, {
      method: "PUT",
      body: JSON.stringify(tarefa),
    });
    return { tarefas, modoLocal: false };
  } catch {
    salvarLocal(tarefas);
    return { tarefas, modoLocal: true };
  }
}

export async function apagarTarefa(id, tarefasAtuais) {
  const tarefas = tarefasAtuais.filter((t) => t.id !== id);
  try {
    await chamarApi(`/tarefas/${id}`, { method: "DELETE" });
    return { tarefas, modoLocal: false };
  } catch {
    salvarLocal(tarefas);
    return { tarefas, modoLocal: true };
  }
}
