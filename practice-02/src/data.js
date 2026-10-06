// Общий контрольный набор. Для своего варианта ниже предусмотрен отдельный массив.
// Идентификатор задачи не совпадает с её индексом в массиве.
export const demoTasks = [
  { id: 1, title: "Изучить функции", completed: true, priority: "medium" },
  { id: 4, title: "Подготовить модель задач", completed: false, priority: "high" },
  { id: 7, title: "Проверить методы массивов", completed: false, priority: "low" },
  { id: 10, title: "Оформить README", completed: true, priority: "medium" },
];

// Индивидуальный вариант 8: «Оформление технической документации».
// K = 3 — выполнены первые три задачи, остальные — нет.
// Приоритет новой задачи id = 80 — "low".
export const variantNumber = 8;
export const variantTasks = [
  { id: 11, title: "Собрать требования к документации", completed: true, priority: "high" },
  { id: 23, title: "Составить структуру документа", completed: true, priority: "medium" },
  { id: 37, title: "Оформить шаблон страниц", completed: true, priority: "low" },
  { id: 41, title: "Описать API сервиса", completed: false, priority: "high" },
  { id: 58, title: "Добавить схемы и диаграммы", completed: false, priority: "medium" },
  { id: 64, title: "Вычитать и исправить опечатки", completed: false, priority: "low" },
];
