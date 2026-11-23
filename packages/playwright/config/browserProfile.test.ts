import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import path from "node:path";
import { chromiumContextOptions, chromiumLaunchOptions } from "./browserProfile.js";

test("the checked-in MCP profile stays aligned with its shared browser profile", async () => {
  const file = path.resolve("packages/playwright/mcp/playwright-mcp.config.json");
  const value: unknown = JSON.parse(await readFile(file, "utf8"));
  assert.ok(value && typeof value === "object" && "browser" in value);
  const browser = (value as { browser: { launchOptions: unknown; contextOptions: unknown } }).browser;
  assert.deepEqual(browser.launchOptions, chromiumLaunchOptions);
  assert.deepEqual(browser.contextOptions, chromiumContextOptions);
});
