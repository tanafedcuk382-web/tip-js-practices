// Шесть экспериментов по теме функций, объектов и ссылок.
// В эксперименте 2 исходная версия без return показала бы undefined.
// Исправленная версия ниже возвращает 16.

console.log("Эксперимент 1. Параметры и возвращаемое значение");
{
  function sum(a, b) {
    return a + b;
  }
  console.log(sum(2, 3));       // 5
  console.log(sum("2", 3));     // "23"
  console.log(typeof sum("2", 3)); // string
}

console.log("Эксперимент 2. Тело стрелочной функции — исправленный вариант");
{
  const square = (value) => {
    return value * value;
  };
  console.log(square(4)); // 16
}

console.log("Эксперимент 3. Два имени одного объекта");
{
  const product = { name: "Папка", stock: 3 };
  const alias = product;
  alias.stock = 5;
  console.log(product.stock); // 5
  console.log(product === alias); // true
}

console.log("Эксперимент 4. Копия массива с объектом");
{
  const products = [{ name: "Папка", stock: 3 }];
  const copy = [...products];
  copy[0].stock = 7;
  console.log(products[0].stock); // 7: объект внутри массива общий
  console.log(products === copy); // false: массивы разные
  console.log(products[0] === copy[0]); // true: объект общий
}

console.log("Эксперимент 5. Копия объекта и порядок свойств");
{
  const product = { name: "Папка", stock: 3 };
  const first = { ...product, stock: 8 };
  const second = { stock: 8, ...product };
  console.log(product.stock, first.stock, second.stock); // 3 8 3
  console.log(product === first); // false
}

console.log("Эксперимент 6. Параметр по умолчанию");
{
  function makeCaption(text = "Без названия") {
    return text;
  }
  console.log(makeCaption());          // Без названия
  console.log(makeCaption(undefined)); // Без названия
  console.log(makeCaption(null));      // null
  console.log(makeCaption(""));        // пустая строка
}
