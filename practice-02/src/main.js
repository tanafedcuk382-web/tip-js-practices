import { demoTasks, variantNumber, variantNewTaskPriority, variantTasks } from "./data.js";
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
import { searchTasks } from "./task-extra.js";

// ---------- Вспомогательные функции вывода (только отображение) ----------

function printStats(tasks) {
  const { total, completed, pending, progress } = getTaskStats(tasks);
  console.log(`Всего: ${total}; выполнено: ${completed}; осталось: ${pending}`);
  if (total === 0) {
    console.log("Задач пока нет");
  } else {
    console.log(`Прогресс: ${progress.toFixed(1)}%`);
  }
}

function printIds(tasks) {
  console.log(`Идентификаторы: [${tasks.map((task) => task.id).join(", ")}]`);
}

// Применяет результат операции: при успехе возвращает новый список,
// при ошибке выводит сообщение и возвращает прежнее состояние.
function applyResult(label, currentTasks, result) {
  console.log(`\n--- ${label} ---`);
  if (result.ok) {
    printIds(result.tasks);
    printStats(result.tasks);
    return result.tasks;
  }
  console.error(`Ошибка: ${result.error}`);
  console.log("Состояние не изменено:");
  printIds(currentTasks);
  printStats(currentTasks);
  return currentTasks;
}

// Снимок полей для проверки неизменности исходного массива.
function snapshot(tasks) {
  return JSON.stringify(tasks);
}

// ================= Общий сценарий (раздел 6.5) =================

console.log("========== ОБЩИЙ СЦЕНАРИЙ ==========");
const demoBefore = snapshot(demoTasks);
let currentTasks = demoTasks;

console.log("\n--- Исходный набор ---");
console.table(currentTasks);
console.log("Названия:", getTaskTitles(currentTasks));
console.log("Невыполненные id:", getPendingTasks(currentTasks).map((task) => task.id));
console.log("Задача с id 4:", findTaskById(currentTasks, 4));
printStats(currentTasks);

currentTasks = applyResult(
  "Добавление id 20",
  currentTasks,
  addTask(currentTasks, 20, "Добавить проверку", "high"),
);
currentTasks = applyResult(
  "Выполнение id 4",
  currentTasks,
  setTaskCompleted(currentTasks, 4, true),
);
currentTasks = applyResult(
  "Переименование id 10",
  currentTasks,
  renameTask(currentTasks, 10, "Подготовить инструкцию запуска"),
);
currentTasks = applyResult(
  "Удаление id 7",
  currentTasks,
  removeTask(currentTasks, 7),
);

// Обработка отказов: состояние не должно измениться.
currentTasks = applyResult(
  "Отказ: повторное добавление id 20",
  currentTasks,
  addTask(currentTasks, 20, "Дубликат", "low"),
);
currentTasks = applyResult(
  "Отказ: статус строкой \"true\"",
  currentTasks,
  setTaskCompleted(currentTasks, 1, "true"),
);
currentTasks = applyResult(
  "Отказ: удаление отсутствующей задачи id 777",
  currentTasks,
  removeTask(currentTasks, 777),
);

console.log("\n--- Итоговый список ---");
console.table(currentTasks);
console.log("Невыполненные id:", getPendingTasks(currentTasks).map((task) => task.id));

console.log("\n--- Проверка неизменности demoTasks ---");
console.table(demoTasks);
console.log("demoTasks не изменён:", snapshot(demoTasks) === demoBefore);

// ================= Индивидуальный вариант (раздел 7) =================

console.log(`\n========== ИНДИВИДУАЛЬНЫЙ ВАРИАНТ ${variantNumber} ==========`);
const variantBefore = snapshot(variantTasks);
let variantCurrent = variantTasks;

console.log("\n--- Шесть исходных задач ---");
console.table(variantCurrent);
printStats(variantCurrent);

variantCurrent = applyResult(
  "Добавление id 80",
  variantCurrent,
  addTask(variantCurrent, 80, "Согласовать документацию с командой", variantNewTaskPriority),
);
variantCurrent = applyResult(
  "Установка completed = true для id 11",
  variantCurrent,
  setTaskCompleted(variantCurrent, 11, true),
);
variantCurrent = applyResult(
  "Переименование id 23",
  variantCurrent,
  renameTask(variantCurrent, 23, "  Описать установку и запуск  "),
);
variantCurrent = applyResult(
  "Удаление id 37",
  variantCurrent,
  removeTask(variantCurrent, 37),
);
variantCurrent = applyResult(
  "Повторное добавление id 80",
  variantCurrent,
  addTask(variantCurrent, 80, "Повторное согласование", variantNewTaskPriority),
);

console.log("\n--- Итог варианта ---");
console.table(variantCurrent);
printStats(variantCurrent);
console.log("variantTasks не изменён:", snapshot(variantTasks) === variantBefore);

// ================= Расширение: поиск (раздел 8, вариант А) =================

console.log("\n========== РАСШИРЕНИЕ: searchTasks ==========");
console.log('Запрос " ФУНК ":', searchTasks(demoTasks, " ФУНК ").map((task) => task.id));
console.log('Запрос "несуществующий фрагмент":', searchTasks(demoTasks, "несуществующий фрагмент"));
console.log('Запрос "API" в варианте:', searchTasks(variantTasks, "api").map((task) => task.id));
