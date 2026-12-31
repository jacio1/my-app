import { expect, test } from "@playwright/test";

test("calendar shows dated tasks and goals, including moves and cleared dates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const dialog = page.getByRole("dialog");
  const button = (name: string) => dialog.getByRole("button", { name, exact: true });
  await page.goto("/tasks?new=1");
  await dialog.getByRole("textbox").fill("Купить билет");
  await button("Дата задачи").click();
  await button("Завтра").click();
  await button("Добавить").click();
  await page.getByLabel("Редактировать задачу").click();
  await button("Дата задачи").click();
  await button("Сегодня").click();
  await button("Сохранить").click();
  await expect(dialog).toBeHidden();
  await page.goto("/goals?new=1");
  await dialog.getByLabel("Заголовок").fill("Поездка");
  await dialog.getByLabel("Описание цели").fill("Посетить музей");
  await button("Дата цели").click();
  await button("Сегодня").click();
  await button("Сохранить").click();
  await expect(dialog).toBeHidden();
  await page.goto("/calendar");
  await expect(page.getByText("Посетить музей")).toBeVisible();
  await page.getByRole("checkbox", { name: "Поездка" }).check();
  await expect(page.getByRole("checkbox", { name: "Купить билет" })).toBeVisible();
  await page.goto("/tasks");
  await page.getByLabel("Редактировать задачу").click();
  await button("Дата задачи").click();
  await button("Без даты").click();
  await button("Сохранить").click();
  await expect(dialog).toBeHidden();
  await page.goto("/calendar");
  await expect(page.getByRole("checkbox", { name: "Поездка" })).toBeChecked();
  await expect(page.getByText("Купить билет")).toHaveCount(0);
});

test("calendar groups all plans by date and shares checklist changes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => {
    const now = new Date().toISOString();
    const plans = ["2028-02-29", "2028-02-29", "2028-03-01", ""].map((date, index) => ({
      id: String(index), title: "Встреча " + index, text: index ? "Описание" : "09:00 - Завтрак",
      date, createdAt: now, updatedAt: now,
    }));
    localStorage.setItem("my-diary-app:v1", JSON.stringify({ schemaVersion: 2, tasks: [], notes: [], diary: [], goals: [], plans }));
  });
  await page.goto("/calendar?date=2028-02-29");
  await expect(page.getByText("Встреча 1")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByRole("checkbox", { name: /Завтрак/ }).check();
  await page.getByRole("button", { name: "Следующий месяц" }).click();
  await page.getByRole("button", { name: "2028-03-01" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByText("Встреча 2")).toBeVisible();
  await expect(page.getByRole("link", { name: /Составить план на/ })).toHaveAttribute("href", "/plans?new=1&date=2028-03-01");
  await page.goto("/calendar?date=2028-02-29");
  await expect(page.getByRole("checkbox", { name: /Завтрак/ })).toBeChecked();
});

