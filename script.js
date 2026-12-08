document.addEventListener("DOMContentLoaded", () => {
function byId(id) {
    return document.getElementById(id);
}
    "use strict";

  const $ = id => document.getElementById(id);
  const topicSelect = $("topicSelect"), workspace = $("workspace"), givenTable = $("givenTable");
  const findSelect = $("findSelect"), formulaSelect = $("formulaSelect");
  const formulaDescription = $("formulaDescription"), substitutionArea = $("substitutionArea");
  const calculationInput = $("calculationInput"), answerInput = $("answerInput");
  const answerUnit = $("answerUnit"), checkButton = $("checkButton"), result = $("result");
  const schemeSelect = $("schemeSelect"), schemeNotice = $("schemeNotice");
  const schemeEditor = $("schemeEditor"), schemeTitle = $("schemeTitle");
  const physicsSvg = $("physicsSvg"), schemeBase = $("schemeBase"), annotationLayer = $("annotationLayer");
  const rotateArrowButton = $("rotateArrowButton"), deleteArrowButton = $("deleteArrowButton");
  const clearArrowsButton = $("clearArrowsButton"), schemeHelp = $("schemeHelp");

  const required = [topicSelect, workspace, givenTable, findSelect, formulaSelect, formulaDescription,
    substitutionArea, calculationInput, answerInput, answerUnit, checkButton, result];

  if (required.some(el => !el)) {
    console.error("Physics Lab: не найдены обязательные элементы HTML. Проверьте id элементов.");
    return;
  }

  const V = (variable, power = 1) => ({ variable, power });

  const F = (id, target, name, display, variables, template, calculate, nonZero = []) =>
    ({ id, target, name, display, variables, template, calculate, nonZero });

  // База тем и формул.
  const topics = {
    uniform: {
      title: "Равномерное движение",
      quantities: [
        { id: "s", name: "Путь", unit: "м" },
        { id: "v", name: "Скорость", unit: "м/с" },
        { id: "t", name: "Время", unit: "с" }
      ],
      formulas: [
        F("u1", "v", "Скорость", "v = s / t",
          ["s", "t"], ["v", "=", V("s"), "/", V("t")],
          x => x.s / x.t, ["t"]),

        F("u2", "s", "Путь", "s = v · t",
          ["v", "t"], ["s", "=", V("v"), "·", V("t")],
          x => x.v * x.t),

        F("u3", "t", "Время", "t = s / v",
          ["s", "v"], ["t", "=", V("s"), "/", V("v")],
          x => x.s / x.v, ["v"])
      ]
    },

    accelerated: {
      title: "Равноускоренное движение",
      quantities: [
        { id: "s", name: "Перемещение", unit: "м" },
        { id: "v", name: "Конечная скорость", unit: "м/с" },
        { id: "v0", name: "Начальная скорость", unit: "м/с" },
        { id: "a", name: "Ускорение", unit: "м/с²" },
        { id: "t", name: "Время", unit: "с" }
      ],
      formulas: [
        F("a1", "a", "Ускорение", "a = (v − v₀) / t",
          ["v", "v0", "t"],
          ["a", "=", "(", V("v"), "−", V("v0"), ")", "/", V("t")],
          x => (x.v - x.v0) / x.t, ["t"]),

        F("a2", "v", "Конечная скорость", "v = v₀ + a · t",
          ["v0", "a", "t"],
          ["v", "=", V("v0"), "+", V("a"), "·", V("t")],
          x => x.v0 + x.a * x.t),

        F("a3", "s", "Перемещение", "s = v₀ · t + a · t² / 2",
          ["v0", "a", "t"],
          ["s", "=", V("v0"), "·", V("t"), "+", V("a"), "·", V("t", 2), "/", "2"],
          x => x.v0 * x.t + x.a * x.t ** 2 / 2),

        F("a4", "t", "Время через скорости и ускорение", "t = (v − v₀) / a",
          ["v", "v0", "a"],
          ["t", "=", "(", V("v"), "−", V("v0"), ")", "/", V("a")],
          x => (x.v - x.v0) / x.a, ["a"]),

        F("a5", "v0", "Начальная скорость", "v₀ = v − a · t",
          ["v", "a", "t"],
          ["v₀", "=", V("v"), "−", V("a"), "·", V("t")],
          x => x.v - x.a * x.t),

        F("a6", "a", "Ускорение через перемещение", "a = 2(s − v₀t) / t²",
          ["s", "v0", "t"],
          ["a", "=", "2", "·", "(", V("s"), "−", V("v0"), "·", V("t"), ")", "/", V("t", 2)],
          x => 2 * (x.s - x.v0 * x.t) / x.t ** 2, ["t"])
      ]
    },

    freefall: {
      title: "Свободное падение",
      quantities: [
        { id: "h", name: "Высота падения", unit: "м" },
        { id: "t", name: "Время", unit: "с" },
        { id: "v", name: "Скорость", unit: "м/с" },
        { id: "g", name: "Ускорение свободного падения", unit: "м/с²", defaultValue: "9.8" }
      ],
      formulas: [
        F("ff1", "h", "Высота падения", "h = g · t² / 2",
          ["g", "t"], ["h", "=", V("g"), "·", V("t", 2), "/", "2"],
          x => x.g * x.t ** 2 / 2),

        F("ff2", "v", "Скорость падения", "v = g · t",
          ["g", "t"], ["v", "=", V("g"), "·", V("t")],
          x => x.g * x.t),

        F("ff3", "t", "Время падения", "t = √(2h / g)",
          ["h", "g"],
          ["t", "=", "√(", "2", "·", V("h"), "/", V("g"), ")"],
          x => Math.sqrt(2 * x.h / x.g), ["g"]),

        F("ff4", "g", "Ускорение свободного падения", "g = 2h / t²",
          ["h", "t"],
          ["g", "=", "2", "·", V("h"), "/", V("t", 2)],
          x => 2 * x.h / x.t ** 2, ["t"])
      ]
    },

    circular: {
      title: "Движение по окружности",
      quantities: [
        { id: "v", name: "Линейная скорость", unit: "м/с" },
        { id: "r", name: "Радиус", unit: "м" },
        { id: "T", name: "Период", unit: "с" },
        { id: "a", name: "Центростремительное ускорение", unit: "м/с²" },
        { id: "m", name: "Масса", unit: "кг" },
        { id: "F", name: "Центростремительная сила", unit: "Н" }
      ],
      formulas: [
        F("c1", "v", "Скорость через радиус и период", "v = 2πr / T",
          ["r", "T"], ["v", "=", "2π", "·", V("r"), "/", V("T")],
          x => 2 * Math.PI * x.r / x.T, ["T"]),

        F("c2", "T", "Период через радиус и скорость", "T = 2πr / v",
          ["r", "v"], ["T", "=", "2π", "·", V("r"), "/", V("v")],
          x => 2 * Math.PI * x.r / x.v, ["v"]),

        F("c3", "a", "Центростремительное ускорение", "a = v² / r",
          ["v", "r"], ["a", "=", V("v", 2), "/", V("r")],
          x => x.v ** 2 / x.r, ["r"]),

        F("c4", "F", "Центростремительная сила", "F = mv² / r",
          ["m", "v", "r"], ["F", "=", V("m"), "·", V("v", 2), "/", V("r")],
          x => x.m * x.v ** 2 / x.r, ["r"])
       ]
    },

    forces: {
      title: "Силы и законы Ньютона",
      quantities: [
        { id: "F", name: "Сила", unit: "Н" },
        { id: "m", name: "Масса", unit: "кг" },
        { id: "a", name: "Ускорение", unit: "м/с²" },
        { id: "g", name: "Ускорение свободного падения", unit: "м/с²", defaultValue: "9.8" },
        { id: "P", name: "Вес тела", unit: "Н" },
        { id: "mu", name: "Коэффициент трения", unit: "" },
        { id: "N", name: "Сила реакции опоры", unit: "Н" },
        { id: "k", name: "Жёсткость пружины", unit: "Н/м" },
        { id: "x", name: "Удлинение пружины", unit: "м" }
      ],
      formulas: [
        F("fo1", "F", "Второй закон Ньютона", "F = ma",
          ["m", "a"], ["F", "=", V("m"), "·", V("a")],
          x => x.m * x.a),

        F("fo2", "a", "Ускорение тела", "a = F / m",
          ["F", "m"], ["a", "=", V("F"), "/", V("m")],
          x => x.F / x.m, ["m"]),

        F("fo3", "m", "Масса тела", "m = F / a",
          ["F", "a"], ["m", "=", V("F"), "/", V("a")],
          x => x.F / x.a, ["a"]),

        F("fo4", "P", "Вес тела в покое или при равномерном движении по вертикали", "P = mg",
          ["m", "g"], ["P", "=", V("m"), "·", V("g")],
          x => x.m * x.g),

        F("fo5", "F", "Сила трения скольжения", "Fтр = μN",
          ["mu", "N"], ["Fтр", "=", V("mu"), "·", V("N")],
          x => x.mu * x.N),

        F("fo6", "F", "Сила упругости", "F = kx",
          ["k", "x"], ["F", "=", V("k"), "·", V("x")],
          x => x.k * x.x)
      ]
    },

    energy: {
      title: "Работа, мощность и энергия",
      quantities: [
        { id: "A", name: "Работа", unit: "Дж" },
        { id: "F", name: "Сила", unit: "Н" },
        { id: "s", name: "Перемещение", unit: "м" },
        { id: "P", name: "Мощность", unit: "Вт" },
        { id: "t", name: "Время", unit: "с" },
        { id: "m", name: "Масса", unit: "кг" },
        { id: "v", name: "Скорость", unit: "м/с" },
        { id: "h", name: "Высота", unit: "м" },
        { id: "g", name: "Ускорение свободного падения", unit: "м/с²", defaultValue: "9.8" },
        { id: "Ek", name: "Кинетическая энергия", unit: "Дж" },
        { id: "Ep", name: "Потенциальная энергия", unit: "Дж" },
        { id: "alpha", name: "Угол между силой и перемещением", unit: "°" }
      ],
      formulas: [
        F("en1", "A", "Работа постоянной силы", "A = Fs cos α",
          ["F", "s", "alpha"],
          ["A", "=", V("F"), "·", V("s"), "·", "cos(", V("alpha"), ")"],
          x => x.F * x.s * Math.cos(x.alpha * Math.PI / 180)),

        F("en2", "P", "Мощность", "P = A / t",
          ["A", "t"], ["P", "=", V("A"), "/", V("t")],
          x => x.A / x.t, ["t"]),

        F("en3", "A", "Работа через мощность и время", "A = Pt",
          ["P", "t"], ["A", "=", V("P"), "·", V("t")],
          x => x.P * x.t),

        F("en4", "Ek", "Кинетическая энергия", "Eк = mv² / 2",
          ["m", "v"], ["Eк", "=", V("m"), "·", V("v", 2), "/", "2"],
          x => x.m * x.v ** 2 / 2),

        F("en5", "Ep", "Потенциальная энергия", "Eп = mgh",
          ["m", "g", "h"],
          ["Eп", "=", V("m"), "·", V("g"), "·", V("h")],
          x => x.m * x.g * x.h)
      ]
    },

    molecular: {
      title: "Основы молекулярно-кинетической теории",
      quantities: [
        { id: "m", name: "Масса вещества", unit: "кг" },
        { id: "V", name: "Объём", unit: "м³" },
        { id: "rho", name: "Плотность", unit: "кг/м³" },
        { id: "nu", name: "Количество вещества", unit: "моль" },
        { id: "M", name: "Молярная масса", unit: "кг/моль" },
        { id: "N", name: "Число молекул", unit: "" },
        { id: "NA", name: "Постоянная Авогадро", unit: "1/моль", defaultValue: "6.022e23" }
      ],
      formulas: [
        F("mo1", "rho", "Плотность вещества", "ρ = m / V",
          ["m", "V"], ["ρ", "=", V("m"), "/", V("V")],
          x => x.m / x.V, ["V"]),

        F("mo2", "m", "Масса через плотность и объём", "m = ρV",
          ["rho", "V"], ["m", "=", V("rho"), "·", V("V")],
          x => x.rho * x.V),

        F("mo3", "V", "Объём через массу и плотность", "V = m / ρ",
          ["m", "rho"], ["V", "=", V("m"), "/", V("rho")],
          x => x.m / x.rho, ["rho"]),

        F("mo4", "nu", "Количество вещества", "ν = m / M",
          ["m", "M"], ["ν", "=", V("m"), "/", V("M")],
          x => x.m / x.M, ["M"]),

        F("mo5", "m", "Масса через количество вещества", "m = νM",
          ["nu", "M"], ["m", "=", V("nu"), "·", V("M")],
          x => x.nu * x.M),

        F("mo6", "N", "Число молекул", "N = νNₐ",
          ["nu", "NA"], ["N", "=", V("nu"), "·", V("NA")],
          x => x.nu * x.NA),

        F("mo7", "nu", "Количество вещества через число молекул", "ν = N / Nₐ",
          ["N", "NA"], ["ν", "=", V("N"), "/", V("NA")],
          x => x.N / x.NA, ["NA"])
      ]
    },

    heat: {
      title: "Количество теплоты",
      quantities: [
        { id: "Q", name: "Количество теплоты", unit: "Дж" },
        { id: "m", name: "Масса", unit: "кг" },
        { id: "c", name: "Удельная теплоёмкость", unit: "Дж/(кг·°C)" },
        { id: "dT", name: "Изменение температуры", unit: "°C" },
        { id: "lambda", name: "Удельная теплота плавления", unit: "Дж/кг" },
        { id: "L", name: "Удельная теплота парообразования", unit: "Дж/кг" },
        { id: "q", name: "Удельная теплота сгорания", unit: "Дж/кг" }
      ],
      formulas: [
        F("he1", "Q", "Нагревание или охлаждение", "Q = cmΔT",
          ["c", "m", "dT"],
          ["Q", "=", V("c"), "·", V("m"), "·", V("dT")],
          x => x.c * x.m * x.dT),

        F("he2", "dT", "Изменение температуры", "ΔT = Q / (cm)",
          ["Q", "c", "m"],
          ["ΔT", "=", V("Q"), "/", "(", V("c"), "·", V("m"), ")"],
          x => x.Q / (x.c * x.m), ["c", "m"]),

        F("he3", "m", "Масса при нагревании", "m = Q / (cΔT)",
          ["Q", "c", "dT"],
          ["m", "=", V("Q"), "/", "(", V("c"), "·", V("dT"), ")"],
          x => x.Q / (x.c * x.dT), ["c", "dT"]),

        F("he4", "Q", "Плавление или кристаллизация", "Q = λm",
          ["lambda", "m"], ["Q", "=", V("lambda"), "·", V("m")],
          x => x.lambda * x.m),

        F("he5", "Q", "Парообразование или конденсация", "Q = Lm",
          ["L", "m"], ["Q", "=", V("L"), "·", V("m")],
          x => x.L * x.m),

        F("he6", "Q", "Количество теплоты при сгорании топлива", "Q = qm",
          ["q", "m"], ["Q", "=", V("q"), "·", V("m")],
          x => x.q * x.m)
      ]
    },

    gas: {
      title: "Идеальный газ",
      quantities: [
        { id: "p", name: "Давление", unit: "Па" },
        { id: "V", name: "Объём", unit: "м³" },
        { id: "nu", name: "Количество вещества", unit: "моль" },
        { id: "R", name: "Универсальная газовая постоянная", unit: "Дж/(моль·К)", defaultValue: "8.314" },
        { id: "T", name: "Абсолютная температура", unit: "К" },
        { id: "m", name: "Масса газа", unit: "кг" },
        { id: "M", name: "Молярная масса", unit: "кг/моль" }
      ],
      formulas: [
        F("ga1", "p", "Уравнение Менделеева — Клапейрона", "p = νRT / V",
          ["nu", "R", "T", "V"],
          ["p", "=", V("nu"), "·", V("R"), "·", V("T"), "/", V("V")],
          x => x.nu * x.R * x.T / x.V, ["V"]),

        F("ga2", "V", "Объём идеального газа", "V = νRT / p",
          ["nu", "R", "T", "p"],
          ["V", "=", V("nu"), "·", V("R"), "·", V("T"), "/", V("p")],
          x => x.nu * x.R * x.T / x.p, ["p"]),

        F("ga3", "T", "Абсолютная температура", "T = pV / (νR)",
          ["p", "V", "nu", "R"],
          ["T", "=", V("p"), "·", V("V"), "/", "(", V("nu"), "·", V("R"), ")"],
          x => x.p * x.V / (x.nu * x.R), ["nu", "R"]),

        F("ga4", "nu", "Количество вещества газа", "ν = pV / (RT)",
          ["p", "V", "R", "T"],
          ["ν", "=", V("p"), "·", V("V"), "/", "(", V("R"), "·", V("T"), ")"],
          x => x.p * x.V / (x.R * x.T), ["R", "T"]),

        F("ga5", "nu", "Количество вещества через массу", "ν = m / M",
          ["m", "M"], ["ν", "=", V("m"), "/", V("M")],
          x => x.m / x.M, ["M"])
      ]
    },

    thermodynamics: {
      title: "Первый закон термодинамики",
      quantities: [
        { id: "Q", name: "Количество теплоты", unit: "Дж" },
        { id: "dU", name: "Изменение внутренней энергии", unit: "Дж" },
        { id: "A", name: "Работа газа", unit: "Дж" }
      ],
      formulas: [
        F("th1", "Q", "Первый закон термодинамики", "Q = ΔU + A",
          ["dU", "A"], ["Q", "=", V("dU"), "+", V("A")],
          x => x.dU + x.A),

        F("th2", "dU", "Изменение внутренней энергии", "ΔU = Q − A",
          ["Q", "A"], ["ΔU", "=", V("Q"), "−", V("A")],
          x => x.Q - x.A),

        F("th3", "A", "Работа газа", "A = Q − ΔU",
          ["Q", "dU"], ["A", "=", V("Q"), "−", V("dU")],
          x => x.Q - x.dU)
      ]
    },

    reflection: {
      title: "Отражение света",
      quantities: [
        { id: "alpha", name: "Угол падения", unit: "°" },
        { id: "beta", name: "Угол отражения", unit: "°" }
      ],
      formulas: [
        F("re1", "beta", "Закон отражения света", "β = α",
          ["alpha"], ["β", "=", V("alpha")], x => x.alpha),

        F("re2", "alpha", "Угол падения", "α = β",
          ["beta"], ["α", "=", V("beta")], x => x.beta)
      ]
    },

    refraction: {
      title: "Преломление света",
      quantities: [
        { id: "n1", name: "Показатель преломления первой среды", unit: "" },
        { id: "n2", name: "Показатель преломления второй среды", unit: "" },
        { id: "alpha", name: "Угол падения", unit: "°" },
        { id: "beta", name: "Угол преломления", unit: "°" }
      ],
      formulas: [
        F("rf1", "beta", "Закон преломления света", "sin β = n₁ sin α / n₂",
          ["n1", "n2", "alpha"],
          ["β", "=", "arcsin(", V("n1"), "·", "sin(", V("alpha"), ")", "/", V("n2"), ")"],
          x => Math.asin(x.n1 * Math.sin(x.alpha * Math.PI / 180) / x.n2) * 180 / Math.PI,
          ["n2"]),

        F("rf2", "alpha", "Угол падения", "sin α = n₂ sin β / n₁",
          ["n1", "n2", "beta"],
          ["α", "=", "arcsin(", V("n2"), "·", "sin(", V("beta"), ")", "/", V("n1"), ")"],
          x => Math.asin(x.n2 * Math.sin(x.beta * Math.PI / 180) / x.n1) * 180 / Math.PI,
          ["n1"]),

        F("rf3", "n2", "Показатель преломления второй среды", "n₂ = n₁ sin α / sin β",
          ["n1", "alpha", "beta"],
          ["n₂", "=", V("n1"), "·", "sin(", V("alpha"), ")", "/", "sin(", V("beta"), ")"],
          x => x.n1 * Math.sin(x.alpha * Math.PI / 180) / Math.sin(x.beta * Math.PI / 180)),

        F("rf4", "n1", "Показатель преломления первой среды", "n₁ = n₂ sin β / sin α",
          ["n2", "alpha", "beta"],
          ["n₁", "=", V("n2"), "·", "sin(", V("beta"), ")", "/", "sin(", V("alpha"), ")"],
          x => x.n2 * Math.sin(x.beta * Math.PI / 180) / Math.sin(x.alpha * Math.PI / 180))
      ]
    },

    lenses: {
      title: "Линзы",
      quantities: [
        { id: "D", name: "Оптическая сила", unit: "дптр" },
        { id: "F", name: "Фокусное расстояние", unit: "м" },
        { id: "d", name: "Расстояние от предмета до линзы", unit: "м" },
        { id: "f", name: "Расстояние от изображения до линзы", unit: "м" },
        { id: "H", name: "Высота изображения", unit: "м" },
        { id: "h", name: "Высота предмета", unit: "м" },
        { id: "Gamma", name: "Линейное увеличение", unit: "" }
      ],
      formulas: [
        F("le1", "D", "Оптическая сила линзы", "D = 1 / F",
          ["F"], ["D", "=", "1", "/", V("F")], x => 1 / x.F, ["F"]),

        F("le2", "F", "Фокусное расстояние", "F = 1 / D",
          ["D"], ["F", "=", "1", "/", V("D")], x => 1 / x.D, ["D"]),

        F("le3", "F", "Формула тонкой линзы", "F = df / (d + f)",
          ["d", "f"],
          ["F", "=", V("d"), "·", V("f"), "/", "(", V("d"), "+", V("f"), ")"],
          x => x.d * x.f / (x.d + x.f), ["d", "f"]),

        F("le4", "d", "Расстояние до предмета", "d = Ff / (f − F)",
          ["F", "f"],
          ["d", "=", V("F"), "·", V("f"), "/", "(", V("f"), "−", V("F"), ")"],
          x => x.F * x.f / (x.f - x.F)),

        F("le5", "f", "Расстояние до изображения", "f = Fd / (d − F)",
          ["F", "d"],
          ["f", "=", V("F"), "·", V("d"), "/", "(", V("d"), "−", V("F"), ")"],
          x => x.F * x.d / (x.d - x.F)),

        F("le6", "Gamma", "Линейное увеличение", "Γ = H / h",
          ["H", "h"], ["Γ", "=", V("H"), "/", V("h")],
          x => x.H / x.h, ["h"]),

        F("le7", "H", "Высота изображения", "H = Γh",
          ["Gamma", "h"], ["H", "=", V("Gamma"), "·", V("h")],
          x => x.Gamma * x.h)
      ]
    },

    current: {
      title: "Электрический ток",
      quantities: [
        { id: "I", name: "Сила тока", unit: "А" },
        { id: "q", name: "Электрический заряд", unit: "Кл" },
        { id: "t", name: "Время", unit: "с" },
        { id: "U", name: "Напряжение", unit: "В" },
        { id: "A", name: "Работа электрического тока", unit: "Дж" },
        { id: "P", name: "Мощность", unit: "Вт" }
      ],
      formulas: [
        F("cu1", "I", "Сила тока", "I = q / t",
          ["q", "t"], ["I", "=", V("q"), "/", V("t")],
          x => x.q / x.t, ["t"]),

        F("cu2", "q", "Электрический заряд", "q = It",
          ["I", "t"], ["q", "=", V("I"), "·", V("t")],
          x => x.I * x.t),

        F("cu3", "t", "Время прохождения заряда", "t = q / I",
          ["q", "I"], ["t", "=", V("q"), "/", V("I")],
          x => x.q / x.I, ["I"]),

        F("cu4", "U", "Напряжение через работу и заряд", "U = A / q",
          ["A", "q"], ["U", "=", V("A"), "/", V("q")],
          x => x.A / x.q, ["q"]),

        F("cu5", "A", "Работа электрического тока", "A = UIt",
          ["U", "I", "t"],
          ["A", "=", V("U"), "·", V("I"), "·", V("t")],
          x => x.U * x.I * x.t),

        F("cu6", "P", "Мощность электрического тока", "P = UI",
          ["U", "I"], ["P", "=", V("U"), "·", V("I")],
          x => x.U * x.I)
      ]
    },

    ohm: {
      title: "Закон Ома",
      quantities: [
        { id: "U", name: "Напряжение", unit: "В" },
        { id: "I", name: "Сила тока", unit: "А" },
        { id: "R", name: "Сопротивление", unit: "Ом" }
      ],
      formulas: [
        F("oh1", "I", "Сила тока", "I = U / R",
          ["U", "R"], ["I", "=", V("U"), "/", V("R")],
          x => x.U / x.R, ["R"]),

        F("oh2", "U", "Напряжение", "U = IR",
          ["I", "R"], ["U", "=", V("I"), "·", V("R")],
          x => x.I * x.R),

        F("oh3", "R", "Сопротивление", "R = U / I",
          ["U", "I"], ["R", "=", V("U"), "/", V("I")],
          x => x.U / x.I, ["I"])
      ]
    },

    circuits: {
      title: "Соединение проводников",
      quantities: [
        { id: "R1", name: "Первое сопротивление", unit: "Ом" },
        { id: "R2", name: "Второе сопротивление", unit: "Ом" },
        { id: "R3", name: "Третье сопротивление", unit: "Ом" },
        { id: "R", name: "Общее сопротивление", unit: "Ом" },
        { id: "U", name: "Общее напряжение", unit: "В" },
        { id: "U1", name: "Напряжение на первом проводнике", unit: "В" },
        { id: "U2", name: "Напряжение на втором проводнике", unit: "В" },
        { id: "I", name: "Общая сила тока", unit: "А" },
        { id: "I1", name: "Ток в первой ветви", unit: "А" },
        { id: "I2", name: "Ток во второй ветви", unit: "А" }
      ],
      formulas: [
        F("ci1", "R", "Последовательное соединение двух проводников", "R = R₁ + R₂",
          ["R1", "R2"], ["R", "=", V("R1"), "+", V("R2")],
          x => x.R1 + x.R2),

        F("ci2", "R", "Параллельное соединение двух проводников", "R = R₁R₂ / (R₁ + R₂)",
          ["R1", "R2"],
          ["R", "=", V("R1"), "·", V("R2"), "/", "(", V("R1"), "+", V("R2"), ")"],
          x => x.R1 * x.R2 / (x.R1 + x.R2)),

        F("ci3", "U", "Напряжение при последовательном соединении", "U = U₁ + U₂",
          ["U1", "U2"], ["U", "=", V("U1"), "+", V("U2")],
          x => x.U1 + x.U2),

        F("ci4", "I", "Ток при параллельном соединении", "I = I₁ + I₂",
          ["I1", "I2"], ["I", "=", V("I1"), "+", V("I2")],
          x => x.I1 + x.I2),

        F("ci5", "U1", "Напряжение на первом проводнике", "U₁ = IR₁",
          ["I", "R1"], ["U₁", "=", V("I"), "·", V("R1")],
          x => x.I * x.R1),

        F("ci6", "U2", "Напряжение на втором проводнике", "U₂ = IR₂",
          ["I", "R2"], ["U₂", "=", V("I"), "·", V("R2")],
          x => x.I * x.R2),

        F("ci7", "I1", "Ток в первой параллельной ветви", "I₁ = U / R₁",
          ["U", "R1"], ["I₁", "=", V("U"), "/", V("R1")],
          x => x.U / x.R1, ["R1"]),

        F("ci8", "I2", "Ток во второй параллельной ветви", "I₂ = U / R₂",
          ["U", "R2"], ["I₂", "=", V("U"), "/", V("R2")],
          x => x.U / x.R2, ["R2"])
      ]
    },

    electrostatics: {
      title: "Электростатика",
      quantities: [
        { id: "F", name: "Сила взаимодействия зарядов", unit: "Н" },
        { id: "q1", name: "Первый заряд", unit: "Кл" },
        { id: "q2", name: "Второй заряд", unit: "Кл" },
        { id: "r", name: "Расстояние между зарядами", unit: "м" },
        { id: "k", name: "Электрическая постоянная", unit: "Н·м²/Кл²", defaultValue: "8.99e9" },
        { id: "E", name: "Напряжённость электрического поля", unit: "Н/Кл" },
        { id: "q", name: "Пробный заряд", unit: "Кл" }
      ],
      formulas: [
        F("el1", "F", "Закон Кулона", "F = k|q₁q₂| / r²",
          ["k", "q1", "q2", "r"],
          ["F", "=", V("k"), "·", "|", V("q1"), "·", V("q2"), "|", "/", V("r", 2)],
          x => x.k * Math.abs(x.q1 * x.q2) / x.r ** 2, ["r"]),

        F("el2", "E", "Напряжённость электрического поля", "E = F / q",
          ["F", "q"], ["E", "=", V("F"), "/", V("q")],
          x => x.F / x.q, ["q"]),

        F("el3", "F", "Сила, действующая на заряд в электрическом поле", "F = Eq",
          ["E", "q"], ["F", "=", V("E"), "·", V("q")],
          x => x.E * x.q),

        F("el4", "q", "Заряд через силу и напряжённость", "q = F / E",
          ["F", "E"], ["q", "=", V("F"), "/", V("E")],
          x => x.F / x.E, ["E"])
      ]
    }
  };
  let currentTopic = null, currentFormula = null;

  const symbolMap = {
    s:"s", v:"v", v0:"v₀", t:"t", a:"a", h:"h", g:"g",
    m:"m", F:"F", P:"P", A:"A", N:"N", R:"R", I:"I",
    U:"U", V:"V", T:"T", Q:"Q", E:"E", D:"D", f:"f",
    d:"d", c:"c", p:"p", q:"q", r:"r", rho:"ρ", nu:"ν",
    alpha:"α", beta:"β", Gamma:"Γ", dT:"ΔT", dU:"ΔU",
    lambda:"λ", mu:"μ", k:"k", L:"L", M:"M", NA:"Nₐ",
    R1:"R₁", R2:"R₂", R3:"R₃", U1:"U₁", U2:"U₂",
    I1:"I₁", I2:"I₂", q1:"q₁", q2:"q₂", Ek:"Eк",
    Ep:"Eп", H:"H", x:"x", n1:"n₁", n2:"n₂"
  };

  const getSymbol = id => symbolMap[id] || id;

  const parseNumber = value => {
    if (typeof value !== "string") return NaN;

    const normalized = value.trim().replace(/\s/g, "").replace(",", ".");

    return normalized === "" ? NaN : Number(normalized);
  };

  const approximatelyEqual = (a, b) =>
    Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));

  const getQuantity = id =>
    currentTopic?.quantities.find(q => q.id === id) || null;

  function clearResult() {
    result.className = "result hidden";
    result.replaceChildren();
  }

  function showResult(type, title, messages) {
    result.className = "result " + type;
    result.replaceChildren();

    const heading = document.createElement("strong");
    heading.textContent = title;
    result.appendChild(heading);

    const list = document.createElement("ul");

    messages.forEach(message => {
      const li = document.createElement("li");
      li.textContent = message;
      list.appendChild(li);
    });

    result.appendChild(list);
  }

  function getGivenValues() {
    const values = {};

    currentTopic.quantities.forEach(q => {
      const input = $("given-" + q.id);

      if (input && input.value.trim() !== "") {
        values[q.id] = parseNumber(input.value);
      }
    });

    return values;
  }

  function renderGivenTable() {
    givenTable.replaceChildren();

    currentTopic.quantities.forEach(q => {
      const row = document.createElement("div");
      row.className = "given-row";

      const name = document.createElement("div");
      name.className = "given-name";
      name.textContent = `${q.name} (${getSymbol(q.id)})`;

      const input = document.createElement("input");
      input.type = "text";
      input.inputMode = "decimal";
      input.id = "given-" + q.id;
      input.placeholder = "Введи число";
      input.autocomplete = "off";

      if (q.defaultValue !== undefined) {
        input.value = q.defaultValue;
      }

      input.addEventListener("input", clearResult);

      const unit = document.createElement("div");
      unit.className = "given-unit";
      unit.textContent = q.unit;

      row.append(name, input, unit);
      givenTable.appendChild(row);
    });
  }

  function renderFindOptions() {
    findSelect.replaceChildren();

    const first = document.createElement("option");
    first.value = "";
    first.textContent = "Выбери искомую величину";

    findSelect.appendChild(first);

    currentTopic.quantities.forEach(q => {
      const option = document.createElement("option");
      option.value = q.id;
      option.textContent = q.name;

      findSelect.appendChild(option);
    });
  }

