import { ApiError } from "./api-client.js";
import { validateTaskDraft } from "./form-validation.js";

export function messageForError(error) {
  if (!(error instanceof ApiError)) return "Не удалось выполнить операцию.";
  if (error.kind === "timeout") return "Сервер не ответил вовремя. Попробуйте ещё раз.";
  if (error.kind === "network") return "Нет соединения с учебным API. Проверьте, запущен ли npm start.";
  if (error.kind === "invalid-response") return "Сервер вернул ответ неожиданного формата.";
  if (error.kind === "http" && error.status === 404) return "Запись уже отсутствует на сервере. Обновите список.";
  if (error.kind === "http") return error.message || `Сервер вернул ошибку ${error.status}.`;
  return "Не удалось выполнить операцию.";
}

export function createAppController({ api, view, validateDraft = validateTaskDraft } = {}) {
  const requiredApi = ["loadInitialData", "getTasks", "createTask", "updateTask", "setTaskCompleted", "deleteTask", "resetDemoData"];
  if (!api || requiredApi.some((name) => typeof api[name] !== "function") || !view
    || ["setListState", "setTasks", "setCategories", "setTotal", "setFormTask", "showFormErrors", "setMutationPending", "notify"]
      .some((name) => typeof view[name] !== "function") || typeof validateDraft !== "function") {
    throw new TypeError("Не переданы необходимые зависимости контроллера.");
  }
  let tasks = [];
  let categories = [];
  let filters = {};
  let editingId = null;
  let categoriesLoaded = false;
  let activeLoad = null;
  let sequence = 0;
  let destroyed = false;

  function render(result) {
    tasks = result.tasks;
    view.setTasks(tasks, categories);
    view.setTotal(tasks.length);
    view.setListState(tasks.length ? "ready" : "empty");
  }

  async function loadCurrent({ initial = false } = {}) {
    if (destroyed) return;
    if (activeLoad) activeLoad.abort();
    const controller = new AbortController();
    activeLoad = controller;
    const current = ++sequence;
    view.setListState("loading");
    try {
      if (initial || !categoriesLoaded) {
        const result = await api.loadInitialData({ ...filters }, { signal: controller.signal });
        if (current !== sequence || destroyed) return;
        categories = result.categories;
        categoriesLoaded = true;
        view.setCategories(categories);
        render(result);
      } else {
        const result = await api.getTasks({ ...filters }, { signal: controller.signal });
        if (current !== sequence || destroyed) return;
        render(result);
      }
    } catch (error) {
      if (current !== sequence || destroyed || error instanceof ApiError && error.kind === "aborted") return;
      view.setListState("error", messageForError(error));
    } finally {
      if (current === sequence && activeLoad === controller) activeLoad = null;
    }
  }

  async function refresh() { return loadCurrent({ initial: !categoriesLoaded }); }
  async function start(initialFilters = {}) {
    filters = { ...initialFilters };
    return loadCurrent({ initial: true });
  }
  async function applyFilters(nextFilters = {}) {
    filters = { ...nextFilters };
    return loadCurrent({ initial: !categoriesLoaded });
  }

  async function mutate(action, successMessage) {
    view.setMutationPending(true);
    try {
      await action();
      view.notify(successMessage, "success");
      if (activeLoad) activeLoad.abort();
      await loadCurrent({ initial: !categoriesLoaded });
      return true;
    } catch (error) {
      if (!(error instanceof ApiError && error.kind === "aborted")) view.notify(messageForError(error), "error");
      return false;
    } finally {
      view.setMutationPending(false);
    }
  }

  async function submit(draft) {
    const validation = validateDraft(draft, categories);
    view.showFormErrors(validation.errors);
    if (!validation.valid) return;
    const value = validation.value;
    const succeeded = editingId === null
      ? await mutate(() => api.createTask(value), "Задача создана.")
      : await mutate(() => api.updateTask(editingId, value), "Изменения сохранены.");
    if (succeeded) {
      editingId = null;
      view.setFormTask(null);
      view.showFormErrors({});
    }
  }

  function beginEdit(id) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    editingId = id;
    view.showFormErrors({});
    view.setFormTask(task);
  }
  function cancelEdit() {
    editingId = null;
    view.setFormTask(null);
    view.showFormErrors({});
  }
  async function toggleTask(id) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    await mutate(() => api.setTaskCompleted(id, !task.completed), "Статус задачи обновлён.");
  }
  async function deleteTask(id) {
    await mutate(() => api.deleteTask(id), "Задача удалена.");
    if (editingId === id) cancelEdit();
  }
  async function resetData() {
    const succeeded = await mutate(() => api.resetDemoData(), "Учебные данные восстановлены.");
    if (succeeded) {
      editingId = null;
      view.setFormTask(null);
    }
  }
  function destroy() {
    destroyed = true;
    sequence += 1;
    activeLoad?.abort();
    activeLoad = null;
  }
  return { start, applyFilters, refresh, submit, beginEdit, cancelEdit, toggleTask, deleteTask, resetData, destroy };
}
