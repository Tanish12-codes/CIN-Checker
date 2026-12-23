import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const LISTED = "L17110MH1973PLC019786";
const UNLISTED = "U72900KA2010PTC086596";
const TYPO = "L1711OMH1973PLC019786"; // letter O in the industry code
const BAD_STATE = "U72900ZZ2010PTC086596";
const LLP = "AAB-1234";

const box = (page: Page) => page.getByLabel("CINs or LLPINs, one per line");
const rows = (page: Page) => page.locator("#rows > li");
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;

/** Put text in the box in one step. Typing thousands of lines would test the test tool. */
async function enter(page: Page, text: string, paste = false): Promise<void> {
  await box(page).evaluate(
    (node, { text, paste }) => {
      const area = node as HTMLTextAreaElement;
      if (paste) area.dispatchEvent(new Event("paste", { bubbles: true }));
      area.value = text;
      area.dispatchEvent(new Event("input", { bubbles: true }));
    },
    { text, paste },
  );
}

const noSidewaysScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test.beforeEach(async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(String(error)));
  page.on("console", (message) => { if (message.type() === "error") problems.push(message.text()); });
  (page as Page & { problems?: string[] }).problems = problems;
  await page.goto("/");
});

test.afterEach(async ({ page }) => {
  expect((page as Page & { problems?: string[] }).problems ?? []).toEqual([]);
});

test("the empty page explains a CIN", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "What a CIN tells you" })).toBeVisible();
  await expect(page.locator(".anatomy li")).toHaveCount(6);
  await expect(page.getByText("They are not uploaded.")).toBeVisible();
  await expect(page.locator("#results")).toBeHidden();
  await noSidewaysScroll(page);
});

test("a slim header names the tool and links to FileSure without looking official", async ({ page }) => {
  const header = page.getByRole("banner");
  await expect(header.getByText("CIN and LLPIN checker")).toBeVisible();
  await expect(header.getByRole("link", { name: "filesure.in" })).toHaveAttribute("href", "https://www.filesure.in/");
  await expect(header.locator("img, svg")).toHaveCount(0);
  expect((await page.locator(".bar").boundingBox())?.height).toBeLessThanOrEqual(48);
  await expect(page.getByText("Not an official FileSure page.")).toBeVisible();
});

test("the empty box shows a readable example that is not checked", async ({ page }) => {
  await expect(page.getByText("CINs or LLPINs, one per line")).toBeVisible();
  await expect(box(page)).toHaveAttribute("placeholder", `For example:\n${LISTED}\nAAA-0001`);
  await expect(box(page)).toHaveValue("");
  await expect(rows(page)).toHaveCount(0);
  const contrast = await box(page).evaluate((node) => {
    const light = (color: string) => {
      const [r = 0, g = 0, b = 0] = (color.match(/[\d.]+/g) ?? []).map(Number).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const example = getComputedStyle(node, "::placeholder");
    if (example.opacity !== "1") return 0;
    return (light(getComputedStyle(node).backgroundColor) + 0.05) / (light(example.color) + 0.05);
  });
  expect(contrast).toBeGreaterThanOrEqual(4.5);
});

test("a mixed list shows status in words, facts and errors", async ({ page }) => {
  await enter(page, [LISTED, UNLISTED, BAD_STATE, LLP].join("\n"));
  await expect(rows(page)).toHaveCount(4);
  await expect(rows(page).nth(0)).toContainText(/Valid.*Listed company.*Maharashtra.*1973/s);
  await expect(rows(page).nth(1)).toContainText(/Valid.*Unlisted company.*Karnataka.*2010/s);
  await expect(rows(page).nth(2)).toContainText("Not valid");
  await expect(rows(page).nth(2).locator(".problems li").first()).toBeVisible();
  await expect(rows(page).nth(2).locator("mark")).toHaveText("ZZ");
  await expect(rows(page).nth(3)).toContainText("An LLPIN does not contain the state, year or listing status.");
  await expect(page.getByRole("button", { name: "All 4" })).toBeVisible();
  await noSidewaysScroll(page);
});

test("filters show only matching rows", async ({ page }) => {
  await enter(page, [LISTED, BAD_STATE, LLP].join("\n"));
  await page.getByRole("button", { name: "Not valid 1" }).click();
  await expect(rows(page)).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Not valid 1" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Check 0" }).click();
  await expect(page.getByText("No numbers are marked “Check”.")).toBeVisible();
});

test("a suggestion replaces only that number, and can be undone", async ({ page }) => {
  const before = [LISTED, TYPO, BAD_STATE, TYPO].join("\n");
  await enter(page, before);
  await rows(page).nth(3).getByRole("button", { name: /Use this number/ }).click();
  await expect(box(page)).toHaveValue([LISTED, TYPO, BAD_STATE, LISTED].join("\n"));
  await expect(rows(page).nth(3)).toBeFocused();
  await expect(page.locator("#entry-status")).toContainText("Line 4 changed");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(box(page)).toHaveValue(before);
});

