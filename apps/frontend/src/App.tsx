import { FormEvent, useEffect, useState } from 'react';
import './App.css';

type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

const apiBase = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(localStorage.getItem('todo-token') ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const createHeaders = (): HeadersInit => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  };

  const fetchTodos = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${apiBase}/todos`, {
        headers: createHeaders(),
      });
      if (!response.ok) {
        throw new Error('Failed to load todos');
      }
      const data = await response.json();
      setTodos(data);
    } catch (_err) { // eslint-disable-line @typescript-eslint/no-unused-vars
      setError('Unable to load todos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTodos();
    }
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveToken = (value: string) => {
    localStorage.setItem('todo-token', value);
    setToken(value);
  };

  const handleAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const endpoint = authMode === 'login' ? 'login' : 'register';
    try {
      const response = await fetch(`${apiBase}/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error('Authentication failed');
      }

      if (authMode === 'login') {
        const data = await response.json();
        saveToken(data.accessToken);
      } else {
        await response.json();
        setAuthMode('login');
        setError('Registration complete. Please log in.');
      }
    } catch (_err) { // eslint-disable-line @typescript-eslint/no-unused-vars
      setError('Unable to authenticate');
    }
  };

  const logout = () => {
    localStorage.removeItem('todo-token');
    setToken('');
    setTodos([]);
  };

  const addTodo = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;
    setError(null);

    try {
      const response = await fetch(`${apiBase}/todos`, {
        method: 'POST',
        headers: createHeaders(),
        body: JSON.stringify({ title: title.trim() }),
      });
      const todo = await response.json();
      setTodos((current) => [...current, todo]);
      setTitle('');
    } catch (_err) { // eslint-disable-line @typescript-eslint/no-unused-vars
      setError('Unable to add todo');
    }
  };

  const toggleTodo = async (todo: Todo) => {
    setError(null);
    try {
      const response = await fetch(`${apiBase}/todos/${todo.id}`, {
        method: 'PATCH',
        headers: createHeaders(),
        body: JSON.stringify({ completed: !todo.completed }),
      });
      const updated = await response.json();
      setTodos((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (_err) { // eslint-disable-line @typescript-eslint/no-unused-vars
      setError('Unable to update todo');
    }
  };

  const removeTodo = async (id: number) => {
    setError(null);
    try {
      await fetch(`${apiBase}/todos/${id}`, {
        method: 'DELETE',
        headers: createHeaders(),
      });
      setTodos((current) => current.filter((todo) => todo.id !== id));
    } catch (_err) { // eslint-disable-line @typescript-eslint/no-unused-vars
      setError('Unable to delete todo');
    }
  };

  if (!token) {
    return (
      <div className="app-shell">
        <header>
          <h1>Todo App</h1>
        </header>

        <form className="todo-form" onSubmit={handleAuth}>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Username"
          />
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
          />
          <button type="submit">
            {authMode === 'login' ? 'Log in' : 'Register'}
          </button>
        </form>

        <button
          className="auth-toggle"
          onClick={() => {
            setError(null);
            setAuthMode(authMode === 'login' ? 'register' : 'login');
          }}
        >
          {authMode === 'login'
            ? 'Need an account? Register'
            : 'Already have an account? Log in'}
        </button>

        {error ? <p className="error-message">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header>
        <div className="todo-header-row">
          <h1>Todo App</h1>
          <button className="logout" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <form className="todo-form" onSubmit={addTodo}>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Add a new todo"
        />
        <button type="submit">Add</button>
      </form>

      {error ? <p className="error-message">{error}</p> : null}
      {loading ? <p>Loading todos…</p> : null}

      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} className={todo.completed ? 'completed' : ''}>
            <button className="checkbox" onClick={() => toggleTodo(todo)}>
              {todo.completed ? '✓' : '○'}
            </button>
            <span>{todo.title}</span>
            <button className="delete" onClick={() => removeTodo(todo.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
