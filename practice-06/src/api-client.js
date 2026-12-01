export class ApiError extends Error {
  constructor(message, { kind, status = null, code = null, details = null, url = null, cause } = {}) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.details = details;
    this.url = url;
  }
}

export function buildUrl(baseUrl, path, query = {}) {
  const base = String(baseUrl).replace(/\/+$/, "");
  const route = String(path).replace(/^\/+/, "");
  const url = new URL(`${base}/${route}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }
  return url.href;
}

export function createApiClient({ baseUrl, fetchFn = globalThis.fetch, timeoutMs = 3000 } = {}) {
  if (typeof baseUrl !== "string" || !baseUrl) throw new TypeError("baseUrl обязателен.");
  let parsed;
  try { parsed = new URL(baseUrl); } catch { throw new TypeError("baseUrl должен быть абсолютным URL."); }
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.search || parsed.hash) throw new TypeError("Неверный baseUrl.");
  if (typeof fetchFn !== "function" || !Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new TypeError("Неверная конфигурация клиента.");

  async function requestJson(path, { method = "GET", query = {}, body, signal, timeoutMs: requestTimeout = timeoutMs } = {}) {
    method = String(method).toUpperCase();
    if (!["GET", "POST", "PATCH", "DELETE"].includes(method)) throw new TypeError("HTTP-метод не поддерживается.");
    if (method === "GET" && body !== undefined) throw new TypeError("GET не может содержать body.");
    if (body !== undefined && (body === null || typeof body !== "object")) throw new TypeError("JSON body должен быть объектом.");
    if (!Number.isFinite(requestTimeout) || requestTimeout <= 0) throw new TypeError("timeoutMs должен быть положительным числом.");
    const url = buildUrl(baseUrl, path, query);
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, requestTimeout);
    const onAbort = () => controller.abort();
    if (signal?.aborted) controller.abort();
    else signal?.addEventListener("abort", onAbort, { once: true });
    const headers = new Headers({ Accept: "application/json" });
    const options = { method, headers, signal: controller.signal };
    if (body !== undefined) {
      headers.set("Content-Type", "application/json");
      options.body = JSON.stringify(body);
    }
    try {
      const response = await fetchFn(url, options);
      if (!response.ok) {
        let payload = null;
        try { payload = await response.json(); } catch {}
        const info = payload?.error ?? {};
        throw new ApiError(info.message || `HTTP ${response.status}`, {
          kind: "http", status: response.status, code: info.code ?? null,
          details: info.details ?? null, url,
        });
      }
      if (response.status === 204) return null;
      const contentType = response.headers.get("content-type") ?? "";
      if (!/application\/json/i.test(contentType)) {
        throw new ApiError("Сервер вернул ответ не в формате JSON.", { kind: "invalid-response", url });
      }
      try { return await response.json(); }
      catch (cause) { throw new ApiError("Сервер вернул некорректный JSON.", { kind: "invalid-response", url, cause }); }
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (timedOut) throw new ApiError("Время ожидания ответа истекло.", { kind: "timeout", url, cause: error });
      if (signal?.aborted) throw new ApiError("Запрос отменён.", { kind: "aborted", url, cause: error });
      throw new ApiError("Не удалось связаться с сервером.", { kind: "network", url, cause: error });
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    }
  }
  return { requestJson };
}
