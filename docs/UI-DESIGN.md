# HabitBloom — Botanical Studio UI Edition

## Visual identity
The refreshed design combines the warmth of a botanical field journal with a modern productivity dashboard. The interface uses cream backgrounds, deep forest green, sage green and muted gold, peach and blue accents, with editorial serif headings and highly readable system sans-serif text.

## Implementation
- **Landing and auth:** an original landscaped garden drawn in CSS, with flowering botanical specimens and a distinctive arched hero illustration.
- **Navigation:** forest-green sidebar, grouped navigation, active-state highlighting, mobile drawer and accessible controls.
- **Dashboard:** personalized heading, live metric tiles, custom progress ring, a shared garden sanctuary and challenge/level cards.
- **Garden:** layered skies, sunlight, hills, trees, fences and wildflowers with six real plant growth stages and distinct CSS flower species. Theme selections recolor the landscape. The decorative landscape is illustrative; foreground plants are generated exclusively from the authenticated user's database records.
- **Productivity:** coordinated focus timer, calendar, analytics charts/heatmap, journal and settings.
- **Achievements:** original medallion designs, visually distinct locked/unlocked states, real progress bars.
- **Responsive and accessible:** mobile layout, persisted dark mode, visible keyboard focus and reduced-motion support.

## Design tokens
| Token | Color |
| --- | --- |
| Deep forest | #183F32 |
| Sage | #A8BD8F |
| Gold | #E7BB68 |
| Rose | #E9B5A1 |
| Cream | HSL(43,31%,96%) |

No external images, font downloads or paid UI service are required. Botanical illustrations and garden scenery are CSS-rendered and ship with the source. The redesign does not replace the application's database, security controls or business logic.

## Verification
The redesigned application passed the Prisma schema validation, TypeScript, lint, six PostgreSQL integration test groups and a production build. The HTTP smoke test passed all twelve protected pages and database mutations. The Chromium test successfully registered a user via the UI, created and completed a habit, watered a plant, used mobile navigation, visited analytics/achievements/focus pages, and persisted dark mode. Desktop/mobile screenshots were inspected. The final visual refinements adjust mobile navigation visibility, chart/heatmap presentation and contrast; the project remains a local-development source package, not a deployed service.
