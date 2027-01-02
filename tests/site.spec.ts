import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const up = (page: Page) => page.locator("pre").filter({ hasText: "devzonectl up" });

test.beforeEach(({ page }) => {
  page.on("pageerror", (error) => { throw error; });
});

for (const [locale, lang, title] of [
  ["fr-FR", "fr", "Votre plateforme de développement, sur votre machine"],
  ["en-US", "en", "Your development platform, on your own machine"],
  ["de-DE", "en", "Your development platform, on your own machine"],
] as const) {
  test.describe(locale, () => {
    test.use({ locale });
    test("the page follows the browser language", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
    });
  });
}

test.describe("English", () => {
  test.use({ locale: "en-US" });

  test("no French is left, and the choice of language is remembered", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
    expect((await page.locator("body").innerText()).match(/.*[éèàçêùÀ].*/g)).toBeNull();
    expect(await page.title()).toBe("devzone: your development platform, on your own machine");
    await page.getByRole("button", { name: "Français" }).click();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  });
});

test("the command and the memory follow the choices, in both languages", async ({ page }) => {
  await page.goto("/");
  await expect(up(page)).toHaveText("devzonectl up --modules gitlab");
  await expect(page.locator("#mem")).toHaveText("11 GB");
  await page.getByRole("checkbox", { name: "Nexus" }).check();
  await page.getByRole("checkbox", { name: "GitLab" }).uncheck();
  await page.getByText("Linux", { exact: true }).click();
  await page.getByRole("button", { name: "Français" }).click();
  await expect(up(page)).toHaveText("devzonectl up --modules nexus");
  await expect(page.locator("#mem")).toHaveText("9 Go");
  await expect(page.locator("pre").first()).toHaveText("docker info");
  await page.getByRole("checkbox", { name: "Nexus" }).uncheck();
  await expect(up(page)).toHaveText("devzonectl up");
  for (const name of ["PostgreSQL", "MySQL", "MongoDB", "RabbitMQ", "Kafka"]) await page.getByRole("checkbox", { name }).check();
  await expect(up(page)).toHaveText("devzonectl up --modules postgresql,mysql,mongodb,rabbitmq,kafka");
  await expect(page.locator("#mem")).toHaveText("11 Go");
});

test("a command can be copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("listitem").filter({ hasText: "devzonectl up" }).getByRole("button", { name: "Copy" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("devzonectl up --modules gitlab");
});

for (const width of [360, 390, 768, 1280]) {
  test(`no sideways scroll at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    for (const name of ["Français", "English"]) {
      await page.getByRole("button", { name }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`accessible in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
  });
}

test("nothing is loaded from elsewhere and no cookie is set", async ({ page, context, baseURL }) => {
  const elsewhere: string[] = [];
  page.on("request", (request) => { if (!request.url().startsWith(baseURL!)) elsewhere.push(request.url()); });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(elsewhere).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test("links inside the page lead somewhere", async ({ page }) => {
  await page.goto("/");
  for (const href of await page.locator('a[href^="#"]').evaluateAll((links) => links.map((a) => a.getAttribute("href")!)))
    await expect(page.locator(href)).toHaveCount(1);
});
