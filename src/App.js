/* --------------------------------------------
*    JEFFERSON LUCAS PEREIRA SILVA - 5121147
*  --------------------------------------------
*/
import React, { createContext, useContext, useReducer, useState, useMemo } from "react";

/*
 * --------------------------------------------
 * Contexto Global de Tarefas (useReducer + useContext)
 * --------------------------------------------
 */

const TaskContext = createContext();

const initialState = {
  tasks: [],             // { id, titulo, concluído }
  filter: "all",         // "todas" | "concluído" | "pendente"
};

function taskReducer(state, action) {
  switch (action.type) {
    case "ADICIONAR_TAREFA": {
      const title = (action.title || "").trim();
      if (!title) return state;

      const newTask = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, // ID simples
        title,
        completed: false,
      };
      return { ...state, tasks: [newTask, ...state.tasks] };
    }

    case "ALTERNAR_TAREFA": {
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id ? { ...t, completed: !t.completed } : t
        ),
      };
    }

    case "SET_FILTRO": {
      return { ...state, filter: action.filter };
    }

    case "REMOVER_CONCLUIDAS": {
      return { ...state, tasks: state.tasks.filter((t) => !t.completed) };
    }

    default:
      return state;
  }
}

/**
 * --------------------------------------------
 *         Declaração de Componentes
 * --------------------------------------------
 */

function App() {
  const [state, dispatch] = useReducer(taskReducer, initialState);
  const contextValue = useMemo(() => ({ state, dispatch }), [state, dispatch]);

  const [text, setText] = useState("");

  const handleAdd = (e) => {
    e.preventDefault();
    dispatch({ type: "ADICIONAR_TAREFA", title: text });
    setText("");
  };

  const pendingCount = state.tasks.filter((t) => !t.completed).length;
  const doneCount = state.tasks.length - pendingCount;

  return (
    <TaskContext.Provider value={contextValue}>
      <div style={styles.container}>
        <h1 style={styles.title}>Gerenciador de Tarefas</h1>

        {/* Formulário para adicionar uma nova tarefa */}
        <form onSubmit={handleAdd} style={styles.form}>
          <input
            type="text"
            placeholder="Digite a tarefa e pressione Enter"
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={styles.input}
          />
          <button type="submit" style={styles.addButton}>
            Adicionar
          </button>
        </form>

        {/* Filtros */}
        <Filters />

        {/* Lista */}
        <ListaDeTarefas />

        {/* Rodapé com totalizadores */}
        <div style={styles.footer}>
          <small>
            Total: {state.tasks.length} • Pendentes: {pendingCount} • Concluídas: {doneCount}
          </small>
          {doneCount > 0 && (
            <button
              style={styles.clearButton}
              onClick={() => dispatch({ type: "REMOVER_CONCLUIDAS" })}
            >
              Remover concluídas
            </button>
          )}
        </div>
      </div>
    </TaskContext.Provider>
  );
}

function Filters() {
  const { state, dispatch } = useContext(TaskContext);

  const makeButton = (label, value) => (
    <button
      onClick={() => dispatch({ type: "SET_FILTRO", filter: value })}
      style={{
        ...styles.filterButton,
        ...(state.filter === value ? styles.filterButtonActive : {}),
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={styles.filters}>
      {makeButton("Todas", "all")}
      {makeButton("Concluídas", "done")}
      {makeButton("Pendentes", "pending")}
    </div>
  );
}

function ListaDeTarefas() {
  const { state } = useContext(TaskContext);

  const filteredTasks = state.tasks.filter((t) => {
    if (state.filter === "done") return t.completed;
    if (state.filter === "pending") return !t.completed;
    return true; // "todos"
  });

  if (filteredTasks.length === 0) {
    const label =
      state.filter === "done"
        ? "concluída"
        : state.filter === "pending"
        ? "pendente"
        : "registrada";
    return <p style={styles.empty}>Nenhuma tarefa {label}.</p>;
  }

  return (
    <ul style={styles.list}>
      {filteredTasks.map((task) => (
        <Tarefa key={task.id} task={task} />
      ))}
    </ul>
  );
}

function Tarefa({ task }) {
  const { dispatch } = useContext(TaskContext);

  return (
    <li style={styles.listItem}>
      <label style={styles.taskLabel}>
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => dispatch({ type: "ALTERNAR_TAREFA", id: task.id })}
        />
        <span style={task.completed ? styles.taskDone : styles.taskText}>
          {task.title}
        </span>
      </label>
    </li>
  );
}

/**
 * --------------------------------------------
 *            Definições de Estilos
 * --------------------------------------------
 */
const styles = {
  container: {
    maxWidth: 640,
    margin: "32px auto",
    padding: 16,
    borderRadius: 8,
    border: "1px solid #ccc",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
  },
  title: { marginBottom: 12 },
  form: { display: "flex", gap: 8, marginBottom: 16 },
  input: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: 6,
    border: "1px solid #ccc",
    outline: "none",
  },
  addButton: {
    padding: "10px 14px",
    borderRadius: 6,
    background: "#1976d2",
    color: "#fff",
    border: 0,
    cursor: "pointer",
  },
  filters: { display: "flex", gap: 8, marginBottom: 12 },
  filterButton: {
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #ccc",
    background: "#f9f9f9",
    cursor: "pointer",
  },
  filterButtonActive: {
    background: "#1976d2",
    color: "#fff",
    borderColor: "#1976d2",
  },
  list: { listStyle: "none", padding: 0, margin: 0 },
  listItem: {
    display: "flex",
    alignItems: "center",
    padding: "8px 0",
    borderBottom: "1px solid #eee",
  },
  taskLabel: { display: "flex", gap: 10, alignItems: "center" },
  taskText: { fontSize: 16 },
  taskDone: { fontSize: 16, color: "#777", textDecoration: "line-through" },
  empty: { color: "#666", fontStyle: "italic", padding: "8px 0" },
  footer: {
    marginTop: 16,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  clearButton: {
    padding: "6px 10px",
    borderRadius: 6,
    border: "1px solid #e57373",
    background: "#ffcdd2",
    color: "#b71c1c",
    cursor: "pointer",
  },
};

export default App;