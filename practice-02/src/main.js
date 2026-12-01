import {
  demoTasks,
  variantNumber,
  variantTasks,
  variantNewTaskPriority,
} from "./data.js";

import {
  findTaskById,
  getPendingTasks,
  getTaskTitles,
  getTaskStats,
  addTask,
  setTaskCompleted,
  renameTask,
  removeTask,
} from "./task-service.js";

function showStats(label, tasks) {
  const { total, completed, pending, progress } = getTaskStats(tasks);
  console.log(`${label}: всего ${total}, выполнено ${completed}, осталось ${pending}`);
  if (total === 0) {
    console.log("Задач пока нет");
  } else {
    console.log(`Прогресс: ${progress.toFixed(1)}%`);
  }
}

function showTasks(label, tasks) {
  console.log(`\n${label}`);
  console.table(tasks);
}

function applyOperation(label, operation, currentTasks) {
  const result = operation(currentTasks);
  if (result.ok) {
    console.log(`\n${label}: успешно`);
    return result.tasks;
  }

  console.log(`\n${label}: отказ — ${result.error}`);
  return currentTasks;
}

console.log("========== ПР2. ОБЩИЙ СЦЕНАРИЙ ==========");
showTasks("Исходный demoTasks", demoTasks);
console.log("Названия:", getTaskTitles(demoTasks));
console.log("Невыполненные задачи:", getPendingTasks(demoTasks));
showStats("Исходная сводка", demoTasks);

let currentTasks = demoTasks;
currentTasks = applyOperation(
  "Добавление задачи 20",
  (tasks) => addTask(tasks, 20, "Добавить проверку", "high"),
  currentTasks
);
showStats("После добавления", currentTasks);

currentTasks = applyOperation(
  "Выполнение задачи 4",
  (tasks) => setTaskCompleted(tasks, 4, true),
  currentTasks
);
showStats("После изменения статуса", currentTasks);

currentTasks = applyOperation(
  "Переименование задачи 10",
  (tasks) => renameTask(tasks, 10, "Подготовить инструкцию запуска"),
  currentTasks
);
showStats("После переименования", currentTasks);

currentTasks = applyOperation(
  "Удаление задачи 7",
  (tasks) => removeTask(tasks, 7),
  currentTasks
);
showStats("После удаления", currentTasks);
showTasks("Итоговый общий список", currentTasks);
console.log("Итоговые ID:", currentTasks.map((task) => task.id));

currentTasks = applyOperation(
  "Проверка отказа: повторное добавление ID 20",
  (tasks) => addTask(tasks, 20, "Дубликат", "low"),
  currentTasks
);
console.log("Исходный demoTasks не изменился:", demoTasks.length === 4);
showTasks("Исходный demoTasks после всех операций", demoTasks);

console.log("\n========== ПР2. ИНДИВИДУАЛЬНЫЙ ВАРИАНТ ==========");
console.log(`Вариант: ${variantNumber} — оформление технической документации`);
showTasks("Исходный variantTasks", variantTasks);
showStats("Начальная сводка варианта", variantTasks);

let currentVariantTasks = variantTasks;
currentVariantTasks = applyOperation(
  "Добавление задачи 80",
  (tasks) => addTask(tasks, 80, "Подготовить итоговую версию технической документации", variantNewTaskPriority),
  currentVariantTasks
);
showStats("После добавления", currentVariantTasks);

currentVariantTasks = applyOperation(
  "Установка completed = true для задачи 11",
  (tasks) => setTaskCompleted(tasks, 11, true),
  currentVariantTasks
);
showStats("После установки статуса", currentVariantTasks);

currentVariantTasks = applyOperation(
  "Переименование задачи 23",
  (tasks) => renameTask(tasks, 23, "Согласовать структуру технического описания"),
  currentVariantTasks
);
showStats("После переименования", currentVariantTasks);

currentVariantTasks = applyOperation(
  "Удаление задачи 37",
  (tasks) => removeTask(tasks, 37),
  currentVariantTasks
);
showStats("После удаления", currentVariantTasks);

currentVariantTasks = applyOperation(
  "Проверка отказа: повторное добавление ID 80",
  (tasks) => addTask(tasks, 80, "Повторная задача", variantNewTaskPriority),
  currentVariantTasks
);

showTasks("Итоговый индивидуальный список", currentVariantTasks);
console.log("Итоговые ID:", currentVariantTasks.map((task) => task.id));
console.log("Итоговая задача 23:", findTaskById(currentVariantTasks, 23));
showStats("Итоговая сводка варианта", currentVariantTasks);
console.log("Исходный variantTasks не изменился:", variantTasks.length === 6);
showTasks("Исходный variantTasks после всех операций", variantTasks);
console.log("Установка статуса задачи 4:", setTaskCompleted(demoTasks, 4, true));
console.log("Установка статуса задачи 777:", setTaskCompleted(demoTasks, 777, true));