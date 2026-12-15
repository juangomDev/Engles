# Interface Design System · Estudio de Inglés (Tu Hora Diaria)

## Direction & Feel
Sunlit editorial study desk and voice-rehearsal notebook designed for calm, focused 60-minute daily solo speaking practice without eye strain.

## Token World (Warm Paper & Ink)
- `--paper-canvas`: `#F7F4EE` (primary page canvas)
- `--linen-card`: `#FFFDF9` (elevated study card)
- `--linen-subtle`: `#F2EDE3` (secondary quiet surface)
- `--margin-well`: `#EBE5D9` (inset inputs, textareas, code-like wells)
- `--ink-primary`: `#1F2421` (primary reading ink)
- `--ink-secondary`: `#4B524C` (supporting translations & body)
- `--ink-tertiary`: `#6F766F` (metadata, timings, hints)
- `--ink-muted`: `#969C95` (planned/disabled weeks)
- `--terracotta-cue`: `#B84A24` (single primary accent: Play, Continue Today, active shadowing highlight)
- `--terracotta-soft`: `#F9EAE3` (soft tint for active speaking turn / focus surface)
- `--sage-mastered`: `#2B674A` (completed days, passed exams, "Bien"/"Fácil")
- `--sage-soft`: `#E6F2EC` (completed pill surface)
- `--ochre-linking`: `#8D5810` (linking sounds cue & pronunciation focus)
- `--ochre-soft`: `#FBF1DC` (linking sound pill surface)
- `--crimson-record`: `#B43427` (recording active, "Otra vez", failed threshold)
- `--crimson-soft`: `#FBE8E6` (error/recording alert surface)

## Typography
- Editorial English & Headings (`--font-editorial`): `'Georgia', 'Cambria', 'Times New Roman', serif`
- Spanish UI Controls & Labels (`--font-ui`): `'Segoe UI Variable Text', 'Segoe UI', system-ui, sans-serif`
- Phonetic & Linking Cues (`--font-phonetic`): `'Cascadia Mono', 'Consolas', monospace`
- Scale (~1.25 ratio): `12px` caption · `14px` control · `15px` body · `18px` h3 · `22px` h2 · `28px` h1
- Dynamic counters/timers/scores: `font-variant-numeric: tabular-nums`

## Spacing, Depth & Radii
- Base unit: `4px` (`4, 8, 12, 16, 20, 24, 32, 48px`)
- Depth: layered subtle shadows (`0 0 0 1px rgba(31,36,33,0.07), 0 1px 2px -1px rgba(31,36,33,0.06), 0 4px 12px -4px rgba(31,36,33,0.05)`), no harsh solid borders
- Concentric radii: `8px` controls/pills · `12px` inner cards · `16px` major cards
- Hit areas: minimum `40–44px` height for all primary/audio/rehearsal buttons

## Signature Components
- **Hourglass 4-Block Rail (`10m SRS · 15m Input · 20m Shadowing · 15m Output`)**: proportional session navigation bar with non-punitive study timer.
- **Rehearsal Script Card**: actor role badge (`A`/`B`), serif English line, Active-Recall Linen Curtain (click-to-reveal hidden English), ochre `Linking` whisper pill, and inline Shadowing Loop ribbon.
- **Android MD3 Bottom NavigationBar (`Hoy · Rápido · SRS · Ruta · Ajustes`)**: fixed mobile thumb navigation (`<= 860px`) with 48dp minimum touch targets, pill active container (`--terracotta-soft`), `safe-area-inset-bottom`, and optional warm espresso dark mode (`#171614` / `#22201D` / `#E0724C`) for evening commutes.
