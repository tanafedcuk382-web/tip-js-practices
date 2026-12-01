const log = (label) => console.log(label);

log("A: синхронный код");

setTimeout(() => {
  log("F: задача таймера");
}, 0);

Promise.resolve().then(() => {
  log("D: обработчик Promise");
});

async function demonstrateAwait() {
  log("B: начало async-функции");
  await null;
  log("E: продолжение после await");
}

demonstrateAwait();

Promise.resolve().then(() => {
  log("G: дополнительная микрозадача Promise");
});

log("C: конец синхронного кода");

// Прогноз: A, B, C, D, E, G, F.
// До запуска записать прогноз, затем сопоставить его с фактическим результатом.
