// Проверки дополнительного задания (вариант А: searchTasks).
import assert from "node:assert/strict";
import { searchTasks } from "./src/task-extra.js";

let passed = 0;
let failed = 0;

function check(name, action) {
  try {
    action();
    passed += 1;
    console.log(`OK: ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL: ${name}`);
    console.error(error.message);
  }
}

function fixture() {
  return [
    { id: 1, title: "Изучить функции", completed: true, priority: "medium" },
    { id: 4, title: "Подготовить модель задач", completed: false, priority: "high" },
    { id: 7, title: "Проверить методы массивов", completed: false, priority: "low" },
    { id: 10, title: "Оформить README", completed: true, priority: "medium" },
  ];
}

const ids = (tasks) => tasks.map((task) => task.id);

check("E1. Обычный запрос", () => {
  assert.deepEqual(ids(searchTasks(fixture(), "задач")), [4]);
});

check("E2. Разный регистр", () => {
  assert.deepEqual(ids(searchTasks(fixture(), "readme")), [10]);
  assert.deepEqual(ids(searchTasks(fixture(), "ПРОВЕРИТЬ")), [7]);
});

check("E3. Краевые пробелы", () => {
  assert.deepEqual(ids(searchTasks(fixture(), " ФУНК ")), [1]);
});

check("E4. Несколько совпадений в исходном порядке", () => {
  assert.deepEqual(ids(searchTasks(fixture(), "под")), [4]);
  assert.deepEqual(ids(searchTasks(fixture(), "ть")), [1, 4, 7, 10]);
});

check("E5. Нет совпадений", () => {
  assert.deepEqual(searchTasks(fixture(), "несуществующий фрагмент"), []);
});

check("E6. Пустой и пробельный запрос — новый массив всех задач", () => {
  const tasks = fixture();
  const all = searchTasks(tasks, "   ");
  assert.deepEqual(all, tasks);
  assert.notEqual(all, tasks);
  assert.deepEqual(searchTasks(tasks, ""), tasks);
});

check("E7. Пустой список", () => {
  assert.deepEqual(searchTasks([], "что-то"), []);
  assert.deepEqual(searchTasks([], ""), []);
});

check("E8. Исходные данные не меняются", () => {
  const tasks = fixture();
  const before = fixture();
  searchTasks(tasks, " ФУНК ");
  searchTasks(tasks, "");
  assert.deepEqual(tasks, before);
});

console.log(`\nПроверок расширения пройдено: ${passed}; не пройдено: ${failed}.`);
if (failed > 0) {
  process.exitCode = 1;
}
