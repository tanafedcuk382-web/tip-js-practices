// Три дополнительные собственные проверки, не входящие в стандартные 26 тестов.
import assert from "node:assert/strict";
import { ApiError, buildUrl, createApiClient } from "../src/api-client.js";
import { createTaskApi } from "../src/task-api.js";

let passed = 0;
let failed = 0;

async function check(name, action) {
  try {
    await action();
    passed += 1;
    console.log(`OK: ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL: ${name}`);
    console.error(error.stack ?? error.message);
  }
}

await check("01. собственная комбинация query кодирует кириллицу, пробелы и амперсанд", () => {
  const query = { completed: false, q: "API & проверка клиента" };
  const url = new URL(buildUrl("http://localhost:5505/api/", "/tasks", query));
  assert.equal(url.pathname, "/api/tasks");
  assert.equal(url.searchParams.get("completed"), "false");
  assert.equal(url.searchParams.get("q"), "API & проверка клиента");
  assert.deepEqual(query, { completed: false, q: "API & проверка клиента" });
});

await check("02. дополнительная HTTP-ошибка 429 сохраняет код и детали", async () => {
  const client = createApiClient({
    baseUrl: "https://example.test/api",
    fetchFn: async () => new Response(JSON.stringify({
      error: {
        code: "RATE_LIMITED",
        message: "Слишком много запросов.",
        details: { retryAfter: 30 },
      },
    }), {
      status: 429,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    }),
  });

  await assert.rejects(
    () => client.requestJson("/tasks"),
    (error) => error instanceof ApiError
      && error.kind === "http"
      && error.status === 429
      && error.code === "RATE_LIMITED"
      && error.details.retryAfter === 30,
  );
});

await check("03. предметный API отклоняет категорию с повторяющимся id", async () => {
  const api = createTaskApi({
    async requestJson() {
      return {
        data: [
          { id: 2, name: "Проект" },
          { id: 2, name: "Дубликат" },
        ],
        meta: { total: 2 },
      };
    },
  });

  await assert.rejects(
    () => api.getCategories(),
    (error) => error instanceof ApiError && error.kind === "invalid-response",
  );
});

console.log(`\nИтог собственных проверок: успешно ${passed}, ошибок ${failed}.`);
if (failed > 0) process.exitCode = 1;
