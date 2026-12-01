const PRIORITY_LABELS = Object.freeze({ low: "Низкий", medium: "Средний", high: "Высокий" });
function actionButton(action, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.action = action;
  button.className = "button-secondary";
  const span = document.createElement("span");
  span.className = "action-label";
  span.textContent = label;
  button.append(span);
  return button;
}
export function createTaskElement(task, category) {
  const item = document.createElement("li");
  item.className = `task-card${task.completed ? " is-completed" : ""}`;
  item.dataset.taskId = String(task.id);
  const title = document.createElement("h3");
  title.className = "task-title";
  title.textContent = task.title;
  const status = document.createElement("p");
  status.className = "task-status";
  status.textContent = task.completed ? "Выполнена" : "В работе";
  const priority = document.createElement("p");
  priority.className = "task-priority";
  priority.textContent = `Приоритет: ${PRIORITY_LABELS[task.priority]}`;
  const categoryNode = document.createElement("p");
  categoryNode.className = "task-category";
  categoryNode.textContent = category?.name ?? "Без категории";
  const actions = document.createElement("div");
  actions.className = "task-actions";
  actions.append(actionButton("toggle", task.completed ? "Вернуть в работу" : "Завершить"),
    actionButton("edit", "Изменить"), actionButton("delete", "Удалить"));
  item.append(title, status, priority, categoryNode, actions);
  return item;
}
export function renderTaskList(list, tasks, categories) {
  const byId = new Map(categories.map((category) => [category.id, category]));
  list.replaceChildren(...tasks.map((task) => createTaskElement(task, byId.get(task.categoryId))));
}