test("a suggestion finds the right number among several, whatever the line breaks", async ({ page }) => {
  await enter(page, `${LISTED}\u2028${TYPO} and ${TYPO}\n${LLP}`);
  await expect(rows(page)).toHaveCount(4);
  await rows(page).nth(2).getByRole("button", { name: /Use this number/ }).click();
  await expect(box(page)).toHaveValue(`${LISTED}\u2028${TYPO} and ${LISTED}\n${LLP}`);
});

test("example, clear and undo", async ({ page }) => {
  await page.getByRole("button", { name: "Try an example" }).click();
  await expect(rows(page)).not.toHaveCount(0);
  const example = await box(page).inputValue();
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(box(page)).toHaveValue("");
  await expect(page.locator("#guide")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(box(page)).toHaveValue(example);
});

test("undo brings back the person's own list, even after a button is pressed twice", async ({ page }) => {
  const own = `my own list ${LISTED}`;
  for (const [name, presses] of [["Try an example", 1], ["Try an example", 2], ["Clear", 2]] as const) {
    await enter(page, own);
    for (let press = 0; press < presses; press += 1) await page.getByRole("button", { name }).click();
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(box(page), `${name}, pressed ${presses} times`).toHaveValue(own);
  }
});

test("repeats point to the first line", async ({ page }) => {
  await enter(page, [LISTED, UNLISTED, LISTED].join("\n"));
  await expect(rows(page).nth(2)).toContainText("Repeat of line 1");
});

test("typed HTML is shown as text", async ({ page }) => {
  await enter(page, "<img src=x onerror=alert(1)>");
  await expect(rows(page).first()).toBeVisible();
  await expect(page.locator("#results img")).toHaveCount(0);
});

test("a 5,000 character line is shortened", async ({ page }) => {
  await enter(page, "X".repeat(5000));
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText("5,000 characters in all");
  expect((await rows(page).first().innerText()).length).toBeLessThan(600);
  await noSidewaysScroll(page);
});

test("20,000 lines are drawn in batches and typing stays quick", async ({ page }) => {
  test.slow();
  await enter(page, Array.from({ length: 20_000 }, (_, i) => [LISTED, BAD_STATE, LLP][i % 3]).join("\n"));
  await expect(page.getByText("Showing 100 of 20,000")).toBeVisible({ timeout: 20_000 });
  await expect(rows(page)).toHaveCount(100);
  const delay = await box(page).evaluate((node) => {
    const area = node as HTMLTextAreaElement;
    const start = performance.now();
    area.setRangeText("U", 0, 0, "end");
    area.dispatchEvent(new Event("input", { bubbles: true }));
    return performance.now() - start;
  });
  expect(delay).toBeLessThan(50);
  await page.getByRole("button", { name: "Show more" }).click();
  await expect(rows(page)).toHaveCount(200);
  await expect(rows(page).nth(100)).toBeFocused();
});

test("copy confirms, and copies tab-separated rows", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "Only Chromium lets a test grant clipboard access");
  await context.grantPermissions(["clipboard-write"]);
  await enter(page, LISTED);
  await page.getByRole("button", { name: "Copy table" }).click();
  await expect(page.locator("#export-status")).toContainText("Copied 1 row.");
  // The page is not allowed to read the clipboard, so paste with the keyboard.
  await page.getByRole("button", { name: "Clear" }).click();
  await box(page).press("ControlOrMeta+V");
  const copied = await box(page).inputValue();
  expect(copied).toContain(LISTED);
  expect(copied).toContain("\t");
});

test("a blocked clipboard still offers the table", async ({ page }) => {
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("blocked")) } }),
  );
  await enter(page, LISTED);
  await page.getByRole("button", { name: "Copy table" }).click();
  const manual = page.getByLabel(/Your browser blocked copying/);
  await expect(manual).toBeFocused();
  await expect(manual).toHaveValue(new RegExp(LISTED));
  await page.getByRole("button", { name: "Close" }).click();
  await expect(manual).toBeHidden();
});

test("download saves a CSV and confirms it", async ({ page }) => {
  await enter(page, LISTED);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CSV" }).click();
  expect((await download).suggestedFilename()).toBe("cin-llpin-results.csv");
  await expect(page.locator("#export-status")).toContainText("Downloaded 1 row");
});

test("a download straight after typing in a long list includes the new line", async ({ page }) => {
  await enter(page, Array(400).fill(LISTED).join("\n"));
  await expect(page.getByRole("button", { name: "All 400" })).toBeVisible();
  const status = await page.evaluate((extra) => {
    const area = document.querySelector<HTMLTextAreaElement>("#numbers")!;
    area.value += `\n${extra}`;
    area.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector<HTMLButtonElement>("#download")!.click();
    return document.querySelector("#export-status")!.textContent;
  }, LLP);
  expect(status).toContain("Downloaded 401 rows");
});

