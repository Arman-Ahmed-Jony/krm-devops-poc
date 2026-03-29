<script setup lang="ts">
import { computed, onMounted, ref } from "vue";

export type Todo = {
  id: string;
  text: string;
  completed: boolean;
};

const baseUrl = (
  import.meta.env.VITE_API_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

const todos = ref<Todo[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const newText = ref("");

const hasItems = computed(() => todos.value.length > 0);

async function fetchTodos() {
  loading.value = true;
  error.value = null;
  try {
    const res = await fetch(`${baseUrl}/api/todos`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    todos.value = await res.json();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load todos";
  } finally {
    loading.value = false;
  }
}

async function addTodo() {
  const text = newText.value.trim();
  if (!text) return;
  error.value = null;
  try {
    const res = await fetch(`${baseUrl}/api/todos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const todo: Todo = await res.json();
    todos.value = [...todos.value, todo];
    newText.value = "";
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to add todo";
  }
}

async function toggleTodo(todo: Todo) {
  error.value = null;
  try {
    const res = await fetch(`${baseUrl}/api/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const updated: Todo = await res.json();
    todos.value = todos.value.map((t) => (t.id === updated.id ? updated : t));
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to update";
  }
}

async function removeTodo(id: string) {
  error.value = null;
  try {
    const res = await fetch(`${baseUrl}/api/todos/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
    todos.value = todos.value.filter((t) => t.id !== id);
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to delete";
  }
}

onMounted(fetchTodos);
</script>

<template>
  <div class="app">
    <header class="header">
      <h1>Todos</h1>
      <p class="sub">API: {{ baseUrl }}</p>
    </header>

    <form class="add" @submit.prevent="addTodo">
      <input
        v-model="newText"
        type="text"
        placeholder="What needs doing?"
        aria-label="New todo"
        autocomplete="off"
      />
      <button type="submit">Add</button>
    </form>

    <p v-if="loading" class="hint">Loading…</p>
    <p v-else-if="error" class="err" role="alert">{{ error }}</p>
    <p v-else-if="!hasItems" class="hint empty">No todos yet.</p>

    <ul v-else class="list">
      <li
        v-for="item in todos"
        :key="item.id"
        :class="{ done: item.completed }"
      >
        <label class="row">
          <input
            type="checkbox"
            :checked="item.completed"
            @change="toggleTodo(item)"
          />
          <span class="text">{{ item.text }}</span>
        </label>
        <button
          type="button"
          class="del"
          :aria-label="'Delete ' + item.text"
          @click="removeTodo(item.id)"
        >
          Remove
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.app {
  max-width: 32rem;
  margin: 0 auto;
  padding: 2rem 1.25rem;
}
.header {
  margin-bottom: 1.5rem;
}
.header h1 {
  margin: 0 0 0.25rem;
  font-size: 1.75rem;
  font-weight: 650;
  letter-spacing: -0.02em;
}
.sub {
  margin: 0;
  font-size: 0.8rem;
  color: var(--muted);
  word-break: break-all;
}
.add {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}
.add input {
  flex: 1;
  padding: 0.55rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: inherit;
  font-size: 1rem;
}
.add button {
  padding: 0.55rem 1rem;
  border: none;
  border-radius: 8px;
  background: var(--accent);
  color: var(--accent-fg);
  font-weight: 600;
  cursor: pointer;
}
.add button:hover {
  filter: brightness(1.06);
}
.hint {
  color: var(--muted);
  font-size: 0.9rem;
}
.err {
  color: var(--danger);
  font-size: 0.9rem;
}
.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
}
.list li.done .text {
  text-decoration: line-through;
  opacity: 0.65;
}
.row {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex: 1;
  min-width: 0;
  cursor: pointer;
}
.text {
  overflow: hidden;
  text-overflow: ellipsis;
}
.del {
  flex-shrink: 0;
  padding: 0.35rem 0.6rem;
  font-size: 0.8rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}
.del:hover {
  color: var(--danger);
  border-color: var(--danger);
}
</style>
