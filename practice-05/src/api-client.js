/** Ошибка HTTP-клиента с единым набором полей для разных причин сбоя. */
export class ApiError extends Error {
  constructor(message, {
    kind,
    status = null,
    code = null,
    details = null,
    url = null,
    cause,
  } = {}) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.details = details;
    this.url = url;
  }
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function parseBaseUrl(baseUrl) {
  if (typeof baseUrl !== "string" || baseUrl.trim() === "") {
    throw new TypeError("baseUrl должен быть абсолютным HTTP(S)-адресом.");
  }

  let parsed;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new TypeError("baseUrl должен быть корректным абсолютным URL.");
  }

  if (
    !["http:", "https:"].includes(parsed.protocol)
    || parsed.search !== ""
    || parsed.hash !== ""
    || parsed.username !== ""
    || parsed.password !== ""
  ) {
    throw new TypeError("baseUrl должен использовать HTTP или HTTPS и не содержать query/hash.");
  }

  return parsed;
}

function validateTimeout(value, name = "timeoutMs") {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new TypeError(`${name} должен быть положительным целым числом.`);
  }
  return value;
}

function isJsonContentType(contentType) {
  return /\bapplication\/(?:[a-z0-9.+-]+\+)?json\b/i.test(contentType);
}

function makeInvalidResponse(message, url, cause) {
  return new ApiError(message, {
    kind: "invalid-response",
    url,
    cause,
  });
}

function makeAbortError({ timeoutController, externalSignal, url, cause }) {
  if (timeoutController.signal.aborted) {
    return new ApiError("Превышено время ожидания запроса.", {
      kind: "timeout",
      url,
      cause: cause ?? timeoutController.signal.reason,
    });
  }

  if (externalSignal?.aborted) {
    return new ApiError("Запрос отменён вызывающим кодом.", {
      kind: "aborted",
      url,
      cause: cause ?? externalSignal.reason,
    });
  }

  return null;
}

// Создаёт URL относительно baseUrl и добавляет непустые параметры query.
// Значения кодируются средствами URL и URLSearchParams, а входной объект не меняется.
export function buildUrl(baseUrl, path, query = {}) {
  const base = parseBaseUrl(baseUrl);
  if (typeof path !== "string" || path.trim() === "") {
    throw new TypeError("path должен быть непустой относительной строкой.");
  }
  if (path.includes("?") || path.includes("#")) {
    throw new TypeError("path не должен содержать query или hash.");
  }
  if (!isPlainObject(query)) {
    throw new TypeError("query должен быть обычным объектом.");
  }

  const basePath = base.pathname.replace(/\/+$/, "");
  const relativePath = path.trim().replace(/^\/+/, "");
  if (relativePath.split("/").some((part) => part === "." || part === "..")) {
    throw new TypeError("path не должен выходить за пределы baseUrl.");
  }
  const result = new URL(`${base.origin}${basePath}/${relativePath}`);

  for (const [name, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    result.searchParams.set(name, String(value));
  }

  return result.toString();
}

// fetchFn передаётся явно, чтобы модуль можно было проверить без реальной сети.
// Возвращаемый объект: { requestJson(path, { query, signal, timeoutMs } = {}) }.
export function createApiClient({
  baseUrl,
  fetchFn = globalThis.fetch,
  timeoutMs = 2000,
} = {}) {
  parseBaseUrl(baseUrl);
  if (typeof fetchFn !== "function") {
    throw new TypeError("fetchFn должен быть функцией.");
  }
  validateTimeout(timeoutMs);

  async function requestJson(path, {
    query = {},
    signal: externalSignal,
    timeoutMs: requestTimeoutMs = timeoutMs,
  } = {}) {
    const url = buildUrl(baseUrl, path, query);
    const effectiveTimeout = validateTimeout(requestTimeoutMs);

    if (
      externalSignal !== undefined
      && !(externalSignal instanceof AbortSignal)
    ) {
      throw new TypeError("signal должен быть экземпляром AbortSignal.");
    }

    const timeoutController = new AbortController();
    const timeoutTimer = setTimeout(() => {
      timeoutController.abort(
        new DOMException("Превышено время ожидания запроса.", "TimeoutError"),
      );
    }, effectiveTimeout);
    const requestSignal = externalSignal
      ? AbortSignal.any([externalSignal, timeoutController.signal])
      : timeoutController.signal;

    try {
      const alreadyAborted = makeAbortError({
        timeoutController,
        externalSignal,
        url,
      });
      if (alreadyAborted) throw alreadyAborted;

      let response;
      try {
        response = await fetchFn(url, {
          method: "GET",
          headers: { Accept: "application/json" },
          signal: requestSignal,
        });
      } catch (cause) {
        const abortError = makeAbortError({
          timeoutController,
          externalSignal,
          url,
          cause,
        });
        if (abortError) throw abortError;
        throw new ApiError("Не удалось получить ответ от сервера.", {
          kind: "network",
          url,
          cause,
        });
      }

      const abortedAfterFetch = makeAbortError({
        timeoutController,
        externalSignal,
        url,
      });
      if (abortedAfterFetch) throw abortedAfterFetch;

      if (
        !(response instanceof Response)
        || typeof response.ok !== "boolean"
        || typeof response.status !== "number"
      ) {
        throw makeInvalidResponse("Функция fetchFn вернула не объект Response.", url);
      }

      const contentType = response.headers.get("content-type") ?? "";

      // HTTP-статус имеет приоритет над форматом тела: даже HTML с кодом 503 — http.
      if (!response.ok) {
        let errorPayload = null;
        if (isJsonContentType(contentType)) {
          try {
            errorPayload = await response.json();
          } catch {
            // Сохраняем исходную HTTP-классификацию, даже если тело ошибки повреждено.
          }
        }

        const apiError = errorPayload?.error;
        throw new ApiError(
          typeof apiError?.message === "string" && apiError.message.trim()
            ? apiError.message
            : `HTTP ${response.status}: сервер вернул ошибочный статус.`,
          {
            kind: "http",
            status: response.status,
            code: typeof apiError?.code === "string" ? apiError.code : null,
            details: apiError?.details ?? null,
            url,
          },
        );
      }

      if (response.status === 204) return null;

      if (!isJsonContentType(contentType)) {
        throw makeInvalidResponse(
          `Ожидался JSON-ответ, получен Content-Type: ${contentType || "не указан"}.`,
          url,
        );
      }

      try {
        return await response.json();
      } catch (cause) {
        const abortError = makeAbortError({
          timeoutController,
          externalSignal,
          url,
          cause,
        });
        if (abortError) throw abortError;
        throw makeInvalidResponse("Сервер вернул повреждённый JSON.", url, cause);
      }
    } finally {
      clearTimeout(timeoutTimer);
    }
  }

  return { requestJson };
}
