// Общий контрольный набор из методички.
export const demoTasks = [
  { id: 1, title: "Изучить функции", completed: true, priority: "medium" },
  { id: 4, title: "Подготовить модель задач", completed: false, priority: "high" },
  { id: 7, title: "Проверить методы массивов", completed: false, priority: "low" },
  { id: 10, title: "Оформить README", completed: true, priority: "medium" },
];

// Индивидуальный вариант 8: оформление технической документации.
export const variantNumber = 8;

export const variantTasks = [
  { id: 11, title: "Собрать исходные требования к документации", completed: true, priority: "high" },
  { id: 23, title: "Подготовить структуру технического описания", completed: true, priority: "medium" },
  { id: 37, title: "Оформить описание архитектуры системы", completed: true, priority: "low" },
  { id: 41, title: "Составить инструкцию по установке", completed: false, priority: "high" },
  { id: 58, title: "Добавить примеры использования", completed: false, priority: "medium" },
  { id: 64, title: "Проверить оформление документа", completed: false, priority: "low" },
];

// Значение из таблицы индивидуальных вариантов; экспорт также оставлен
// для совместимости с возможным импортом этого имени в локальном сценарии.
export const variantNewTaskPriority = "low";