test("completed tasks stay crossed out until leaving the page and keep their subtasks", async ({ page }) => {
  await page.goto("/tasks?new=1");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox").fill("Собрать вещи");
  await dialog.getByRole("button", { name: "Добавить", exact: true }).click();
  await page.getByRole("button", { name: "Подзадача", exact: true }).click();
  await page.getByRole("textbox", { name: "Название подзадачи" }).fill("Взять зарядку");
  await page.getByRole("button", { name: "Добавить", exact: true }).click();
  await page.getByRole("checkbox", { name: "Взять зарядку" }).click();
  await page.getByText("Взять зарядку", { exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Взять зарядку" })).not.toBeChecked();
  await page.getByText("Взять зарядку", { exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Взять зарядку" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Собрать вещи" })).not.toBeChecked();
  await page.getByRole("heading", { name: "Собрать вещи" }).click();
  await expect(page.getByRole("heading", { name: "Собрать вещи" })).toHaveCSS("text-decoration-line", "line-through");
  await page.getByRole("link", { name: "Заметки", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Заметки", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Задачи", exact: true }).click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByRole("heading", { name: "Собрать вещи" })).toHaveCount(0);
  await page.getByRole("button", { name: /Выполненные.*1/ }).click();
  await expect(page.getByRole("checkbox", { name: "Собрать вещи" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Взять зарядку" })).toBeChecked();
});

test("plans and goals survive reload, editing and deletion", async ({ page }) => {
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  await page.goto("/plans?new=1");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByLabel("Заголовок").fill("План на завтра");
  await dialog.getByRole("button", { name: "Дата плана" }).click();
  await dialog.getByRole("button", { name: "Завтра" }).click();
  await dialog.getByLabel("Текст плана").fill("Закончить проект\nПрогуляться");
  await dialog.getByRole("button", { name: "Сохранить", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "План на завтра" })).toBeVisible();
  await page.getByRole("button", { name: "Редактировать", exact: true }).click();
  await dialog.getByLabel("Заголовок").fill("Обновлённый план");
  await dialog.getByRole("button", { name: "Сохранить", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Обновлённый план" })).toBeVisible();
  await page.goto("/goals?new=1");
  await dialog.getByLabel("Заголовок").fill("Прочитать книгу");
  await dialog.getByLabel("Описание цели").fill("Читать по главе каждый день");
  await dialog.getByRole("button", { name: "Сохранить", exact: true }).click();
  await page.getByRole("button", { name: "Цель достигнута", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Вернуть в работу" })).toBeVisible();
  await page.getByRole("button", { name: "Удалить", exact: true }).click();
  await expect(dialog.getByRole("heading", { name: "Удалить запись?" })).toBeVisible();
  await dialog.getByRole("button", { name: "Удалить", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Прочитать книгу" })).toHaveCount(0);
  expect(failures).toEqual([]);
});

test("old browser data is preserved during schema migration", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("my-diary-app:v1", JSON.stringify({ schemaVersion: 1, tasks: [], notes: [{ id: "old", title: "Старая заметка", text: "Не потерять", createdAt: "2026-01-01T12:00:00Z", updatedAt: "2026-01-01T12:00:00Z" }], diary: [] })));
  await page.goto("/notes");
  await expect(page.getByRole("heading", { name: "Старая заметка" })).toBeVisible();
  await page.getByRole("button", { name: "Новая заметка", exact: true }).click();
  await page.getByRole("dialog").getByLabel("Текст заметки").fill("Новая мысль");
  await page.getByRole("dialog").getByRole("button", { name: "Сохранить", exact: true }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("my-diary-app:v1")!));
  expect(saved.schemaVersion).toBe(2);
  expect(saved.notes).toHaveLength(2);
});

test("profile and navigation fit a phone and expose a valid install manifest", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Ваше пространство" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Войти через Google" })).toBeDisabled();
  await page.getByText("Хранение и синхронизация", { exact: true }).click();
  await expect(page.getByText(/Привычки и финансы хранятся/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const island = page.getByRole("navigation", { name: "Разделы" });
  await expect(island.getByRole("link")).toHaveCount(4);
  await expect(island.locator(":scope > :is(a,button)")).toHaveText(["Главная", "Календарь", "Задачи", "Дневник", "Ещё"]);
  await expect(island.getByRole("link", { name: "Календарь" })).toHaveAttribute("href", "/calendar");
  const more = island.getByRole("button", { name: "Ещё", exact: true });
  await expect(more).toBeInViewport();
  await more.click();
  const menu = page.getByRole("dialog", { name: "Ещё" });
  await expect(menu).toHaveCSS("height", "844px");
  await expect(menu.getByRole("link", { name: "Календарь" })).toHaveAttribute("href", "/calendar");
  await expect(menu.getByRole("link", { name: "Профиль" })).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(more).toBeFocused();
  await more.click();
  await menu.getByRole("link", { name: "Цели", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Цели", exact: true })).toBeVisible();
  await expect(menu).toBeHidden();
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ id: "/", display: "standalone", start_url: "/" });
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok()).toBe(true);
  await page.screenshot({ path: "test-results/mobile-goals.png", fullPage: true });
  await more.click();
  await expect(menu.getByRole("link", { name: "Цели", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(menu.getByRole("link", { name: "Профиль", exact: true })).toBeInViewport();
});

test("cloud APIs fail closed without server configuration", async ({ request }) => {
  for (const path of ["/api/v1/records", "/api/connections"]) {
    const response = await request.get(path);
    expect([401, 503]).toContain(response.status());
    const body = await response.json();
    expect(body.records).toBeUndefined();
    expect(body.error).toBeTruthy();
  }
  const metadata = await (await request.get("/.well-known/oauth-authorization-server")).json();
  expect(metadata.code_challenge_methods_supported).toEqual(["S256"]);
  const blocked = await request.post("/api/mcp", { headers: { Origin: "https://attacker.example" }, data: {} });
  expect(blocked.status()).toBe(403);
  const invalidToken = await request.post("/api/mcp", { data: {} });
  expect(invalidToken.status()).toBe(401);
  expect(invalidToken.headers()["www-authenticate"]).toContain("oauth-protected-resource");
});

test("tomorrow's plan supports time slots, plain text and numbered steps", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Выбрать дату").click();
  await button("Завтра").click();
  const tomorrow = await page.evaluate(() => {
    const day = new Date();
    day.setDate(day.getDate() + 1);
    return day.toLocaleDateString("sv-SE");
  });
  const create = page.getByRole("link", { name: /Составить план на/ });
  await expect(create).toHaveAttribute("href", "/plans?new=1&date=" + tomorrow);
  await create.click();
  await button("По времени").click();
  await page.getByLabel("Пункт 1", { exact: true }).fill("Завтрак");
  await button("Добавить пункт").click();
  await page.getByLabel("Пункт 2", { exact: true }).fill("Встреча");
  await page.screenshot({ path: "test-results/editor.png" });
  await button("Текст").click();
  await expect(page.getByLabel("Текст плана")).toHaveValue("09:00 - Завтрак\n10:00 - Встреча");
  await button("Список").click();
  await button("Сохранить").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.reload();
  await button("Редактировать").click();
  await expect(page.getByLabel("Пункт 2", { exact: true })).toHaveValue("Встреча");
  await button("Дата плана").click();
  await expect(button(tomorrow)).toHaveAttribute("aria-pressed", "true");
});

test("daily progress combines timed and numbered plans and persists across views", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => {
    const now = new Date();
    const plans = ["09:00 - Завтрак", "1. Прогулка", "Свободный текст"].map((text, index) => ({
      id: String(index), title: "План " + index, text, date: now.toLocaleDateString("sv-SE"),
      createdAt: now.toISOString(), updatedAt: now.toISOString(),
    }));
    localStorage.setItem("my-diary-app:v1", JSON.stringify({ schemaVersion: 2, tasks: [], notes: [], diary: [], goals: [], plans }));
  });
  await page.reload();
  const progress = page.getByRole("progressbar", { name: "Выполнение плана" });
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
  await page.getByRole("checkbox", { name: /Завтрак/ }).check();
  await expect(progress).toHaveAttribute("aria-valuenow", "50");
  await page.goto("/plans");
  await expect(page.getByRole("checkbox", { name: /Завтрак/ })).toBeChecked();
  await page.getByRole("checkbox", { name: /Прогулка/ }).check();
  await page.goto("/");
  await expect(progress).toHaveAttribute("aria-valuenow", "100");
  await page.getByRole("checkbox", { name: /Завтрак/ }).uncheck();
  await expect(progress).toHaveAttribute("aria-valuenow", "50");
  await page.getByRole("button", { name: "Выбрать дату" }).click();
  await page.getByRole("button", { name: "Завтра" }).click();
  await expect(progress).toHaveCount(0);
});

test("adding plan rows keeps the next input and add button in view", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/plans?new=1");
  await page.getByRole("button", { name: "Список", exact: true }).click();
  const add = page.getByRole("button", { name: "Добавить пункт" });
  for (let index = 2; index <= 16; index++) {
    await expect(add).toBeInViewport({ ratio: 1 });
    await add.click();
    const input = page.getByLabel("Пункт " + index, { exact: true });
    await expect(input).toBeFocused();
    await expect(input).toBeInViewport({ ratio: 1 });
    const bounds = (await input.boundingBox())!;
    expect(bounds.y + bounds.height).toBeLessThanOrEqual((await add.boundingBox())!.y);
  }
  await page.getByRole("dialog").evaluate(dialog => dialog.scrollTop = 0);
  await expect(add).toBeInViewport({ ratio: 1 });
  const first = page.getByLabel("Пункт 1", { exact: true });
  await first.fill("Прогулка");
  await first.press("Enter");
  await expect(page.getByLabel("Пункт 2", { exact: true })).toBeFocused();
});

test.describe("touch editors", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("the editor follows a smaller visual viewport when the keyboard opens", async ({ page }) => {
    await page.goto("/plans?new=1");
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Список", exact: true }).tap();
    const input = dialog.getByLabel("Пункт 1", { exact: true });
    await input.fill("Проверить почту");
    // Mobile Safari can pan the page as well as reduce its visible height.
    await page.evaluate(() => {
      Object.defineProperties(window.visualViewport!, { height: { value: 390 }, offsetTop: { value: 30 } });
      window.visualViewport!.dispatchEvent(new Event("resize"));
    });
    await input.press("Enter");
    const next = dialog.getByLabel("Пункт 2", { exact: true });
    await expect(next).toBeFocused();
    const field = (await next.boundingBox())!;
    const add = (await dialog.getByRole("button", { name: "Добавить пункт" }).boundingBox())!;
    expect(field.y).toBeGreaterThanOrEqual(30);
    expect(field.y + field.height).toBeLessThanOrEqual(add.y);
    expect(add.y + add.height).toBeLessThanOrEqual(420);
  });
});

