import { localEndpoint, productionEndpoint } from "./config.js";

const currencies = ["NZD", "USD", "GBP", "EUR", "CNY", "JPY", "HKD", "SGD"];
const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const endpoint = isLocal ? localEndpoint : productionEndpoint;
const storageKey = "rba-fx-v1:" + location.pathname;
const timeFormat = new Intl.DateTimeFormat("en-AU", {
  day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
  second: "2-digit", timeZoneName: "short", timeZone: "Australia/Sydney",
});
const refresh = document.querySelector("#refresh");
const status = document.querySelector("#status");
const checked = document.querySelector("#checked");
let current;

function validResult(data, expectedCurrencies = currencies) {
  return data && typeof data.checkedAt === "string" && Number.isFinite(Date.parse(data.checkedAt)) &&
    Array.isArray(data.rates) && data.rates.length === expectedCurrencies.length &&
    data.rates.every((item, index) => item && item.currency === expectedCurrencies[index] &&
      Number.isFinite(item.rate) && item.rate > 0 && /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
      Number.isFinite(Date.parse(item.date)));
}

function render() {
  const rows = currencies.map(currency => {
    const observation = current?.rates.find(item => item.currency === currency);
    const row = document.createElement("tr");
    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = currency === "CNY" ? "RMB (CNY)" : currency;
    row.append(label);
    const rate = row.insertCell();
    rate.className = "rate";
    rate.textContent = observation ? observation.rate.toLocaleString("en-AU", {
      minimumFractionDigits: currency === "JPY" ? 2 : 4, maximumFractionDigits: 10,
    }) : "—";
    return row;
  });
  document.querySelector("#rates").replaceChildren(...rows);
  if (current) {
    checked.dateTime = current.checkedAt;
    checked.textContent = timeFormat.format(new Date(current.checkedAt));
  }
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (validResult(saved) || validResult(saved, currencies.filter(code => code !== "GBP"))) {
    current = saved;
  }
} catch { /* Storage may be unavailable or contain an older format. */ }
render();

refresh.addEventListener("click", async () => {
  refresh.disabled = true;
  status.classList.remove("error");
  status.textContent = "Checking the RBA…";
  try {
    if (!endpoint) throw new Error("Configuration missing");
    const response = await fetch(endpoint, { cache: "no-store", signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error("Worker request failed");
    const result = await response.json();
    if (!validResult(result)) throw new Error("Invalid response");
    current = result;
    render();
    status.textContent = "";
    try {
      localStorage.setItem(storageKey, JSON.stringify(current));
    } catch {
      status.textContent = "Browser storage is unavailable for this check.";
    }
  } catch {
    status.classList.add("error");
    const reason = endpoint ? "RBA check failed." : "Check failed. The Worker endpoint needs to be configured.";
    status.textContent = reason + (current ? " Showing rates from the last successful check." : " No saved rates are available.");
  } finally {
    refresh.disabled = false;
  }
});