function renderFormulaOptions() {
    formulaSelect.replaceChildren();

    if (!currentTopic || !currentTopic.formulas) {
        formulaSelect.disabled = true;
        return;
    }

    const first = document.createElement("option");
    first.value = "";
    first.textContent = "Выбери формулу";
    formulaSelect.appendChild(first);

    // Показываем все формулы выбранной темы
    currentTopic.formulas.forEach(formula => {
        const option = document.createElement("option");
        option.value = formula.id;
        option.textContent = formula.name;
        formulaSelect.appendChild(option);
    });

    formulaSelect.disabled = false;
    formulaSelect.value = "";


    substitutionArea.replaceChildren();

    const note = document.createElement("p");
    note.className = "muted";
    note.textContent = "Сначала выбери формулу.";
    substitutionArea.appendChild(note);

    answerUnit.textContent =
        getQuantity(findSelect.value)?.unit || "—";

    calculationInput.value = "";
    answerInput.value = "";

    clearResult();
}

    currentFormula = null;


  function renderSubstitution() {
    substitutionArea.replaceChildren();

    if (!currentFormula) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = "Сначала выбери формулу.";

      substitutionArea.appendChild(p);
      return;
    }

    const line = document.createElement("div");
    line.className = "substitution-line";

    currentFormula.template.forEach(part => {
      if (typeof part === "object" && part.variable) {
        const input = document.createElement("input");

        input.type = "text";
        input.inputMode = "decimal";
        input.className = "substitution-input";
        input.dataset.variable = part.variable;
        input.placeholder = getSymbol(part.variable);
        input.autocomplete = "off";

        input.setAttribute(
          "aria-label",
          "Значение " + getSymbol(part.variable)
        );

        const givenInput = $("given-" + part.variable);

        if (givenInput && givenInput.value.trim() !== "") {
          input.value = givenInput.value;
        }

        input.addEventListener("input", () => {
          substitutionArea
            .querySelectorAll(
              `.substitution-input[data-variable="${part.variable}"]`
            )
            .forEach(peer => {
              if (peer !== input) {
                peer.value = input.value;
              }
            });

          clearResult();
        });

        line.appendChild(input);

        if (part.power && part.power !== 1) {
          const sup = document.createElement("sup");
          sup.textContent = String(part.power);
          line.appendChild(sup);
        }
      } else {
        const span = document.createElement("span");
        span.textContent = part;
        line.appendChild(span);
      }
    });

    substitutionArea.appendChild(line);

    const note = document.createElement("p");
    note.className = "muted";
    note.textContent =
      "Введи значения из таблицы «Дано». Повторяющиеся величины заполняются одновременно.";

    substitutionArea.appendChild(note);
  }

  function checkSolution() {
    if (!currentTopic || !currentFormula) {
      showResult("error", "Не всё готово", [
        "Выбери раздел, искомую величину и формулу."
      ]);
      return;
    }

    const errors = [];
    const given = getGivenValues();
    const values = {};

    currentTopic.quantities.forEach(q => {
      const input = $("given-" + q.id);

      if (!input || input.value.trim() === "") {
        return;
      }

      const value = parseNumber(input.value);

      if (!Number.isFinite(value)) {
        errors.push(
          `Проверь значение «${q.name}»: введи корректное число.`
        );
      }
    });

    currentFormula.variables.forEach(id => {
      const q = getQuantity(id);

      if (given[id] === undefined || !Number.isFinite(given[id])) {
        errors.push(
          `В таблице «Дано» не заполнена величина «${q ? q.name : getSymbol(id)}».`
        );
      } else {
        values[id] = given[id];
      }
    });

    substitutionArea
      .querySelectorAll(".substitution-input")
      .forEach(input => {
        const id = input.dataset.variable;
        const raw = input.value.trim();

        if (raw === "") {
          errors.push(
            `Заполни поле ${getSymbol(id)} в шаблоне формулы.`
          );
          return;
        }

        const number = parseNumber(raw);

        if (!Number.isFinite(number)) {
          errors.push(
            `В поле ${getSymbol(id)} должно быть корректное число.`
          );
          return;
        }

        if (
          given[id] !== undefined &&
          Number.isFinite(given[id]) &&
          !approximatelyEqual(number, given[id])
        ) {
          errors.push(
            `Для ${getSymbol(id)} введено ${number}, но в таблице «Дано» указано ${given[id]}.`
          );
        }

        values[id] = number;
      });

    currentFormula.nonZero.forEach(id => {
      if (values[id] === 0) {
        errors.push(
          `Величина ${getSymbol(id)} не может быть равна нулю в знаменателе.`
        );
      }
    });

    if (errors.length) {
      showResult("error", "Нужно исправить:", errors);
      return;
    }

    let expected;

    try {
      expected = currentFormula.calculate(values);
    } catch (e) {
      showResult("error", "Ошибка вычисления", [
        "Проверь исходные данные и выбранную формулу."
      ]);
      return;
    }

    if (!Number.isFinite(expected)) {
      showResult("error", "Не получилось выполнить расчёт", [
        "Проверь исходные данные. Возможно, выбранная формула неприменима к этим значениям."
      ]);
      return;
    }

    const calcText = calculationInput.value.trim();
    const answerText = answerInput.value.trim();

    if (calcText === "") {
      errors.push("Введи результат вычисления.");
    } else {
      const n = parseNumber(calcText);

      if (!Number.isFinite(n) || !approximatelyEqual(n, expected)) {
        errors.push(
          "Проверь вычисление. Числовой результат не совпадает с расчётом по формуле."
        );
      }
    }

    if (answerText === "") {
      errors.push("Введи ответ.");
    } else {
      const n = parseNumber(answerText);

      if (!Number.isFinite(n) || !approximatelyEqual(n, expected)) {
        errors.push(
          "Ответ не совпадает с результатом вычисления."
        );
      }
    }

    if (errors.length) {
      showResult("error", "Есть ошибки в решении:", errors);
      return;
    }

    showResult("success", "Отлично! Решение прошло проверку.", [
      "Исходные данные заполнены правильно.",
      "Числа в формуле совпадают с таблицей «Дано».",
      "Вычисление выполнено правильно.",
      "Ответ совпадает с результатом."
    ]);
  }

  // Схемы для всех разделов.
  const schemeCatalog = {
    horizontal: {
      title: "Тело на горизонтальной поверхности",
      svg: `<line x1="55" y1="250" x2="545" y2="250" stroke="#806b74" stroke-width="3"/><rect x="245" y="175" width="110" height="75" rx="6" fill="#f7e3e9" stroke="#b4778e" stroke-width="2"/><text x="300" y="220" text-anchor="middle" fill="#765765" font-size="18">m</text><text x="300" y="280" text-anchor="middle" fill="#927d85" font-size="14">Поверхность</text>`
    },

    incline: {
      title: "Тело на наклонной плоскости",
      svg: `<line x1="70" y1="270" x2="520" y2="100" stroke="#806b74" stroke-width="4"/><g transform="translate(285 185) rotate(-21)"><rect x="-48" y="-32" width="96" height="64" rx="5" fill="#f7e3e9" stroke="#b4778e" stroke-width="2"/><text x="0" y="6" text-anchor="middle" fill="#765765" font-size="18">m</text></g><text x="100" y="250" fill="#927d85" font-size="18">α</text>`
    },

    fall: {
      title: "Свободное падение",
      svg: `<line x1="100" y1="270" x2="500" y2="270" stroke="#806b74" stroke-width="3"/><rect x="265" y="45" width="70" height="65" rx="5" fill="#f7e3e9" stroke="#b4778e" stroke-width="2"/><text x="300" y="85" text-anchor="middle" fill="#765765" font-size="18">m</text><line x1="300" y1="120" x2="300" y2="235" stroke="#b4778e" stroke-dasharray="6 6" stroke-width="2"/><text x="320" y="185" fill="#927d85" font-size="18">h</text>`
    },

    circle: {
      title: "Движение по окружности",
      svg: `<circle cx="300" cy="160" r="100" fill="none" stroke="#806b74" stroke-width="2.5"/><circle cx="300" cy="160" r="5" fill="#806b74"/><circle cx="400" cy="160" r="15" fill="#f7e3e9" stroke="#b4778e" stroke-width="2"/><line x1="300" y1="160" x2="400" y2="160" stroke="#b4778e" stroke-dasharray="5 5" stroke-width="2"/><text x="345" y="148" fill="#927d85" font-size="16">r</text>`
    },

    molecules: {
      title: "Молекулярное строение вещества",
      svg: `<rect x="100" y="55" width="400" height="220" rx="8" fill="#f8edf1" stroke="#b4778e" stroke-width="2"/>${Array.from({length:24},(_,i)=>`<circle cx="${135+(i%6)*65+(i%2)*8}" cy="${85+Math.floor(i/6)*48}" r="8" fill="#b4778e"/>`).join("")}<text x="300" y="300" text-anchor="middle" fill="#927d85" font-size="14">Модель расположения молекул</text>`
    },

    heating: {
      title: "Нагревание вещества",
      svg: `<rect x="220" y="75" width="160" height="150" rx="8" fill="#f8edf1" stroke="#b4778e" stroke-width="2"/><path d="M245 235 Q230 215 250 195 Q270 175 250 155 M300 235 Q280 215 300 195 Q320 175 300 155 M355 235 Q335 215 355 195 Q375 175 355 155" fill="none" stroke="#c45c69" stroke-width="4"/><text x="300" y="105" text-anchor="middle" fill="#765765" font-size="16">Q</text>`
    },

    gas: {
      title: "Газ в цилиндре",
      svg: `<rect x="220" y="65" width="160" height="190" rx="8" fill="#f8edf1" stroke="#806b74" stroke-width="3"/><rect x="210" y="105" width="180" height="18" fill="#b4778e"/><path d="M300 105 V55 M290 65 L300 55 L310 65" fill="none" stroke="#6689bd" stroke-width="3"/><g fill="#b4778e"><circle cx="255" cy="155" r="6"/><circle cx="330" cy="180" r="6"/><circle cx="280" cy="215" r="6"/><circle cx="350" cy="145" r="6"/></g><text x="300" y="285" text-anchor="middle" fill="#927d85" font-size="14">p, V, T</text>`
    },

    reflection: {
      title: "Отражение света",
      svg: `<line x1="80" y1="180" x2="520" y2="180" stroke="#806b74" stroke-width="3"/><line x1="300" y1="45" x2="300" y2="280" stroke="#b4778e" stroke-dasharray="6 5" stroke-width="2"/><path d="M160 65 L300 180 L440 65" fill="none" stroke="#6689bd" stroke-width="3"/><path d="M300 180 L292 165 L308 165" fill="none" stroke="#6689bd" stroke-width="2"/><text x="205" y="145" fill="#927d85" font-size="16">α</text><text x="385" y="145" fill="#927d85" font-size="16">β</text>`
    },

    refraction: {
      title: "Преломление света",
      svg: `<rect x="65" y="180" width="470" height="105" fill="#e9f0fa" opacity=".8"/><line x1="65" y1="180" x2="535" y2="180" stroke="#806b74" stroke-width="3"/><line x1="300" y1="45" x2="300" y2="285" stroke="#b4778e" stroke-dasharray="6 5" stroke-width="2"/><path d="M165 65 L300 180 L385 280" fill="none" stroke="#6689bd" stroke-width="3"/><text x="210" y="145" fill="#927d85" font-size="16">α</text><text x="345" y="235" fill="#927d85" font-size="16">β</text>`
    },

    lens: {
      title: "Тонкая линза",
      svg: `<line x1="55" y1="160" x2="545" y2="160" stroke="#806b74" stroke-width="2"/><path d="M300 45 Q245 160 300 275 Q355 160 300 45" fill="#e8dce8" stroke="#8a70b5" stroke-width="3"/><line x1="145" y1="160" x2="145" y2="90" stroke="#c45c69" stroke-width="4"/><path d="M135 100 L145 85 L155 100" fill="none" stroke="#c45c69" stroke-width="3"/><line x1="455" y1="160" x2="455" y2="230" stroke="#4b9b80" stroke-width="4"/><text x="300" y="300" text-anchor="middle" fill="#927d85" font-size="14">Главная оптическая ось</text>`
    },

    circuit: {
      title: "Электрическая цепь",
      svg: `<path d="M140 85 H460 V245 H140 Z" fill="none" stroke="#806b74" stroke-width="3"/><path d="M280 85 v-22 m20 0 v22" stroke="#c45c69" stroke-width="4"/><rect x="270" y="150" width="60" height="30" rx="3" fill="#f7e3e9" stroke="#b4778e" stroke-width="2"/><text x="300" y="171" text-anchor="middle" fill="#765765" font-size="15">R</text><circle cx="140" cy="165" r="13" fill="#e9f0fa" stroke="#6689bd" stroke-width="2"/><text x="140" y="170" text-anchor="middle" fill="#6689bd" font-size="14">A</text><text x="300" y="280" text-anchor="middle" fill="#927d85" font-size="14">Источник — проводник — цепь</text>`
    },

    series: {
      title: "Последовательное соединение",
      svg: `<path d="M90 90 H510 V245 H90 Z" fill="none" stroke="#806b74" stroke-width="3"/><rect x="195" y="75" width="65" height="30" fill="#f7e3e9" stroke="#b4778e" stroke-width="2"/><rect x="340" y="75" width="65" height="30" fill="#f7e3e9" stroke="#b4778e" stroke-width="2"/><text x="227" y="96" text-anchor="middle" fill="#765765">R₁</text><text x="372" y="96" text-anchor="middle" fill="#765765">R₂</text><text x="300" y="280" text-anchor="middle" fill="#927d85">Один путь для тока</text>`
    },

    parallel: {
      title: "Параллельное соединение",
      svg: `<path d="M100 75 H500 M100 245 H500 M100 75 V245 M500 75 V245 M100 160 H190 V105 H410 V160 H500 M190 160 V215 H410 V160" fill="none" stroke="#806b74" stroke-width="3"/><rect x="260" y="90" width="80" height="28" fill="#f7e3e9" stroke="#b4778e" stroke-width="2"/><rect x="260" y="202" width="80" height="28" fill="#f7e3e9" stroke="#b4778e" stroke-width="2"/><text x="300" y="110" text-anchor="middle" fill="#765765">R₁</text><text x="300" y="222" text-anchor="middle" fill="#765765">R₂</text>`
    },

    charges: {
      title: "Взаимодействие электрических зарядов",
      svg: `<circle cx="190" cy="155" r="42" fill="#f7e3e9" stroke="#c45c69" stroke-width="3"/><text x="190" y="165" text-anchor="middle" fill="#c45c69" font-size="28">+</text><circle cx="410" cy="155" r="42" fill="#e9f0fa" stroke="#6689bd" stroke-width="3"/><text x="410" y="165" text-anchor="middle" fill="#6689bd" font-size="28">−</text><line x1="235" y1="155" x2="365" y2="155" stroke="#927d85" stroke-dasharray="5 5" stroke-width="2"/><text x="300" y="130" text-anchor="middle" fill="#927d85">r</text><path d="M250 145 L235 155 L250 165 M350 145 L365 155 L350 165" fill="none" stroke="#927d85" stroke-width="2"/>`
    }
  };

  const topicSchemes = {
    uniform: ["horizontal", "incline"],
    accelerated: ["horizontal", "incline"],
    freefall: ["fall"],
    circular: ["circle"],
    forces: ["horizontal", "incline"],
    energy: ["horizontal", "incline", "fall"],

    molecular: ["molecules"],
    heat: ["heating", "molecules"],
    gas: ["gas", "molecules"],
    thermodynamics: ["gas", "heating"],

    reflection: ["reflection"],
    refraction: ["refraction"],
    lenses: ["lens"],

    current: ["circuit"],
    ohm: ["circuit"],
    circuits: ["series", "parallel"],
    electrostatics: ["charges"]
  };

  const vectorTools = {
    gravity: { label: "Fтяж", color: "#c45c69", dx: 0, dy: 65 },
    normal: { label: "N", color: "#6689bd", dx: 0, dy: -65 },
    friction: { label: "Fтр", color: "#bd8a45", dx: -65, dy: 0 },
    tension: { label: "F", color: "#8a70b5", dx: 65, dy: 0 },
    velocity: { label: "v", color: "#4b9b80", dx: 65, dy: 0 },
    acceleration: { label: "a", color: "#3e8b9b", dx: 0, dy: -65 },

    heat: { label: "Q", color: "#c45c69", dx: 0, dy: -60 },
    pressure: { label: "p", color: "#6689bd", dx: 0, dy: 60 },

    ray: { label: "луч", color: "#6689bd", dx: 70, dy: -45 },
    normalLine: { label: "n", color: "#8a70b5", dx: 0, dy: -70 },

    current: { label: "I", color: "#4b9b80", dx: 65, dy: 0 },
    voltage: { label: "U", color: "#c45c69", dx: 0, dy: -60 },
    electricField: { label: "E", color: "#3e8b9b", dx: 65, dy: 0 },

    chargePlus: { label: "+", color: "#c45c69", dx: 0, dy: 0 },
    chargeMinus: { label: "−", color: "#6689bd", dx: 0, dy: 0 }
  };

  const toolSets = {
    mechanics: [
      "gravity", "normal", "friction",
      "tension", "velocity", "acceleration"
    ],
    thermo: ["heat", "pressure"],
    optics: ["ray", "normalLine"],
    electric: [
      "current", "voltage", "electricField",
      "chargePlus", "chargeMinus"
    ]
  };

  const categoryForTopic = id =>
    ["uniform", "accelerated", "freefall", "circular", "forces", "energy"].includes(id)
      ? "mechanics"
      : ["molecular", "heat", "gas", "thermodynamics"].includes(id)
        ? "thermo"
        : ["reflection", "refraction", "lenses"].includes(id)
          ? "optics"
          : "electric";

  let activeVectorTool = null;
  let selectedVector = null;
  let draggedVector = null;
  let pointerOffset = { x: 0, y: 0 };

  function updateToolButtons() {
    const container = document.querySelector(".tool-buttons");

    if (!container) return;

    container.replaceChildren();

    const category = categoryForTopic(topicSelect.value);
    const tools = toolSets[category] || [];

    tools.forEach(toolId => {
      const tool = vectorTools[toolId];

      const button = document.createElement("button");
      button.type = "button";
      button.className = "tool-button";
      button.textContent = tool.label;

      button.addEventListener("click", () => {
        activeVectorTool = toolId;

        container.querySelectorAll("button").forEach(item => {
          item.classList.remove("active");
        });

        button.classList.add("active");

        if (schemeHelp) {
          schemeHelp.textContent =
            `Выбран инструмент «${tool.label}». Нажми на схему, чтобы разместить обозначение.`;
        }
      });

      container.appendChild(button);
    });
  }
  function clearAnnotations() {
    if (annotationLayer) {
      annotationLayer.replaceChildren();
    }

    selectedVector = null;
    draggedVector = null;
  }

  function updateSchemeChoices(topicId) {
    if (!schemeSelect || !schemeEditor || !schemeNotice) {
      return;
    }

    schemeSelect.replaceChildren();

    const none = document.createElement("option");
    none.value = "none";
    none.textContent = "Решать без схемы";

    schemeSelect.appendChild(none);

    const ids = topicSchemes[topicId] || [];

    ids.forEach(id => {
      const option = document.createElement("option");
      option.value = id;
      option.textContent = schemeCatalog[id].title;

      schemeSelect.appendChild(option);
    });

    schemeSelect.value = "none";
    schemeEditor.classList.add("hidden");

    schemeNotice.textContent = ids.length
      ? "Выбери готовую схему или продолжай без неё."
      : "Для этого раздела готовая схема не предусмотрена.";

    clearAnnotations();

    activeVectorTool = null;
    updateToolButtons();
  }

  function showScheme(id) {
    if (!schemeEditor || !schemeBase) {
      return;
    }

    clearAnnotations();

    activeVectorTool = null;
    updateToolButtons();

    if (id === "none" || !schemeCatalog[id]) {
      schemeEditor.classList.add("hidden");
      return;
    }

    const scheme = schemeCatalog[id];

    schemeTitle.textContent = scheme.title;
    schemeBase.innerHTML = scheme.svg;

    schemeEditor.classList.remove("hidden");

    if (schemeHelp) {
      schemeHelp.textContent =
        "Выбери инструмент, затем нажми на схему. Добавленные обозначения можно перетаскивать, поворачивать и удалять.";
    }
  }

  function svgPoint(event) {
    const p = physicsSvg.createSVGPoint();

    p.x = event.clientX;
    p.y = event.clientY;

    const matrix = physicsSvg.getScreenCTM();

    if (!matrix) {
      return { x: 300, y: 160 };
    }

    const q = p.matrixTransform(matrix.inverse());

    return {
      x: Math.max(10, Math.min(590, q.x)),
      y: Math.max(10, Math.min(310, q.y))
    };
  }

  function ensureArrowMarker() {
    if (physicsSvg.querySelector("#vectorArrowHead")) {
      return;
    }

    const ns = "http://www.w3.org/2000/svg";

    const defs = document.createElementNS(ns, "defs");
    const marker = document.createElementNS(ns, "marker");

    marker.id = "vectorArrowHead";
    marker.setAttribute("markerWidth", "8");
    marker.setAttribute("markerHeight", "8");
    marker.setAttribute("refX", "6");
    marker.setAttribute("refY", "3");
    marker.setAttribute("orient", "auto");
    marker.setAttribute("markerUnits", "strokeWidth");

    const path = document.createElementNS(ns, "path");

    path.setAttribute("d", "M0,0 L0,6 L7,3 z");
    path.setAttribute("fill", "context-stroke");

    marker.appendChild(path);
    defs.appendChild(marker);

    physicsSvg.insertBefore(defs, physicsSvg.firstChild);
  }

  function selectVector(group) {
    document.querySelectorAll(".vector-annotation").forEach(el => {
      el.classList.remove("selected");
    });

    selectedVector = group;

    if (group) {
      group.classList.add("selected");
    }
  }

  function createVector(toolId, x, y) {
    const tool = vectorTools[toolId];

    if (!tool) {
      return;
    }

    const ns = "http://www.w3.org/2000/svg";

    const group = document.createElementNS(ns, "g");

    group.classList.add("vector-annotation");
    group.dataset.tool = toolId;

    const isCharge =
      toolId === "chargePlus" || toolId === "chargeMinus";

    const x2 = x + tool.dx;
    const y2 = y + tool.dy;

    Object.assign(group.dataset, {
      x1: x,
      y1: y,
      x2,
      y2
    });

    if (isCharge) {
      const circle = document.createElementNS(ns, "circle");

      circle.setAttribute("cx", x);
      circle.setAttribute("cy", y);
      circle.setAttribute("r", "19");

      circle.setAttribute(
        "fill",
        toolId === "chargePlus" ? "#f7e3e9" : "#e9f0fa"
      );

      circle.setAttribute("stroke", tool.color);
      circle.setAttribute("stroke-width", "2.5");

      group.appendChild(circle);

      const text = document.createElementNS(ns, "text");

      text.textContent = tool.label;
      text.setAttribute("x", x);
      text.setAttribute("y", y + 7);
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("font-size", "23");
      text.setAttribute("fill", tool.color);

      group.appendChild(text);
    } else {
      ensureArrowMarker();

      const line = document.createElementNS(ns, "line");

      line.setAttribute("x1", x);
      line.setAttribute("y1", y);
      line.setAttribute("x2", x2);
      line.setAttribute("y2", y2);
      line.setAttribute("stroke", tool.color);
      line.setAttribute("stroke-width", "3");
      line.setAttribute("stroke-linecap", "round");
      line.setAttribute("marker-end", "url(#vectorArrowHead)");

      const label = document.createElementNS(ns, "text");

      label.textContent = tool.label;
      label.setAttribute("x", x2 + 7);
      label.setAttribute("y", y2 - 7);
      label.setAttribute("font-size", "16");
      label.setAttribute("fill", tool.color);

      group.append(line, label);
    }

    annotationLayer.appendChild(group);
    selectVector(group);
  }

  function updateVectorPosition(group) {
    const tool = group.dataset.tool;

    const x = Number(group.dataset.x1);
    const y = Number(group.dataset.y1);

    if (tool === "chargePlus" || tool === "chargeMinus") {
      group.querySelector("circle").setAttribute("cx", x);
      group.querySelector("circle").setAttribute("cy", y);

      const text = group.querySelector("text");

      text.setAttribute("x", x);
      text.setAttribute("y", y + 7);

      return;
    }

    const x2 = Number(group.dataset.x2);
    const y2 = Number(group.dataset.y2);

    const line = group.querySelector("line");
    const label = group.querySelector("text");

    line.setAttribute("x1", x);
    line.setAttribute("y1", y);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);

    label.setAttribute("x", x2 + 7);
    label.setAttribute("y", y2 - 7);
  }

  function rotateSelectedVector() {
    if (!selectedVector) {
      if (schemeHelp) {
        schemeHelp.textContent =
          "Сначала выбери обозначение на схеме.";
      }

      return;
    }

    const tool = selectedVector.dataset.tool;

    if (tool === "chargePlus" || tool === "chargeMinus") {
      return;
    }

    const x1 = Number(selectedVector.dataset.x1);
    const y1 = Number(selectedVector.dataset.y1);
    const x2 = Number(selectedVector.dataset.x2);
    const y2 = Number(selectedVector.dataset.y2);

    const angle =
      Math.atan2(y2 - y1, x2 - x1) + Math.PI / 4;

    const length = Math.hypot(x2 - x1, y2 - y1);

    selectedVector.dataset.x2 =
      x1 + Math.cos(angle) * length;

    selectedVector.dataset.y2 =
      y1 + Math.sin(angle) * length;

    updateVectorPosition(selectedVector);
  }

  function deleteSelectedVector() {
    if (!selectedVector) {
      if (schemeHelp) {
        schemeHelp.textContent =
          "Сначала выбери обозначение, которое нужно удалить.";
      }

      return;
    }

    selectedVector.remove();
    selectedVector = null;
  }

  // Обработка действий на схеме.
  if (schemeSelect && physicsSvg && schemeBase && annotationLayer) {
    schemeSelect.addEventListener("change", () => {
      showScheme(schemeSelect.value);
    });

    physicsSvg.addEventListener("pointerdown", event => {
      const vector = event.target.closest(".vector-annotation");

      if (vector) {
        selectVector(vector);

        draggedVector = vector;

        const p = svgPoint(event);

        pointerOffset = {
          x: p.x - Number(vector.dataset.x1),
          y: p.y - Number(vector.dataset.y1)
        };

        physicsSvg.setPointerCapture?.(event.pointerId);

        return;
      }

      if (activeVectorTool) {
        const p = svgPoint(event);

        createVector(activeVectorTool, p.x, p.y);

        return;
      }

      selectVector(null);
    });

    physicsSvg.addEventListener("pointermove", event => {
      if (!draggedVector) {
        return;
      }

      const p = svgPoint(event);

      const oldX = Number(draggedVector.dataset.x1);
      const oldY = Number(draggedVector.dataset.y1);

      const nx = p.x - pointerOffset.x;
      const ny = p.y - pointerOffset.y;

      const dx = nx - oldX;
      const dy = ny - oldY;

      draggedVector.dataset.x1 = nx;
      draggedVector.dataset.y1 = ny;

      draggedVector.dataset.x2 =
        Number(draggedVector.dataset.x2) + dx;

      draggedVector.dataset.y2 =
        Number(draggedVector.dataset.y2) + dy;

      updateVectorPosition(draggedVector);
    });

    ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => {
      physicsSvg.addEventListener(type, () => {
        draggedVector = null;
      });
    });

    rotateArrowButton?.addEventListener(
      "click",
      rotateSelectedVector
    );

    deleteArrowButton?.addEventListener(
      "click",
      deleteSelectedVector
    );

    clearArrowsButton?.addEventListener("click", () => {
      clearAnnotations();

      if (schemeHelp) {
        schemeHelp.textContent = "Все обозначения удалены.";
      }
    });
  }

 
  // Выбор темы физики.
  topicSelect.addEventListener("change", () => {
    const id = topicSelect.value;

    clearResult();

    if (!id || !topics[id]) {
      currentTopic = null;
      currentFormula = null;

      workspace.classList.add("hidden");
      updateSchemeChoices("");

      return;
    }

    currentTopic = topics[id];

    workspace.classList.remove("hidden");

    renderGivenTable();
    renderFindOptions();
    renderFormulaOptions();
    updateSchemeChoices(id);
  });
  // Выбор искомой величины.
  findSelect.addEventListener("change", renderFormulaOptions);

  // Выбор формулы.
  formulaSelect.addEventListener("change", () => {
    const id = formulaSelect.value;

    currentFormula =
      currentTopic?.formulas.find(f => f.id === id) || null;

    if (!currentFormula) {
      formulaDescription.classList.add("hidden");
      formulaDescription.replaceChildren();

      renderSubstitution();
      clearResult();

      return;
    }

    formulaDescription.replaceChildren();

    const name = document.createElement("div");
    name.textContent = currentFormula.name;

    const display = document.createElement("div");
    display.className = "formula-display";
    display.textContent = currentFormula.display;

    formulaDescription.append(name, display);

    formulaDescription.classList.remove("hidden");

    renderSubstitution();
    clearResult();
  });

  // Проверка решения.
  checkButton.addEventListener("click", checkSolution);

