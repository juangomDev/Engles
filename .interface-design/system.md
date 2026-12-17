# Interface Design System · Estudio de Inglés (MD3 Azure Edition)

## Direction & Feel
Native-feeling Android Material Design 3 study app: deep atmospheric electric-azure → midnight-navy gradient in dark mode (`#1888F7 → #041840 → #020713`) and crisp ice-white / royal-blue (`#F4F7FC` / `#0B6EF3`) in light mode. Clean sans-serif typography across every view and consistent inline SVG iconography with zero editorial serif or emoji clutter.

## Token World
### Dark Mode (Atmospheric Midnight Azure)
- `--paper-canvas`: `#020713` + radial top azure glow (`#1888F7` → `#0953B8` → `#041840` → `#020713`)
- `--linen-card`: `rgba(11, 20, 42, 0.72)` (translucent elevated surface with subtle hairline)
- `--surface-hero`: `rgba(9, 18, 40, 0.64)` with luminous border `rgba(125, 195, 255, 0.28)`
- `--linen-subtle`: `rgba(15, 27, 56, 0.78)`
- `--margin-well`: `#0A1326`
- `--ink-primary`: `#F8FAFC` · `--ink-secondary`: `#CBD5E1` · `--ink-tertiary`: `#94A3B8` · `--ink-muted`: `#64748B`
- `--accent-primary`: `#38BDF8` / `#1888F7` (solid action fill) · `--accent-soft`: `rgba(56, 189, 248, 0.16)`
- `--sage-mastered`: `#34D399` · `--ochre-linking`: `#FBBF24` · `--crimson-record`: `#F87171`

### Light Mode (Ice White & Royal Blue)
- `--paper-canvas`: `#F4F7FC`
- `--linen-card`: `#FFFFFF`
- `--surface-hero`: `linear-gradient(145deg, #1687F5 0%, #0952BD 100%)`
- `--linen-subtle`: `#EAF1FB`
- `--margin-well`: `#E2EAF6`
- `--ink-primary`: `#0F172A` · `--ink-secondary`: `#334155` · `--ink-tertiary`: `#64748B` · `--ink-muted`: `#94A3B8`
- `--accent-primary`: `#0B6EF3` · `--accent-soft`: `rgba(11, 110, 243, 0.11)`
- `--sage-mastered`: `#12805C` · `--ochre-linking`: `#B45309` · `--crimson-record`: `#DC2626`

## Typography (100% Local Sans-Serif + Monospace Phonetics)
- UI, Headings & English Study Lines: `'Segoe UI Variable Text', 'Roboto', system-ui, -apple-system, sans-serif`
- Phonetics / IPA (`--font-phonetic`): `'Cascadia Mono', 'Consolas', monospace`
- Counters, streaks, timers & scores: `font-variant-numeric: tabular-nums`

## Signature Mobile Components
- **Compact Home (`Hoy`)**: Native top bar with streak pill, translucent hero card with circular SVG progress ring + 4 block chips + white high-contrast CTA, 4-tile quick action strip (`Rápido`, `SRS`, `Ruta`, `Temas`), and compact native rows (`Modo tiempos muertos`, `Avance Mes 1`).
- **Floating Pill NavigationBar (`Hoy · Rápido · SRS · Ruta · Ajustes`)**: Rounded pill bar (`<= 860px`) with 48dp minimum touch targets, SVG vector icons, active tonal capsule, and safe-area padding.
