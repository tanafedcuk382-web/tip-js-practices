// Чистые операции над задачами. Входные массивы и объекты не изменяются.
const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);

function validId(id) {
  return Number.isSafeInteger(id) && id > 0;
}

function validTitle(title) {
  return typeof title === "string" && title.trim().length >= 1 && title.trim().length <= 100;
}

function failure(error) {
  return { ok: false, error };
}

export function createTask(id, title, priority = "medium") {
  if (!validId(id)) return failure("Идентификатор должен быть положительным безопасным целым числом.");
  if (!validTitle(title)) return failure("Название должно содержать от 1 до 100 символов.");
  if (!ALLOWED_PRIORITIES.has(priority)) return failure("Недопустимый приоритет задачи.");
  return {
    ok: true,
    task: { id, title: title.trim(), completed: false, priority },
  };
}

export function findTaskById(tasks, id) {
  return Array.isArray(tasks) ? tasks.find((task) => task.id === id) : undefined;
}

export function getPendingTasks(tasks) {
  return tasks.filter((task) => task.completed === false);
}

export function getTaskTitles(tasks) {
  return tasks.map((task) => task.title);
}

export function getTaskStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed === true).length;
  const pending = total - completed;
  const progress = total === 0 ? 0 : (completed / total) * 100;
  return { total, completed, pending, progress };
}

export function addTask(tasks, id, title, priority = "medium") {
  if (!Array.isArray(tasks)) return failure("Некорректный список задач.");
  if (findTaskById(tasks, id)) return failure("Задача с таким идентификатором уже существует.");
  const created = createTask(id, title, priority);
  if (!created.ok) return created;
  return { ok: true, tasks: [...tasks, created.task] };
}

export function setTaskCompleted(tasks, id, completed) {
  if (!Array.isArray(tasks)) return failure("Некорректный список задач.");
  if (!validId(id)) return failure("Некорректный идентификатор задачи.");
  if (typeof completed !== "boolean") return failure("Статус должен быть true или false.");
  if (!findTaskById(tasks, id)) return failure("Задача не найдена.");
  return {
    ok: true,
    tasks: tasks.map((task) => task.id === id ? { ...task, completed } : task),
  };
}

export function renameTask(tasks, id, title) {
  if (!Array.isArray(tasks)) return failure("Некорректный список задач.");
  if (!validId(id)) return failure("Некорректный идентификатор задачи.");
  if (!findTaskById(tasks, id)) return failure("Задача не найдена.");
  if (!validTitle(title)) return failure("Название должно содержать от 1 до 100 символов.");
  return {
    ok: true,
    tasks: tasks.map((task) => task.id === id ? { ...task, title: title.trim() } : task),
  };
}

export function removeTask(tasks, id) {
  if (!Array.isArray(tasks)) return failure("Некорректный список задач.");
  if (!validId(id)) return failure("Некорректный идентификатор задачи.");
  if (!findTaskById(tasks, id)) return failure("Задача не найдена.");
  return { ok: true, tasks: tasks.filter((task) => task.id !== id) };
}

export function updateTask(tasks, id, title, priority) {
  if (!Array.isArray(tasks)) return failure("Некорректный список задач.");
  if (!validId(id)) return failure("Некорректный идентификатор задачи.");
  if (!findTaskById(tasks, id)) return failure("Задача не найдена.");
  if (!validTitle(title)) return failure("Название должно содержать от 1 до 100 символов.");
  if (!ALLOWED_PRIORITIES.has(priority)) return failure("Недопустимый приоритет задачи.");
  return {
    ok: true,
    tasks: tasks.map((task) => task.id === id
      ? { ...task, title: title.trim(), priority }
      : task),
  };
}
