// Прикладная логика ПР2. Функции не выводят данные и не изменяют входные массивы.

const allowedPriorities = ["low", "medium", "high"];

function isValidId(id) {
  return Number.isSafeInteger(id) && id > 0;
}

function normalizeTitle(title) {
  if (typeof title !== "string") {
    return { ok: false, error: "Название задачи должно быть строкой" };
  }

  const normalized = title.trim();
  if (normalized.length < 1 || normalized.length > 100) {
    return { ok: false, error: "Название должно содержать от 1 до 100 символов" };
  }

  return { ok: true, title: normalized };
}

function validateId(id) {
  if (!isValidId(id)) {
    return { ok: false, error: "ID должен быть положительным безопасным целым числом" };
  }
  return { ok: true };
}

export function createTask(id, title, priority = "medium") {
  const idResult = validateId(id);
  if (!idResult.ok) return idResult;

  const titleResult = normalizeTitle(title);
  if (!titleResult.ok) return titleResult;

  if (!allowedPriorities.includes(priority)) {
    return { ok: false, error: "Приоритет должен быть low, medium или high" };
  }

  return {
    ok: true,
    task: {
      id,
      title: titleResult.title,
      completed: false,
      priority,
    },
  };
}

export function findTaskById(tasks, id) {
  return tasks.find((task) => task.id === id);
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
  const progress = total > 0 ? (completed / total) * 100 : 0;

  return { total, completed, pending, progress };
}

export function addTask(tasks, id, title, priority = "medium") {
  const taskResult = createTask(id, title, priority);
  if (!taskResult.ok) return taskResult;

  if (findTaskById(tasks, id) !== undefined) {
    return { ok: false, error: `Задача с ID ${id} уже существует` };
  }

  return { ok: true, tasks: [...tasks, taskResult.task] };
}

export function setTaskCompleted(tasks, id, completed) {
  const idResult = validateId(id);
  if (!idResult.ok) return idResult;

  if (typeof completed !== "boolean") {
    return { ok: false, error: "Статус completed должен быть логическим значением" };
  }

  if (findTaskById(tasks, id) === undefined) {
    return { ok: false, error: `Задача с ID ${id} не найдена` };
  }

  const updatedTasks = tasks.map((task) =>
    task.id === id ? { ...task, completed } : task
  );

  return { ok: true, tasks: updatedTasks };
}

export function renameTask(tasks, id, title) {
  const idResult = validateId(id);
  if (!idResult.ok) return idResult;

  const titleResult = normalizeTitle(title);
  if (!titleResult.ok) return titleResult;

  if (findTaskById(tasks, id) === undefined) {
    return { ok: false, error: `Задача с ID ${id} не найдена` };
  }

  const updatedTasks = tasks.map((task) =>
    task.id === id ? { ...task, title: titleResult.title } : task
  );

  return { ok: true, tasks: updatedTasks };
}

export function removeTask(tasks, id) {
  const idResult = validateId(id);
  if (!idResult.ok) return idResult;

  if (findTaskById(tasks, id) === undefined) {
    return { ok: false, error: `Задача с ID ${id} не найдена` };
  }

  return { ok: true, tasks: tasks.filter((task) => task.id !== id) };
}