// =========================================================
// 10.5. МНОГОШАГОВОЕ РЕШЕНИЕ С НЕСКОЛЬКИМИ ФОРМУЛАМИ
// =========================================================

const solutionStepsElement = byId("solutionSteps");
const addFormulaButton = byId("addFormulaButton");
const solutionResultElement = byId("solutionResult");

let multiSteps = [];

function createMultiStep() {
    return {
        target: "",
        formulaId: "",
        inputs: {},
        result: null
    };
}

function addMultiStep() {
    if (!currentTopic) {
        alert("Сначала выбери тему физики.");
        return;
    }

    multiSteps.push(createMultiStep());
    renderMultiSteps();
}

function renderMultiSteps() {
    if (!solutionStepsElement || !currentTopic) return;

    solutionStepsElement.replaceChildren();

    multiSteps.forEach((step, index) => {
        const card = document.createElement("div");
        card.className = "multi-step-card";

        const heading = document.createElement("h3");
        heading.textContent = "Шаг " + (index + 1);
        card.appendChild(heading);

        // Выбор искомой величины
        const targetLabel = document.createElement("label");
        targetLabel.textContent = "Что нужно найти?";

        const targetSelect = document.createElement("select");

        const emptyTarget = document.createElement("option");
        emptyTarget.value = "";
        emptyTarget.textContent = "Выбери величину";
        targetSelect.appendChild(emptyTarget);

        currentTopic.quantities.forEach(quantity => {
            const option = document.createElement("option");
            option.value = quantity.id;
            option.textContent =
                quantity.name + " (" + getSymbol(quantity.id) + ")";
            targetSelect.appendChild(option);
        });

        targetSelect.value = step.target;

        targetSelect.addEventListener("change", () => {
            step.target = targetSelect.value;
            step.formulaId = "";
            step.inputs = {};
            step.result = null;
            renderMultiSteps();
        });

        card.append(targetLabel, targetSelect);

        // Выбор формулы
        const formulaLabel = document.createElement("label");
        formulaLabel.textContent = "Выбери формулу";

        const formulaSelectElement = document.createElement("select");

        const emptyFormula = document.createElement("option");
        emptyFormula.value = "";
        emptyFormula.textContent = "Выбери формулу";
        formulaSelectElement.appendChild(emptyFormula);

        const available = currentTopic.formulas;

        available.forEach(formula => {
            const option = document.createElement("option");
            option.value = formula.id;
            option.textContent =
                formula.name + " — " + formula.display;
            formulaSelectElement.appendChild(option);
        });

        formulaSelectElement.value = step.formulaId;

        formulaSelectElement.addEventListener("change", () => {
            step.formulaId = formulaSelectElement.value;
            step.inputs = {};
            step.result = null;
            renderMultiSteps();
        });

        card.append(formulaLabel, formulaSelectElement);

        const selectedFormula = currentTopic.formulas.find(
            formula => formula.id === step.formulaId
        );

        if (selectedFormula) {
            const givenValues = getGivenValues();

            // Значения, полученные на предыдущих шагах
            const previousValues = {};

            multiSteps.slice(0, index).forEach(previousStep => {
                if (previousStep.result !== null) {
                    previousValues[previousStep.target] =
                        previousStep.result;
                }
            });

            const availableValues = {
                ...givenValues,
                ...previousValues
            };

            const inputsHeading = document.createElement("p");
            inputsHeading.textContent = "Значения для формулы:";
            card.appendChild(inputsHeading);

            selectedFormula.variables.forEach(variable => {
                const quantity = getQuantity(variable);

                const inputLabel = document.createElement("label");
                inputLabel.textContent =
                    (quantity ? quantity.name : getSymbol(variable)) +
                    " (" + getSymbol(variable) + ")";

                const input = document.createElement("input");
                input.type = "text";
                input.inputMode = "decimal";
                input.placeholder = "Введи значение";

                if (availableValues[variable] !== undefined) {
                    input.value = String(availableValues[variable]);
                    input.readOnly = true;
                    input.title = "Значение взято из предыдущих данных или шагов";
                } else if (step.inputs[variable] !== undefined) {
                    input.value = String(step.inputs[variable]);
                }

                input.addEventListener("input", () => {
                    step.inputs[variable] = input.value;
                    step.result = null;
                });

                card.append(inputLabel, input);
            });

            const calculateButton = document.createElement("button");
            calculateButton.type = "button";
            calculateButton.textContent = "Вычислить шаг";

            calculateButton.addEventListener("click", () => {
                const values = {
                    ...getGivenValues()
                };

                // Подставляем результаты предыдущих шагов
                multiSteps.slice(0, index).forEach(previousStep => {
                    if (previousStep.result !== null) {
                        values[previousStep.target] =
                            previousStep.result;
                    }
                });

                let hasError = false;

                selectedFormula.variables.forEach(variable => {
                    if (values[variable] !== undefined) return;

                    const number = parseNumber(
                        step.inputs[variable] || ""
                    );

                    if (!Number.isFinite(number)) {
                        hasError = true;
                    } else {
                        values[variable] = number;
                    }
                });

                if (hasError) {
                    step.result = null;
                    renderMultiSteps();

                    showMultiResult(
                        "Заполни все необходимые значения числами."
                    );
                    return;
                }

                const invalidDenominator =
                    selectedFormula.nonZero.some(
                        variable => values[variable] === 0
                    );

                if (invalidDenominator) {
                    showMultiResult(
                        "В этой формуле нельзя делить на ноль."
                    );
                    return;
                }

                const answer = selectedFormula.calculate(values);

                if (!Number.isFinite(answer)) {
                    showMultiResult(
                        "Не удалось выполнить вычисление. Проверь данные."
                    );
                    return;
                }

                step.result = answer;

                renderMultiSteps();

                const quantity = getQuantity(step.target);

                showMultiResult(
                    "Шаг " + (index + 1) + " выполнен! " +
                    getSymbol(step.target) + " = " +
                    formatNumber(answer) +
                    (quantity && quantity.unit
                        ? " " + quantity.unit
                        : "")
                );
            });

            card.appendChild(calculateButton);

            if (step.result !== null) {
                const output = document.createElement("p");
                output.className = "multi-step-result";
                output.textContent =
                    "Результат: " + getSymbol(step.target) +
                    " = " + formatNumber(step.result);
                card.appendChild(output);
            }
        }

        // Удаление шага
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Удалить шаг";

        deleteButton.addEventListener("click", () => {
            multiSteps.splice(index);
            renderMultiSteps();
            showMultiResult("Шаг удалён.");
        });

        card.appendChild(deleteButton);
        solutionStepsElement.appendChild(card);
    });
}

function showMultiResult(message) {
    if (!solutionResultElement) return;

    solutionResultElement.textContent = message;
    solutionResultElement.classList.remove("hidden");
}

// Кнопка добавления следующей формулы
if (addFormulaButton) {
    addFormulaButton.addEventListener("click", addMultiStep);
}

  calculationInput.addEventListener("input", clearResult);
  answerInput.addEventListener("input", clearResult);

  // Инициализация при загрузке страницы.
  if (topicSelect.value && topics[topicSelect.value]) {
    currentTopic = topics[topicSelect.value];

    workspace.classList.remove("hidden");

    renderGivenTable();
    renderFindOptions();
    renderFormulaOptions();
    updateSchemeChoices(topicSelect.value);
  } else {
    workspace.classList.add("hidden");
    updateSchemeChoices("");
  }
});