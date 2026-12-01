import { demoTasks, variantTasks, variantNumber } from "./data.js";
import { findTaskById, setTaskCompleted, removeTask, addTask, renameTask, getTaskStats } from "./task-service.js";
import { getVisibleTasks } from "./task-selectors.js";
import { renderTaskList, renderSummary, renderEmptyState } from "./task-view.js";

const elements = {
  list: document.querySelector("#task-list"),
  filters: document.querySelector("#task-filters"),
  summary: document.querySelector("#task-summary"),
  empty: document.querySelector("#empty-message"),
  message: document.querySelector("#operation-message"),
  datasetLabel: document.querySelector("#dataset-label"),
};

// Оба сценария запускаются автоматически при загрузке main.js.
// Для каждого сценария сохраняется копия исходного набора, а результат выводится в Console.
function runVariantScenario(sourceTasks, label, isIndividualVariant = false) {
  const originalSnapshot = sourceTasks.map((task) => ({ ...task }));
  let tasks = sourceTasks.map((task) => ({ ...task }));
  const report = [];
  const record = (step, result = null) => {
    const stats = getTaskStats(tasks);
    report.push({
      step,
      result: result ?? "OK",
      ids: tasks.map((task) => task.id).join(", "),
      total: stats.total,
      completed: stats.completed,
      pending: stats.pending,
      progress: `${stats.progress.toFixed(1)}%`,
    });
  };

  record("0. Исходные данные и сводка");
  const added = addTask(tasks, 80, "Подготовить итоговую версию технической документации", isIndividualVariant ? "low" : "high");
  if (added.ok) tasks = added.tasks;
  record("1. Добавление задачи id=80", added.ok ? "Задача добавлена" : added.error);

  if (isIndividualVariant) {
    const completed = setTaskCompleted(tasks, 11, true);
    if (completed.ok) tasks = completed.tasks;
    record("2. Установить completed=true для id=11", completed.ok ? "Статус установлен (операция идемпотентна)" : completed.error);

    const renamed = renameTask(tasks, 23, "Уточнить структуру и содержание технической документации");
    if (renamed.ok) tasks = renamed.tasks;
    record("3. Переименовать id=23", renamed.ok ? "Название изменено, остальные поля сохранены" : renamed.error);

    const removed = removeTask(tasks, 37);
    if (removed.ok) tasks = removed.tasks;
    record("4. Удалить id=37", removed.ok ? "Задача удалена" : removed.error);

    const beforeDuplicate = tasks.map((task) => ({ ...task }));
    const duplicate = addTask(tasks, 80, "Повторная задача", "low");
    const unchanged = JSON.stringify(tasks) === JSON.stringify(beforeDuplicate);
    record("5. Повторно добавить id=80", !duplicate.ok && unchanged ? `Отказ: ${duplicate.error}; список не изменён` : "ОШИБКА: повторное добавление обработано неверно");

    const sourcePreserved = JSON.stringify(sourceTasks) === JSON.stringify(originalSnapshot);
    record("6. Проверка сохранности variantTasks", sourcePreserved ? "Исходный массив не изменён" : "ОШИБКА: исходный массив изменён");
  } else {
    const completed = setTaskCompleted(tasks, 4, true);
    if (completed.ok) tasks = completed.tasks;
    record("2. Отметить id=4 выполненной", completed.ok ? "Статус изменён" : completed.error);
    const renamed = renameTask(tasks, 7, "Проверить работу фильтрации задач");
    if (renamed.ok) tasks = renamed.tasks;
    record("3. Переименовать id=7", renamed.ok ? "Название изменено" : renamed.error);
    const removed = removeTask(tasks, 10);
    if (removed.ok) tasks = removed.tasks;
    record("4. Удалить id=10", removed.ok ? "Задача удалена" : removed.error);
  }

  console.group(`Сценарий: ${label}`);
  console.table(report);
  console.log("Итоговые задачи:", tasks);
  console.groupEnd();
  return tasks;
}

runVariantScenario(demoTasks, "Общий контрольный набор");
runVariantScenario(variantTasks, `Вариант № ${variantNumber}: оформление технической документации`, true);

// Интерфейс по умолчанию показывает общий набор. Индивидуальный набор можно открыть
// параметром ?dataset=variant; оба сценария выше в любом случае выполняются автоматически.
const isVariant = new URLSearchParams(window.location.search).get("dataset") === "variant";
const initialTasks = isVariant ? variantTasks : demoTasks;
let currentTasks = initialTasks.map((task) => ({ ...task }));
let currentFilter = "all";

elements.datasetLabel.textContent = isVariant
  ? `Индивидуальный вариант: ${variantNumber ?? "не указан"}`
  : "Общий контрольный набор";

function renderApp() {
  const visibleTasks = getVisibleTasks(currentTasks, currentFilter);
  renderTaskList(elements.list, visibleTasks);
  renderSummary(elements.summary, currentTasks, visibleTasks.length);
  renderEmptyState(elements.empty, currentTasks.length, visibleTasks.length);

  for (const button of elements.filters.querySelectorAll("button[data-filter]")) {
    const active = button.dataset.filter === currentFilter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  }
}

function handleTaskListClick(event) {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("button[data-action]");
  if (!button || !elements.list.contains(button)) return;

  const action = button.dataset.action;
  if (action !== "toggle" && action !== "delete") return;

  const card = button.closest("li[data-task-id]");
  if (!card || !elements.list.contains(card)) return;

  const rawId = card.dataset.taskId;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    elements.message.textContent = "Не удалось выполнить действие: некорректный идентификатор задачи.";
    return;
  }

  let result;
  if (action === "toggle") {
    const task = findTaskById(currentTasks, id);
    if (!task) {
      elements.message.textContent = `Задача с id ${id} не найдена в текущем списке.`;
      return;
    }
    result = setTaskCompleted(currentTasks, id, !task.completed);
  } else {
    result = removeTask(currentTasks, id);
  }

  if (!result.ok) {
    elements.message.textContent = result.error;
    return;
  }

  currentTasks = result.tasks;
  elements.message.textContent = "";
  renderApp();
  restoreTaskFocus(id, action);
}

function handleFilterClick(event) {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("button[data-filter]");
  if (!button || !elements.filters.contains(button)) return;

  const filter = button.dataset.filter;
  if (!["all", "pending", "completed"].includes(filter)) return;

  currentFilter = filter;
  elements.message.textContent = "";
  renderApp();
}

function restoreTaskFocus(id, action) {
  const actionButton = elements.list.querySelector(
    `[data-task-id="${id}"] button[data-action="${action}"]`,
  );
  const filterButton = elements.filters.querySelector(`[data-filter="${currentFilter}"]`);
  (actionButton ?? filterButton)?.focus();
}

elements.list.addEventListener("click", handleTaskListClick);
elements.filters.addEventListener("click", handleFilterClick);

try {
  renderApp();
} catch (error) {
  elements.message.textContent = `Ошибка запуска: ${error.message}`;
  console.error(error);
}
