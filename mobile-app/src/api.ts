// Change this to your computer's local IP (e.g. http://192.168.1.5:4000)
// or your AWS EC2 public IP after deployment. "localhost" does not work on a phone.
export const API_URL = "http://192.168.1.5:4000";

export type Task = { id: number; title: string; done: boolean };

async function request<T>(path: string, method = "GET", body?: unknown, token?: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || "Request failed");
  return data as T;
}

export const api = {
  register: (email: string, password: string) =>
    request<{ token: string }>("/auth/register", "POST", { email, password }),
  login: (email: string, password: string) =>
    request<{ token: string }>("/auth/login", "POST", { email, password }),
  listTasks: (token: string) => request<Task[]>("/tasks", "GET", undefined, token),
  addTask: (token: string, title: string) => request<Task>("/tasks", "POST", { title }, token),
  toggleTask: (token: string, task: Task) =>
    request<Task>(`/tasks/${task.id}`, "PATCH", { done: !task.done }, token),
  deleteTask: (token: string, id: number) => request<void>(`/tasks/${id}`, "DELETE", undefined, token),
};