test("on a phone, pasting brings the results into view", async ({ page }) => {
  test.skip(!isPhone(page), "Results are already beside the input on a laptop");
  await enter(page, Array(12).fill(LISTED).join("\n"), true);
  await expect.poll(() => page.locator("#results-title").evaluate((node) => Math.round(node.getBoundingClientRect().top))).toBeLessThan(100);
});

test("the summary is announced once, after typing stops", async ({ page }) => {
  await box(page).pressSequentially(LISTED, { delay: 10 });
  await expect(page.locator("#summary")).toHaveText("");
  await expect(page.locator("#summary")).toHaveText("1 number: 1 valid, 0 to check, 0 not valid.");
});

test("on a phone, the counts show under the buttons without moving the page", async ({ page }) => {
  const counts = page.locator("#entry-summary");
  if (!isPhone(page)) {
    await enter(page, LISTED);
    await expect(rows(page)).toHaveCount(1);
    await expect(counts).toBeHidden();
    return;
  }
  const place = () => page.evaluate(() => [document.querySelector(".output")!.getBoundingClientRect().top + window.scrollY, window.scrollY]);
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await box(page).focus();
    const before = await place();
    for (const [text, words] of [
      [LISTED, "1 number: 1 valid, 0 to check, 0 not valid."],
      [`${LISTED}\n${BAD_STATE}`, "2 numbers: 1 valid, 0 to check, 1 not valid."],
      ["---", "No CIN or LLPIN was found."],
      ["", ""],
    ] as const) {
      await enter(page, text);
      await expect(counts).toHaveText(words);
      if (words) await expect(counts).toBeInViewport();
      expect(await place()).toEqual(before);
      await expect(box(page)).toBeFocused();
      await noSidewaysScroll(page);
    }
    // The same place also holds the Undo button. Typing afterwards must not move the page either.
    await enter(page, LLP);
    await page.getByRole("button", { name: "Clear" }).click();
    await expect(page.locator("#entry-status")).toHaveText("Cleared.");
    expect(await place()).toEqual(before);
    await enter(page, "");
  }
  // Only the hidden summary is announced, so screen readers do not hear the counts twice.
  await expect(counts).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("[role=status] #entry-summary")).toHaveCount(0);
});

test("input without a number gets a visible and announced answer", async ({ page }) => {
  for (const text of ["😀", "---", "...", "?", "CIN:", "A", "A ".repeat(50_000)]) {
    await enter(page, text);
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page).first()).toContainText("No CIN or LLPIN was found here.");
    await expect(page.locator("#guide")).toBeHidden();
    await expect(page.locator("#summary")).toHaveText("No CIN or LLPIN was found.");
    await noSidewaysScroll(page);
    await enter(page, " \n\n");
    await expect(page.locator("#guide")).toBeVisible();
    await expect(page.locator("#results")).toBeHidden();
    await expect(page.locator("#summary")).toHaveText("");
  }
});

test("nothing is sent over the network while checking", async ({ page }) => {
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  page.on("request", (request) => { if (!request.url().startsWith("blob:")) requests.push(request.url()); });
  await enter(page, [LISTED, TYPO].join("\n"));
  await expect(rows(page)).toHaveCount(2);
  expect(requests).toEqual([]);
});

test("accessible in every main state, with large enough targets", async ({ page }) => {
  const audit = async () => {
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  };
  await audit();
  await enter(page, [LISTED, TYPO, BAD_STATE, LLP, LISTED].join("\n"));
  await page.locator("#reference summary").click();
  await audit();
  const small = await page.locator("button:visible, summary:visible, a:visible").evaluateAll((nodes) =>
    nodes.filter((node) => { const r = node.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).map((node) => node.textContent),
  );
  expect(small).toEqual([]);
});

test("narrow and zoomed screens never scroll sideways", async ({ page }) => {
  await enter(page, [LISTED, TYPO, BAD_STATE, LLP, "X".repeat(300)].join("\n"));
  for (const width of [320, 390, 720, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await noSidewaysScroll(page);
  }
});

test("the live security headers are in place", async ({ request }) => {
  const page = await request.get("/");
  expect(page.headers()["content-security-policy"]).toContain("connect-src 'self'");
  expect(page.headers()["x-content-type-options"]).toBe("nosniff");
  expect(page.headers()["cache-control"] ?? "").not.toContain("immutable");
  const asset = /\/assets\/[^"]+\.js/.exec(await page.text())?.[0] ?? "";
  expect((await request.get(asset)).headers()["cache-control"]).toContain("immutable");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the page says what is needed and keeps the guide", async ({ page }) => {
    await expect(page.locator(".notice")).toBeVisible();
    await expect(page.locator("#numbers")).toBeHidden();
    await expect(page.locator(".anatomy")).toBeVisible();
  });
});
