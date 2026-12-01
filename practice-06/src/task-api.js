import { ApiError } from "./api-client.js";
const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);
const ALLOWED_FILTERS = new Set(["completed", "priority", "categoryId", "q"]);
function invalidResponse(message) { return new ApiError(message, { kind: "invalid-response" }); }
function isPositiveSafeInteger(value) { return Number.isSafeInteger(value) && value > 0; }
export function isTask(value) {
  return Boolean(value && typeof value === "object" && isPositiveSafeInteger(value.id)
    && typeof value.title === "string" && value.title.trim().length >= 1 && value.title.trim().length <= 100
    && typeof value.completed === "boolean" && ALLOWED_PRIORITIES.has(value.priority)
    && isPositiveSafeInteger(value.categoryId));
}
export function isCategory(value) {
  return Boolean(value && typeof value === "object" && isPositiveSafeInteger(value.id)
    && typeof value.name === "string" && value.name.trim().length >= 1 && value.name.trim().length <= 100);
}
export function createTaskApi(client) {
  if (!client || typeof client.requestJson !== "function") throw new TypeError("Нужен HTTP-клиент с requestJson.");
  const request = client.requestJson.bind(client);
  function checkTask(payload) {
    if (!payload || !isTask(payload.data)) throw invalidResponse("Ответ не содержит корректную задачу.");
    return payload.data;
  }
  function checkId(id) { if (!isPositiveSafeInteger(id)) throw new TypeError("id должен быть положительным целым числом."); }
  async function getTasks(filters = {}, { signal } = {}) {
    if (!filters || typeof filters !== "object") throw new TypeError("Фильтры должны быть объектом.");
    const query = {};
    for (const [key, value] of Object.entries(filters)) {
      if (!ALLOWED_FILTERS.has(key)) throw new TypeError(`Неизвестный фильтр: ${key}`);
      if (key === "completed") { if (typeof value !== "boolean") throw new TypeError("completed должен быть boolean."); query.completed = value; }
      if (key === "priority") { if (!ALLOWED_PRIORITIES.has(value)) throw new TypeError("Неверный priority."); query.priority = value; }
      if (key === "categoryId") { if (!isPositiveSafeInteger(value)) throw new TypeError("Неверный categoryId."); query.categoryId = value; }
      if (key === "q") { if (typeof value !== "string" || value.trim().length > 100) throw new TypeError("Неверный q."); if (value.trim()) query.q = value.trim(); }
    }
    const payload = await request("/tasks", { query, signal });
    if (!payload || !Array.isArray(payload.data) || !payload.data.every(isTask)
      || !payload.meta || payload.meta.total !== payload.data.length) throw invalidResponse("Ответ списка задач имеет неверную структуру.");
    return { tasks: payload.data, meta: payload.meta };
  }
  async function getCategories({ signal } = {}) {
    const payload = await request("/categories", { signal });
    if (!payload || !Array.isArray(payload.data) || !payload.data.every(isCategory)) throw invalidResponse("Ответ категорий имеет неверную структуру.");
    return payload.data;
  }
  async function loadInitialData(filters = {}, options = {}) {
    const [result, cats] = await Promise.all([getTasks(filters, options), getCategories(options)]);
    return { tasks: result.tasks, categories: cats, meta: result.meta };
  }
  return {
    getTasks,
    async getTaskById(id, { signal } = {}) { checkId(id); return checkTask(await request(`/tasks/${id}`, { signal })); },
    getCategories,
    loadInitialData,
    async createTask(draft, { signal } = {}) { return checkTask(await request("/tasks", { method: "POST", body: draft, signal })); },
    async updateTask(id, changes, { signal } = {}) { checkId(id); return checkTask(await request(`/tasks/${id}`, { method: "PATCH", body: changes, signal })); },
    async setTaskCompleted(id, completed, { signal } = {}) {
      checkId(id); if (typeof completed !== "boolean") throw new TypeError("completed должен быть boolean.");
      return checkTask(await request(`/tasks/${id}`, { method: "PATCH", body: { completed }, signal }));
    },
    async deleteTask(id, { signal } = {}) {
      checkId(id);
      const result = await request(`/tasks/${id}`, { method: "DELETE", signal });
      if (result !== null) throw invalidResponse("DELETE должен вернуть пустой ответ 204.");
      return null;
    },
    async resetDemoData({ signal } = {}) {
      const result = await request("/debug/reset", { method: "POST", signal });
      if (!result?.data || result.data.reset !== true || !Number.isSafeInteger(result.data.total)) throw invalidResponse("Ответ сброса имеет неверную структуру.");
      return result.data;
    },
  };
}
