const PRIMARY_API =
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";
const FALLBACK_API = "https://latest.currency-api.pages.dev/v1/currencies";

const form = document.getElementById("converter-form");
const amountInput = document.getElementById("amount-input");
const fromSelect = document.getElementById("from-select");
const toSelect = document.getElementById("to-select");
const fromFlag = document.getElementById("from-flag");
const toFlag = document.getElementById("to-flag");
const swapBtn = document.getElementById("swap-btn");
const msgEl = document.getElementById("msg");
const rateMetaEl = document.getElementById("rate-meta");
const submitBtn = document.getElementById("submit-btn");

const rateCache = new Map();

/**
 * Populate both currency dropdowns from countryList (defined in codes.js).
 */
function populateCurrencyDropdowns() {
  const codes = Object.keys(countryList).sort();

  for (const select of [fromSelect, toSelect]) {
    const fragment = document.createDocumentFragment();
    for (const code of codes) {
      const option = document.createElement("option");
      option.value = code;
      option.textContent = code;
      if (select === fromSelect && code === "USD") {
        option.selected = true;
      } else if (select === toSelect && code === "PKR") {
        option.selected = true;
      }
      fragment.appendChild(option);
    }
    select.appendChild(fragment);
  }
}

const FLAG_SVG_BASE =
  "https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/flags/4x3";
const FLAG_PNG_FALLBACK = "https://flagcdn.com/w40";

/**
 * Update flag image for a given currency select element.
 */
function updateFlag(selectEl, imgEl) {
  const currencyCode = selectEl.value;
  const countryCode = countryList[currencyCode];

  if (!countryCode) {
    imgEl.style.display = "none";
    return;
  }

  const lowerCountry = countryCode.toLowerCase();
  let triedFallback = false;

  imgEl.style.display = "block";
  imgEl.alt = `${currencyCode} flag`;
  imgEl.onerror = () => {
    if (!triedFallback) {
      triedFallback = true;
      imgEl.src = `${FLAG_PNG_FALLBACK}/${lowerCountry}.png`;
      return;
    }
    imgEl.style.display = "none";
  };
  imgEl.src = `${FLAG_SVG_BASE}/${lowerCountry}.svg`;
}

/**
 * Format numeric values cleanly for display.
 */
function formatValue(value) {
  if (value === 0) return "0";
  const abs = Math.abs(value);
  const maxFractionDigits = abs < 0.01 ? 6 : abs < 1 ? 4 : 2;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
}

/**
 * Fetch exchange rates for a base currency with fallback CDN support.
 */
async function fetchRates(baseCode) {
  const lowerBase = baseCode.toLowerCase();
  if (rateCache.has(lowerBase)) {
    return rateCache.get(lowerBase);
  }

  const urls = [
    `${PRIMARY_API}/${lowerBase}.json`,
    `${FALLBACK_API}/${lowerBase}.json`,
  ];

  let lastError = null;
  for (const url of urls) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data && data[lowerBase]) {
        rateCache.set(lowerBase, data);
        return data;
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("Unable to fetch exchange rates.");
}

/**
 * Validate input, fetch latest rate, and render conversion output.
 */
async function updateExchangeRate() {
  const rawValue = amountInput.value.trim();
  const amount = Number.parseFloat(rawValue);

  if (rawValue === "" || Number.isNaN(amount) || amount <= 0) {
    msgEl.classList.add("error");
    msgEl.textContent = "Please enter a valid amount greater than 0.";
    rateMetaEl.textContent = "";
    return;
  }

  const fromCurr = fromSelect.value;
  const toCurr = toSelect.value;
  const lowerFrom = fromCurr.toLowerCase();
  const lowerTo = toCurr.toLowerCase();

  msgEl.classList.remove("error");

  if (fromCurr === toCurr) {
    msgEl.textContent = `${formatValue(amount)} ${fromCurr} = ${formatValue(amount)} ${toCurr}`;
    rateMetaEl.textContent = `1 ${fromCurr} = 1.00 ${toCurr}`;
    return;
  }

  const isCached = rateCache.has(lowerFrom);
  if (!isCached) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Fetching Rate...";
    msgEl.textContent = "Fetching latest exchange rate...";
    rateMetaEl.textContent = "";
  }

  try {
    const data = await fetchRates(fromCurr);
    const rate = data[lowerFrom]?.[lowerTo];

    if (typeof rate !== "number") {
      msgEl.classList.add("error");
      msgEl.textContent = `Exchange rate unavailable for ${fromCurr} to ${toCurr}.`;
      rateMetaEl.textContent = "Try selecting another currency pair.";
      return;
    }

    const converted = amount * rate;
    msgEl.textContent = `${formatValue(amount)} ${fromCurr} = ${formatValue(converted)} ${toCurr}`;
    const dateLabel = data.date ? ` • Updated ${data.date}` : "";
    rateMetaEl.textContent = `1 ${fromCurr} = ${formatValue(rate)} ${toCurr}${dateLabel}`;
  } catch {
    msgEl.classList.add("error");
    msgEl.textContent = "Could not fetch exchange rates right now.";
    rateMetaEl.textContent = "Check your internet connection and try again.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Get Exchange Rate";
  }
}

populateCurrencyDropdowns();
updateFlag(fromSelect, fromFlag);
updateFlag(toSelect, toFlag);

fromSelect.addEventListener("change", () => {
  updateFlag(fromSelect, fromFlag);
  updateExchangeRate();
});

toSelect.addEventListener("change", () => {
  updateFlag(toSelect, toFlag);
  updateExchangeRate();
});

swapBtn.addEventListener("click", () => {
  const previousFrom = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = previousFrom;

  swapBtn.classList.toggle("rotated");
  updateFlag(fromSelect, fromFlag);
  updateFlag(toSelect, toFlag);
  updateExchangeRate();
});

form.addEventListener("submit", (evt) => {
  evt.preventDefault();
  updateExchangeRate();
});

window.addEventListener("DOMContentLoaded", updateExchangeRate);
