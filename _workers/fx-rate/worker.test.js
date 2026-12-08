import assert from "node:assert/strict";
import test from "node:test";
import { extractRates } from "./worker.js";

const header = "Series ID,FXRTWI,FXRJY,FXRCR,FXRNZD,FXRSD,FXREUR,FXRHKD,FXRUSD,FXRUKPS";
const newest = "08-Dec-2026,60,105.32,4.3791,1.2148,0.8489,N/A, ,0.6561,";
const older = "07-Dec-2026,60,105.00,4.3700,1.2100,0.8400,0.6001,5.1100,0.6500,0.5100";

test("maps shuffled columns by ID and dates each currency's latest numeric value", () => {
  const csv = ['\uFEFFTitle,"Metadata, with commas"', "", header, newest, older, ""].join("\r\n");
  const rates = extractRates(csv);
  assert.deepEqual(rates.map(row => row.currency), ["NZD", "USD", "GBP", "EUR", "CNY", "JPY", "HKD", "SGD"]);
  assert.deepEqual(rates.map(row => row.rate), [1.2148, 0.6561, 0.51, 0.6001, 4.3791, 105.32, 5.11, 0.8489]);
  assert.deepEqual(rates.filter(row => row.date === "2026-12-07").map(row => row.currency), ["GBP", "EUR", "HKD"]);
  assert.equal(rates.filter(row => row.date === "2026-12-08").length, 5);
});

test("a missing series or missing history fails the check", () => {
  assert.throws(() => extractRates(header.replace("FXRNZD", "OTHER") + "\n" + older), /Missing series/);
  assert.throws(() => extractRates(header + "\n" + newest), /Incomplete exchange rates/);
});
