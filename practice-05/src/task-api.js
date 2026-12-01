import { ApiError } from "./api-client.js";

const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);
const ALLOWED_FILTERS = new Set(["completed", "priority", "categoryId", "q"]);

function invalidResponse(message) {
  return new ApiError(message, { kind: "invalid-response" });
}

function isPositiveSafeInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isTask(value) {
  return Boolean(
    value
    && typeof value === "object"
    && !Array.isArray(value)
    && isPositiveSafeInteger(value.id)
    && typeof value.title === "string"
    && value.title.trim().length >= 1
    && value.title.trim().length <= 100
    && typeof value.completed === "boolean"
    && ALLOWED_PRIORITIES.has(value.priority)
    && isPositiveSafeInteger(value.categoryId),
  );
}

function isCategory(value) {
  return Boolean(
    value
    && typeof value === "object"
    && !Array.isArray(value)
    && isPositiveSafeInteger(value.id)
    && typeof value.name === "string"
    && value.name.trim().length >= 1
    && value.name.trim().length <= 100,
  );
}

function hasUniqueIds(items) {
  const ids = new Set(items.map((item) => item.id));
  return ids.size === items.length;
}

function isCollectionMeta(meta, length) {
  return Boolean(
    meta
    && typeof meta === "object"
    && !Array.isArray(meta)
    && Number.isSafeInteger(meta.total)
    && meta.total === length,
  );
}

function normalizeFilters(filters = {}) {
  const prototype = filters !== null && typeof filters === "object"
    ? Object.getPrototypeOf(filters)
    : undefined;
  if (
    filters === null
    || typeof filters !== "object"
    || Array.isArray(filters)
    || (prototype !== Object.prototype && prototype !== null)
  ) {
    throw new TypeError("Фильтры должны быть обычным объектом.");
  }

  const normalized = {};
  for (const [name, value] of Object.entries(filters)) {
    if (!ALLOWED_FILTERS.has(name)) {
      throw new TypeError(`Неизвестный фильтр: ${name}.`);
    }

    if (name === "completed") {
      if (typeof value !== "boolean") {
        throw new TypeError("completed должен иметь логическое значение.");
      }
      normalized.completed = value;
    } else if (name === "priority") {
      if (!ALLOWED_PRIORITIES.has(value)) {
        throw new TypeError("priority должен быть low, medium или high.");
      }
      normalized.priority = value;
    } else if (name === "categoryId") {
      if (!isPositiveSafeInteger(value)) {
        throw new TypeError("categoryId должен быть положительным целым числом.");
      }
      normalized.categoryId = value;
    } else if (name === "q") {
      if (typeof value !== "string") {
        throw new TypeError("q должен быть строкой.");
      }
      const trimmed = value.trim();
      if (trimmed.length > 100) {
        throw new TypeError("q не должен быть длиннее 100 символов.");
      }
      normalized.q = trimmed;
    }
  }

  return normalized;
}

function assertTaskCollection(payload) {
  if (
    !payload
    || typeof payload !== "object"
    || Array.isArray(payload)
    || !Array.isArray(payload.data)
    || !payload.data.every(isTask)
    || !hasUniqueIds(payload.data)
    || !isCollectionMeta(payload.meta, payload.data.length)
    || !payload.meta.filters
    || typeof payload.meta.filters !== "object"
    || Array.isArray(payload.meta.filters)
  ) {
    throw invalidResponse("Ответ списка задач не соответствует контракту API.");
  }
  return { tasks: payload.data, meta: payload.meta };
}

function assertCategoryCollection(payload) {
  if (
    !payload
    || typeof payload !== "object"
    || Array.isArray(payload)
    || !Array.isArray(payload.data)
    || !payload.data.every(isCategory)
    || !hasUniqueIds(payload.data)
    || !isCollectionMeta(payload.meta, payload.data.length)
  ) {
    throw invalidResponse("Ответ списка категорий не соответствует контракту API.");
  }
  return payload.data;
}

function assertSingleTask(payload) {
  if (
    !payload
    || typeof payload !== "object"
    || Array.isArray(payload)
    || !isTask(payload.data)
  ) {
    throw invalidResponse("Ответ задачи не соответствует контракту API.");
  }
  return payload.data;
}

// client — объект, созданный createApiClient.
// getTasks -> { tasks, meta }; getCategories -> category[];
// getTaskById -> task; loadInitialData -> { tasks, categories, meta }.
export function createTaskApi(client) {
  if (!client || typeof client.requestJson !== "function") {
    throw new TypeError("Для createTaskApi необходим клиент с методом requestJson.");
  }

  async function getTasks(filters = {}) {
    const query = normalizeFilters(filters);
    const payload = await client.requestJson("/tasks", { query });
    return assertTaskCollection(payload);
  }

  async function getTaskById(id) {
    if (!isPositiveSafeInteger(id)) {
      throw new TypeError("id должен быть положительным безопасным целым числом.");
    }
    const payload = await client.requestJson(`/tasks/${id}`);
    return assertSingleTask(payload);
  }

  async function getCategories() {
    const payload = await client.requestJson("/categories");
    return assertCategoryCollection(payload);
  }

  async function loadInitialData(filters = {}) {
    // Оба независимых запроса запускаются до ожидания общего результата.
    const tasksPromise = getTasks(filters);
    const categoriesPromise = getCategories();
    const [taskResult, categories] = await Promise.all([
      tasksPromise,
      categoriesPromise,
    ]);

    return {
      tasks: taskResult.tasks,
      categories,
      meta: taskResult.meta,
    };
  }

  return {
    getTasks,
    getTaskById,
    getCategories,
    loadInitialData,
  };
}
