# SAANJH Matrimony — Self-Hosted Webfonts (`public/fonts/`)

SAANJH Matrimony uses three brand typography roles configured in `src/app/globals.css` and `src/app/layout.tsx`:

| Role | Primary Font | Tailwind Utility | CSS Variable | Fallback Stack |
| --- | --- | --- | --- | --- |
| Brand wordmark, taglines & display accents | **Congenial** | `font-display` | `--font-display` | `Nunito` (self-hosted via `next/font/google`), `Trebuchet MS`, `sans-serif` |
| Page & section headings (`h1`–`h4`) | **Verdana Pro** | `font-heading` | `--font-heading` | `Verdana`, `Open Sans` (self-hosted via `next/font/google`), `Geneva`, `sans-serif` |
| Body copy, navigation, forms & UI | **Aptos Body** | `font-sans` | `--font-sans` | `Aptos`, `Inter` (self-hosted via `next/font/google`), `Segoe UI`, `system-ui`, `sans-serif` |

## How Font Resolution Works Today

1. Devices that already have **Congenial**, **Verdana Pro**, or **Aptos** / **Aptos Body** installed render them natively immediately.
2. Visitors on devices without those fonts installed automatically receive the close self-hosted fallbacks loaded via `next/font/google` (`Nunito`, `Verdana` / `Open Sans`, `Inter`) with zero external browser requests and zero 404 errors.

## Adding Licensed Self-Hosted `.woff2` Files

Because **Congenial**, **Verdana Pro**, and **Aptos Body** are commercial/Microsoft typefaces (not hosted on Google Fonts), you must hold valid webfont licenses before serving their font binaries publicly.

Once you have licensed `.woff2` files:

1. Place the font files in this directory (`public/fonts/`) using these filenames:
   - **Congenial:** `Congenial-Regular.woff2`, `Congenial-Italic.woff2`, `Congenial-SemiBold.woff2`, `Congenial-Bold.woff2`
   - **Verdana Pro:** `VerdanaPro-Regular.woff2`, `VerdanaPro-SemiBold.woff2`, `VerdanaPro-Bold.woff2`
   - **Aptos Body:** `AptosBody-Regular.woff2`, `AptosBody-Medium.woff2`, `AptosBody-SemiBold.woff2`, `AptosBody-Bold.woff2`
2. Uncomment the corresponding `@font-face` blocks in `src/styles/custom-fonts.css`.
3. Rebuild and verify in browser DevTools (`Network` → `Font` and `Computed` → `Rendered Fonts`).
