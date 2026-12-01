import { getTaskStats } from "./task-service.js";

const PRIORITY_LABELS = { low: "Низкий", medium: "Средний", high: "Высокий" };

function makeButton(action, label, className = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.action = action;
  if (className) button.className = className;
  const span = document.createElement("span");
  span.className = "action-label";
  span.textContent = label;
  button.append(span);
  return button;
}

export function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = `task-card${task.completed ? " is-completed" : ""}`;
  item.dataset.taskId = String(task.id);

  const content = document.createElement("div");
  content.className = "task-content";

  const title = document.createElement("h3");
  title.className = "task-title";
  title.textContent = task.title;

  const meta = document.createElement("p");
  meta.className = "task-meta";

  const status = document.createElement("span");
  status.className = "task-status";
  status.textContent = task.completed ? "Выполнена" : "В работе";

  const priority = document.createElement("span");
  priority.className = "task-priority";
  priority.textContent = PRIORITY_LABELS[task.priority] ?? task.priority;

  meta.append(status, document.createTextNode(" · "), priority);
  content.append(title, meta);

  const actions = document.createElement("div");
  actions.className = "task-actions";
  actions.append(
    makeButton("toggle", task.completed ? "Вернуть в работу" : "Выполнена"),
    makeButton("edit", "Изменить"),
    makeButton("delete", "Удалить", "button-danger"),
  );

  item.append(content, actions);
  return item;
}

export function renderTaskList(listElement, tasks) {
  const fragment = document.createDocumentFragment();
  for (const task of tasks) fragment.append(createTaskElement(task));
  listElement.replaceChildren(fragment);
}

export function renderSummary(summaryElement, tasks, visibleCount) {
  const stats = getTaskStats(tasks);
  const values = {
    total: String(stats.total),
    completed: String(stats.completed),
    pending: String(stats.pending),
    progress: `${stats.progress.toFixed(1)}%`,
    visible: String(visibleCount),
  };
  for (const [name, value] of Object.entries(values)) {
    const node = summaryElement.querySelector(`[data-stat="${name}"]`);
    if (node) node.textContent = value;
  }
}

export function renderEmptyState(messageElement, total, visibleCount) {
  if (visibleCount === 0) {
    messageElement.hidden = false;
    messageElement.textContent = total === 0
      ? "Список задач пуст."
      : "Нет задач по выбранному фильтру.";
  } else {
    messageElement.hidden = true;
    messageElement.textContent = "";
  }
}
