# cravecode

A twelve-flower catalogue that treats each flower as a source file: coquette-coded
editor panels, syntax-highlighted frontmatter, and a filter bar that writes the
query it is running.

```bash
npm run dev      # local dev server
npm run build    # static build into dist/
npm run preview  # serve the build
```

## How it fits together

| Path | What it holds |
| --- | --- |
| `src/content/flowers/*.md` | One file per flower — the only place content lives |
| `src/content.config.ts` | Zod schema for that frontmatter (colours, moods, bloom shape) |
| `src/components/Bloom.astro` | Draws each flower as SVG from its own frontmatter |
| `src/components/FlowerCard.astro` | Catalogue card: plate plus the file's frontmatter |
| `src/components/FilterBar.astro` | Chips, live `flowers.filter(...)` expression, URL sync |
| `src/pages/flowers/[slug].astro` | One page per flower |
| `src/styles/global.css` | Tokens, panel/lace/bow styling, syntax colours |

## Adding a flower

Drop a new `.md` file into `src/content/flowers/`. Copy the frontmatter block from
any existing file — the schema will reject anything missing or off-enum at build
time. The card, the detail page, the filter chips and the drawn plate all follow
from that one file; no images to source.

`bloom` controls the drawing: `petals` (4–24), `shape` (`round`, `pointed`,
`ruffled`, `bell`), `layers` (1–3), and four colours. The jitter is seeded from
the filename, so a given flower draws identically on every build.

## Notes

- No stock photography, so nothing to license and no broken image links.
- Filters degrade to "everything visible" without JavaScript.
- Motion is one hero reveal plus the caret; both stop under
  `prefers-reduced-motion`.
