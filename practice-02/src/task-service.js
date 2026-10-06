// Модуль работы со списком задач.
// Все функции чистые: они не меняют переданный массив и его объекты,
// не читают внешнее состояние и ничего не выводят в консоль.
// Ожидаемые ошибки возвращаются как данные: { ok: false, error: "..." }.

const PRIORITIES = ["low", "medium", "high"];
const MAX_TITLE_LENGTH = 100;

// ---------- Внутренние функции проверки (не экспортируются) ----------

// Возвращает текст ошибки или null, если id корректен.
function validateId(id) {
  if (typeof id !== "number") {
    return "id должен быть числом";
  }
  if (!Number.isSafeInteger(id) || id <= 0) {
    return "id должен быть положительным безопасным целым числом";
  }
  return null;
}

// Возвращает { ok: true, title } с очищенным названием или { ok: false, error }.
function normalizeTitle(title) {
  if (typeof title !== "string") {
    return { ok: false, error: "Название должно быть строкой" };
  }
  const trimmed = title.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: "Название не может быть пустым" };
  }
  if (trimmed.length > MAX_TITLE_LENGTH) {
    return { ok: false, error: `Название длиннее ${MAX_TITLE_LENGTH} символов` };
  }
  return { ok: true, title: trimmed };
}

// Возвращает текст ошибки или null, если приоритет корректен.
function validatePriority(priority) {
  if (typeof priority !== "string") {
    return "Приоритет должен быть строкой";
  }
  if (!PRIORITIES.includes(priority)) {
    return `Приоритет должен быть одним из: ${PRIORITIES.join(", ")}`;
  }
  return null;
}

// Проверяет id и наличие задачи в списке; возвращает текст ошибки или null.
function checkExisting(tasks, id) {
  const idError = validateId(id);
  if (idError) {
    return idError;
  }
  if (findTaskById(tasks, id) === undefined) {
    return `Задача с id ${id} не найдена`;
  }
  return null;
}

// ---------- Задание 2. Создание задачи ----------

export function createTask(id, title, priority = "medium") {
  const idError = validateId(id);
  if (idError) {
    return { ok: false, error: idError };
  }

  const titleResult = normalizeTitle(title);
  if (!titleResult.ok) {
    return { ok: false, error: titleResult.error };
  }

  const priorityError = validatePriority(priority);
  if (priorityError) {
    return { ok: false, error: priorityError };
  }

  // Каждый вызов создаёт новый объект задачи.
  return {
    ok: true,
    task: { id, title: titleResult.title, completed: false, priority },
  };
}

// ---------- Задание 3. Чтение списка и сводка ----------

export function findTaskById(tasks, id) {
  // Строгое сравнение: строка "4" не равна числу 4.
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
  // Без округления: форматирование (toFixed) выполняется при выводе.
  const progress = total > 0 ? (completed / total) * 100 : 0;
  return { total, completed, pending, progress };
}

// ---------- Задание 4. Добавление, изменение, удаление ----------

export function addTask(tasks, id, title, priority = "medium") {
  const created = createTask(id, title, priority);
  if (!created.ok) {
    return created; // { ok: false, error }
  }
  if (findTaskById(tasks, id) !== undefined) {
    return { ok: false, error: `Задача с id ${id} уже существует` };
  }
  // Новый массив: исходный не меняется (вместо push — spread).
  return { ok: true, tasks: [...tasks, created.task] };
}

export function setTaskCompleted(tasks, id, completed) {
  if (typeof completed !== "boolean") {
    return { ok: false, error: "completed должен быть true или false" };
  }
  const error = checkExisting(tasks, id);
  if (error) {
    return { ok: false, error };
  }
  // map создаёт новый массив; для выбранной задачи — новый объект через spread.
  const updated = tasks.map((task) =>
    task.id === id ? { ...task, completed } : task
  );
  return { ok: true, tasks: updated };
}

export function renameTask(tasks, id, title) {
  const error = checkExisting(tasks, id);
  if (error) {
    return { ok: false, error };
  }
  const titleResult = normalizeTitle(title);
  if (!titleResult.ok) {
    return { ok: false, error: titleResult.error };
  }
  const updated = tasks.map((task) =>
    task.id === id ? { ...task, title: titleResult.title } : task
  );
  return { ok: true, tasks: updated };
}

export function removeTask(tasks, id) {
  const error = checkExisting(tasks, id);
  if (error) {
    return { ok: false, error };
  }
  // filter возвращает новый массив без выбранной записи, порядок сохраняется.
  return { ok: true, tasks: tasks.filter((task) => task.id !== id) };
}
