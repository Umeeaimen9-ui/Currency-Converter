# Currency Converter (Vanilla JavaScript)

A responsive, real-time currency converter built with **HTML**, **CSS**, and **Vanilla JavaScript**. It dynamically populates 150+ world currencies, displays country flags, supports instant currency swapping, and fetches live exchange rates without requiring an API key.

## Features

- **Real-Time Exchange Rates:** Fetches up-to-date rates via the open-source [fawazahmed0/exchange-api](https://github.com/fawazahmed0/exchange-api) CDN with an automatic fallback mirror.
- **Dynamic Flag Updates:** Displays crisp SVG country flags via [flag-icons](https://github.com/lipis/flag-icons) (with a [FlagCDN](https://flagcdn.com/) fallback) whenever currencies are changed or swapped.
- **One-Click Currency Swap:** Instantly swap `From` and `To` currencies with automatic recalculation.
- **In-Memory Rate Caching:** Caches fetched base rates during the session for fast repeat conversions.
- **Input Validation & Error Handling:** Handles invalid amounts, unavailable currency pairs, and network errors cleanly.
- **Responsive UI:** Works across desktop and mobile screen sizes.

## Tech Stack

- **HTML5** — Semantic, accessible form layout
- **CSS3** — Flexbox layout, custom properties, focus states, and mobile responsiveness
- **JavaScript (ES6+)** — `fetch` API, `async/await`, DOM manipulation, `Intl.NumberFormat`

## Project Structure

```text
currency-converter-js/
├── index.html   # App markup and form structure
├── style.css    # Responsive styling and component polish
├── codes.js     # Currency-to-country code mapping
├── app.js       # Exchange rate fetching, flag updates, and conversion logic
└── README.md    # Project documentation
```

## Getting Started

1. Clone or download this repository.
2. Open `index.html` directly in your browser (or serve the folder with any static server, such as VS Code **Live Server**).

```bash
# Example using Python
python -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

## Future Improvements

- Add historical exchange rate chart
- Save recent or favorite currency pairs in `localStorage`
- Add dark mode toggle
