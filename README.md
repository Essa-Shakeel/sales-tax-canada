# Canadian Sales Tax Calculator

GST, HST, PST and QST for every province, forward and reverse.

**Live demo: [essa-shakeel.github.io/sales-tax-canada/](https://essa-shakeel.github.io/sales-tax-canada/)**

[![Canadian Sales Tax Calculator screenshot](assets/preview.png)](https://essa-shakeel.github.io/sales-tax-canada/)

[![tests](https://github.com/Essa-Shakeel/sales-tax-canada/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/sales-tax-canada/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #65 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Canadian Tax & Accounts.

## Features

- GST, HST, PST, RST and QST rates for all 13 provinces and territories
- Adds tax to a list of prices, with a taxable flag on each line
- Backs tax out of a tax-inclusive total
- Each tax component rounded to the cent, with the total
- Donut chart of the pre-tax amount and each tax component

## How it works

Tax on a base is `base x rate` for each component, rounded to cents, and Quebec's QST applies to the same base as GST. Backing out uses `total / (1 + combined rate)` as the pre-tax price, and the tax is the total less that price.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/sales-tax-canada.git
cd sales-tax-canada
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions. Government rates and limits change. They are editable in the tool, so verify them for the current year.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
