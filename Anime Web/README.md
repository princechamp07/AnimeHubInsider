# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## PHP Scrapers

This project includes PHP-based scrapers to run on hosting providers that support PHP and cron (e.g., Hostinger). They mirror the Node.js scrapers and write JSON into `public/data/` for the React app to consume.

- Files: `scripts/php/scrape_posts.php`, `scripts/php/scrape_details.php`, `scripts/php/scrape_episodes.php`, `scripts/php/scrape_all.php`
- Outputs:
  - `public/data/watchanimeworld_posts.json`
  - `public/data/watchanimeworld_details.json`
  - `public/data/watchanimeworld_episodes_enriched.json`

### Run locally

Use the PHP CLI to run scrapers with optional limits:

```
php scripts/php/scrape_all.php --pages=100 --limit=1000 --limitSeries=500 --limitEpisodes=1000
```

Or individually:

```
php scripts/php/scrape_posts.php --pages=100
php scripts/php/scrape_details.php --limit=500
php scripts/php/scrape_episodes.php --limitSeries=500 --limitEpisodes=1000
```

### Hostinger cron setup

Add cron jobs in your hosting panel. Replace paths with your account’s absolute paths.

```
# All-in-one (recommended to schedule during off-peak hours)
/usr/bin/php -q /home/USER/public_html/scripts/php/scrape_all.php --pages=200 --limit=2000 --limitSeries=2000 --limitEpisodes=2000 >> /home/USER/logs/scrape_all.log 2>&1

# Or split into smaller jobs
/usr/bin/php -q /home/USER/public_html/scripts/php/scrape_posts.php --pages=200 >> /home/USER/logs/scrape_posts.log 2>&1
/usr/bin/php -q /home/USER/public_html/scripts/php/scrape_details.php --limit=1000 >> /home/USER/logs/scrape_details.log 2>&1
/usr/bin/php -q /home/USER/public_html/scripts/php/scrape_episodes.php --limitSeries=1000 --limitEpisodes=1000 >> /home/USER/logs/scrape_episodes.log 2>&1
```

Tips:
- Ensure PHP extensions `curl`, `dom`, and `libxml` are enabled.
- Large runs are long; start with smaller limits, then scale.
- Outputs are written to `public/data/` which Vite serves statically.
- Respect `robots.txt` and site policies; add delays if needed.
