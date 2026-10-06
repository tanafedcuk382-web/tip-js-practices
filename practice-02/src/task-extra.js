// Дополнительное задание, вариант А: поиск задач по части названия.
// Не меняет контракты девяти обязательных функций.

export function searchTasks(tasks, query) {
  const normalized = query.trim().toLowerCase();
  // Пустой или пробельный запрос — новый массив всех задач.
  if (normalized.length === 0) {
    return [...tasks];
  }
  return tasks.filter((task) => task.title.toLowerCase().includes(normalized));
}
