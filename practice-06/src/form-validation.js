const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);
export function validateTaskDraft(draft, categories) {
  const errors = {};
  const title = typeof draft?.title === "string" ? draft.title.trim() : "";
  if (!title || title.length > 100) errors.title = "Название должно содержать от 1 до 100 символов.";
  const priority = draft?.priority;
  if (!ALLOWED_PRIORITIES.has(priority)) errors.priority = "Выберите допустимый приоритет.";
  const rawId = draft?.categoryId;
  const categoryId = typeof rawId === "number" ? rawId : (typeof rawId === "string" && rawId.trim() ? Number(rawId) : NaN);
  if (!Number.isSafeInteger(categoryId) || categoryId <= 0 || !Array.isArray(categories) || !categories.some((item) => item.id === categoryId)) {
    errors.categoryId = "Выберите существующую категорию.";
  }
  const valid = Object.keys(errors).length === 0;
  return { valid, value: valid ? { title, priority, categoryId } : null, errors };
}
