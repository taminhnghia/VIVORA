# VIVORA Category Architecture (C01–C08)

Maps all 36 legacy industry codes (`IND01–IND36`) plus Education & Shopping into 8 simplified consumer-facing groups without renaming or deleting any identifier.

| Code | Group | Target View | Regulated | Mapped Codes |
|---|---|---|---|---|
| `C01` | Beauty | `explore` | Mixed (`IND08` locked) | `IND02–IND08` |
| `C02` | Health | `explore` | Yes (compliance-gated) | `IND09–IND16` |
| `C03` | Wellness | `explore` | No | `IND01, IND22–IND28` |
| `C04` | Fitness | `explore` | No | `IND17–IND21` |
| `C05` | Nutrition | `explore` | Mixed (`IND31` locked) | `IND29–IND31` |
| `C06` | Family Care | `explore` | No | `IND32–IND34` |
| `C07` | Education | `academy` | Mixed (`regulated` courses locked) | Extension 37 |
| `C08` | Shopping | `shop` | No | `IND35–IND36` |

Source of truth: `src/shared/categories.ts` and `GET /api/categories`.
