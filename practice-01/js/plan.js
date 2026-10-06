"use strict";

const totalTasks = 12;
const completedTasks = 5;
const dailyLimit = 3;

// Проверка totalTasks и completedTasks по правилам задания 3
if (typeof totalTasks !== "number" || typeof completedTasks !== "number") {
  console.log("Ошибка: количество задач должно быть числом.");
} else if (Number.isNaN(totalTasks) || Number.isNaN(completedTasks)) {
  console.log("Ошибка: недопустимое числовое значение.");
} else if (!Number.isInteger(totalTasks) || !Number.isInteger(completedTasks)) {
  console.log("Ошибка: количество задач должно быть целым числом.");
} else if (totalTasks < 0 || completedTasks < 0) {
  console.log("Ошибка: количество задач не может быть отрицательным.");
} else if (totalTasks > 1000) {
  console.log("Ошибка: превышена верхняя граница общего количества задач.");
} else if (completedTasks > totalTasks) {
  console.log("Ошибка: выполнено больше, чем существует.");
} else if (typeof dailyLimit !== "number") {
  console.log("Ошибка: дневная норма задана строкой.");
} else if (Number.isNaN(dailyLimit)) {
  console.log("Ошибка: недопустимое значение дневной нормы.");
} else if (!Number.isInteger(dailyLimit)) {
  console.log("Ошибка: дробной дневной нормы быть не должно.");
} else if (dailyLimit < 1 || dailyLimit > 1000) {
  console.log("Ошибка: дневная норма должна быть целым числом от 1 до 1000.");
} else {
  let remaining = totalTasks - completedTasks;

  if (remaining === 0) {
    console.log("Все задачи уже выполнены.");
    console.log("Потребуется дней: 0");
  } else {
    console.log(`Осталось задач: ${remaining}`);

    let day = 0;

    while (remaining > 0) {
      day += 1;

      const doneToday = Math.min(remaining, dailyLimit);
      remaining -= doneToday;

      console.log(`День ${day}: выполнено ${doneToday}, осталось ${remaining}`);
    }

    console.log(`Потребуется дней: ${day}`);
  }
}