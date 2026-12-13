## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Tables in posts

`src/markdown/tables.mjs` wraps every Markdown table and marks text-heavy ones `table-dense` (on average 90+ characters per row, or one row of 160+). Dense tables grow wider than the reading column on desktop and become one card per row on phones; the CSS is under "Tables" in `src/styles/global.css`.

- A table is for comparing values across rows. When the last column is a paragraph and the others only name it (title, source, date), write a list instead: `- **Title** · Source\` with the paragraph on the next line, indented two spaces.
- Keep the first column short: on phones it becomes the card's heading.
- Header text becomes each value's label on phones, so name columns plainly.
- After editing `tables.mjs`, delete `.astro/data-store.json` before `astro dev`: rendered posts are cached and a plugin change alone does not refresh them.
