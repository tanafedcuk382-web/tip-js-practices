// Прикладная логика ПР2. Модуль не зависит от DOM и интерфейса.
const priorities = ["low", "medium", "high"];

function validId(id) {
  return Number.isSafeInteger(id) && id > 0;
}
function normalizeTitle(title) {
  if (typeof title !== "string") return null;
  const normalized = title.trim();
  return normalized.length >= 1 && normalized.length <= 100 ? normalized : null;
}
function failure(error) {
  return { ok: false, error };
}

export function createTask(id, title, priority = "medium") {
  const normalizedTitle = normalizeTitle(title);
  if (!validId(id)) return failure("Идентификатор должен быть положительным безопасным целым числом.");
  if (normalizedTitle === null) return failure("Название должно содержать от 1 до 100 символов.");
  if (!priorities.includes(priority)) return failure("Приоритет должен быть low, medium или high.");
  return { ok: true, task: { id, title: normalizedTitle, completed: false, priority } };
}

export function findTaskById(tasks, id) {
  return tasks.find((task) => task.id === id);
}
export function getPendingTasks(tasks) {
  return tasks.filter((task) => !task.completed);
}
export function getTaskTitles(tasks) {
  return tasks.map((task) => task.title);
}
export function getTaskStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;
  return { total, completed, pending, progress: total === 0 ? 0 : (completed / total) * 100 };
}
export function addTask(tasks, id, title, priority = "medium") {
  const result = createTask(id, title, priority);
  if (!result.ok) return result;
  if (findTaskById(tasks, id)) return failure("Задача с таким идентификатором уже существует.");
  return { ok: true, tasks: [...tasks, result.task] };
}
export function setTaskCompleted(tasks, id, completed) {
  if (!validId(id)) return failure("Некорректный идентификатор задачи.");
  if (typeof completed !== "boolean") return failure("Статус completed должен иметь логическое значение.");
  if (!findTaskById(tasks, id)) return failure("Задача не найдена.");
  return {
    ok: true,
    tasks: tasks.map((task) => task.id === id ? { ...task, completed } : task),
  };
}
export function renameTask(tasks, id, title) {
  if (!validId(id)) return failure("Некорректный идентификатор задачи.");
  const normalizedTitle = normalizeTitle(title);
  if (normalizedTitle === null) return failure("Название должно содержать от 1 до 100 символов.");
  if (!findTaskById(tasks, id)) return failure("Задача не найдена.");
  return {
    ok: true,
    tasks: tasks.map((task) => task.id === id ? { ...task, title: normalizedTitle } : task),
  };
}
export function removeTask(tasks, id) {
  if (!validId(id)) return failure("Некорректный идентификатор задачи.");
  if (!findTaskById(tasks, id)) return failure("Задача не найдена.");
  return { ok: true, tasks: tasks.filter((task) => task.id !== id) };
}
