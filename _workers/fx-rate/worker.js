import { parse } from "csv-parse/browser/esm/sync";

const source = "https://www.rba.gov.au/statistics/tables/csv/f11.1-data.csv";
const series = {
  NZD: "FXRNZD", USD: "FXRUSD", GBP: "FXRUKPS", EUR: "FXREUR", CNY: "FXRCR",
  JPY: "FXRJY", HKD: "FXRHKD", SGD: "FXRSD",
};
const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

function observationDate(value) {
  const parts = /^(\d{2})-([A-Z][a-z]{2})-(\d{4})$/.exec(value);
  if (!parts) return null;
  const month = months.indexOf(parts[2]) + 1;
  if (!month) return null;
  const iso = [parts[3], String(month).padStart(2, "0"), parts[1]].join("-");
  const timestamp = Date.parse(iso + "T00:00:00Z");
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().startsWith(iso) ? iso : null;
}

export function extractRates(csv) {
  const rows = parse(csv, { bom: true, trim: true, skip_empty_lines: true, relax_column_count: true });
  const header = rows.findIndex(row => row[0] === "Series ID");
  if (header < 0) throw new Error("Missing Series ID row");

  const columns = Object.entries(series).map(([currency, id]) => {
    const column = rows[header].indexOf(id);
    if (column < 0) throw new Error("Missing series " + id);
    return { currency, column };
  });
  const latest = new Map();
  for (const row of rows.slice(header + 1)) {
    const date = observationDate(row[0]);
    if (!date) continue;
    for (const { currency, column } of columns) {
      const cell = row[column];
      if (!cell || !/^\d+(?:\.\d+)?$/.test(cell)) continue;
      const rate = Number(cell);
      if (rate > 0 && Number.isFinite(rate) && (!latest.has(currency) || date >= latest.get(currency).date)) {
        latest.set(currency, { currency, rate, date });
      }
    }
  }
  if (latest.size !== columns.length) throw new Error("Incomplete exchange rates");
  return columns.map(({ currency }) => latest.get(currency));
}

const headers = { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" };

export default {
  async fetch(request) {
    if (new URL(request.url).pathname !== "/rates") return new Response(null, { status: 404, headers });
    if (request.method !== "GET") {
      return new Response(null, { status: 405, headers: { ...headers, Allow: "GET" } });
    }
    try {
      const response = await fetch(source, { cache: "no-store", signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error("RBA returned HTTP " + response.status);
      const rates = extractRates(await response.text());
      return Response.json({ checkedAt: new Date().toISOString(), rates }, { headers });
    } catch (error) {
      console.error("RBA rate check failed", error.message);
      return Response.json({ error: "Could not read the RBA exchange rates." }, { status: 502, headers });
    }
  },
};