test("daily habits use the selected date and share checks with the tracker", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const region = page.getByRole("region", { name: "Привычки" });
  await region.getByRole("button", { name: "Добавить привычку" }).click();
  await page.getByLabel("Название привычки").fill("Прогулка");
  await page.getByRole("button", { name: "Росток" }).click();
  await page.getByRole("button", { name: "Сохранить", exact: true }).click();
  const habit = region.getByRole("button", { name: /^Прогулка,/ });
  await expect(habit).toBeInViewport();
  await habit.click();
  await expect(region.getByText("1 из 1")).toBeVisible();
  await page.getByRole("button", { name: "Выбрать дату" }).click();
  await page.getByRole("button", { name: "Завтра" }).click();
  await expect(habit).toBeDisabled();
  await expect(habit).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Сегодня" }).click();
  await expect(habit).toHaveAttribute("aria-pressed", "true");
  const past = await page.evaluate(() => {
    const day = new Date();
    day.setDate(day.getDate() - 10);
    return day.toLocaleDateString("sv-SE");
  });
  await page.goto("/?date=" + past);
  await expect(habit).toHaveAttribute("aria-pressed", "false");
  await habit.click();
  await region.getByRole("link", { name: "Все привычки" }).click();
  await expect(page.getByRole("button", { name: "Прогулка, " + past })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "К сегодняшнему дню" }).click();
  const current = page.getByRole("button", { name: /^Прогулка,/ }).and(page.locator('[aria-current="date"]'));
  await expect(current).toHaveAttribute("aria-pressed", "true");
  await current.click();
  await page.goto("/");
  await expect(habit).toHaveAttribute("aria-pressed", "false");
});

test("mobile trackers persist daily checks and calculator transactions", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Ещё").click();
  await page.getByRole("link", { name: "Привычки", exact: true }).click();
  await button("Новая привычка").click();
  await page.getByLabel("Название привычки").fill("Чтение");
  await button("Сохранить").click();
  const today = page.getByRole("button", { name: /^Чтение,/ }).and(page.locator('[aria-current="date"]'));
  await today.click();
  await page.reload();
  await expect(today).toHaveAttribute("aria-pressed", "true");
  await button("Ещё").click();
  await page.getByRole("link", { name: "Финансы", exact: true }).click();
  await button("Новая операция").click();
  await button("Калькулятор").click();
  for (const key of ["2", "+", "3", "×", "4", "="]) await button(key).click();
  await expect(button("Калькулятор")).toBeFocused();
  await expect(page.getByLabel("Сумма")).toHaveValue("14");
  await page.getByLabel("Категория").fill("Кофе");
  await button("Сохранить").click();
  await expect(page.getByRole("heading", { name: "Расходы по категориям" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /Кофе/ })).toContainText("-14,00");
});
