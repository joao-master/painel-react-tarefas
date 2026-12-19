import { useEffect, useMemo, useState } from "react";
import {
  listarTarefas,
  criarTarefa,
  atualizarTarefa,
  apagarTarefa,
} from "./api.js";

// Painel de tarefas em React.
// Mostra a lista vinda da API (ou do navegador, no modo local),
// com busca, filtro por situação e as operações de criar,
// concluir/reabrir e apagar.
export default function App() {
  const [tarefas, setTarefas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [modoLocal, setModoLocal] = useState(false);

  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("todas"); // todas | abertas | concluidas

  const [novoTitulo, setNovoTitulo] = useState("");
  const [novaDescricao, setNovaDescricao] = useState("");

  // Ao abrir a página, busca as tarefas.
  useEffect(() => {
    listarTarefas()
      .then(({ tarefas, modoLocal }) => {
        setTarefas(tarefas);
        setModoLocal(modoLocal);
      })
      .catch(() => setErro("Não consegui carregar as tarefas. Tente recarregar a página."))
      .finally(() => setCarregando(false));
  }, []);

  // A lista que aparece na tela já passa pela busca e pelo filtro.
  const tarefasVisiveis = useMemo(() => {
    return tarefas.filter((tarefa) => {
      const combinaBusca =
        tarefa.titulo.toLowerCase().includes(busca.toLowerCase()) ||
        (tarefa.descricao || "").toLowerCase().includes(busca.toLowerCase());
      const combinaFiltro =
        filtro === "todas" ||
        (filtro === "abertas" && !tarefa.concluida) ||
        (filtro === "concluidas" && tarefa.concluida);
      return combinaBusca && combinaFiltro;
    });
  }, [tarefas, busca, filtro]);

  const totalAbertas = tarefas.filter((t) => !t.concluida).length;

  async function aoCriar(evento) {
    evento.preventDefault();
    if (!novoTitulo.trim()) return;
    const { tarefas: atualizadas, modoLocal } = await criarTarefa(
      { titulo: novoTitulo.trim(), descricao: novaDescricao.trim() },
      tarefas
    );
    setTarefas(atualizadas);
    setModoLocal(modoLocal);
    setNovoTitulo("");
    setNovaDescricao("");
  }

  async function aoAlternarConcluida(tarefa) {
    const { tarefas: atualizadas, modoLocal } = await atualizarTarefa(
      { ...tarefa, concluida: !tarefa.concluida },
      tarefas
    );
    setTarefas(atualizadas);
    setModoLocal(modoLocal);
  }

  async function aoApagar(tarefa) {
    const { tarefas: atualizadas, modoLocal } = await apagarTarefa(tarefa.id, tarefas);
    setTarefas(atualizadas);
    setModoLocal(modoLocal);
  }

  return (
    <main className="pagina">
      <header>
        <h1>Painel de Tarefas</h1>
        <p>
          {tarefas.length} tarefa(s) no total, {totalAbertas} em aberto.
        </p>
        {modoLocal && (
          <p className="aviso">
            Modo local: a API não respondeu, então as tarefas estão salvas
            neste navegador.
          </p>
        )}
      </header>

      <form className="nova-tarefa" onSubmit={aoCriar}>
        <input
          value={novoTitulo}
          onChange={(e) => setNovoTitulo(e.target.value)}
          placeholder="Título da tarefa"
          aria-label="Título da tarefa"
        />
        <input
          value={novaDescricao}
          onChange={(e) => setNovaDescricao(e.target.value)}
          placeholder="Descrição (opcional)"
          aria-label="Descrição da tarefa"
        />
        <button type="submit">Adicionar</button>
      </form>

      <section className="ferramentas">
        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar tarefa..."
          aria-label="Buscar tarefa"
        />
        <div className="filtros">
          {[
            ["todas", "Todas"],
            ["abertas", "Em aberto"],
            ["concluidas", "Concluídas"],
          ].map(([valor, rotulo]) => (
            <button
              key={valor}
              className={filtro === valor ? "ativo" : ""}
              onClick={() => setFiltro(valor)}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </section>

      {carregando && <p>Carregando tarefas...</p>}
      {erro && <p className="erro">{erro}</p>}
      {!carregando && !erro && tarefasVisiveis.length === 0 && (
        <p>Nenhuma tarefa encontrada com essa busca/filtro.</p>
      )}

      <ul className="lista">
        {tarefasVisiveis.map((tarefa) => (
          <li key={tarefa.id} className={tarefa.concluida ? "concluida" : ""}>
            <label>
              <input
                type="checkbox"
                checked={tarefa.concluida}
                onChange={() => aoAlternarConcluida(tarefa)}
              />
              <span>
                <strong>{tarefa.titulo}</strong>
                {tarefa.descricao && <small>{tarefa.descricao}</small>}
              </span>
            </label>
            <button className="apagar" onClick={() => aoApagar(tarefa)}>
              Apagar
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
