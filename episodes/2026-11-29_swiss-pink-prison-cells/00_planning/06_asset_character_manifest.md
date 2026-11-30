# 06 — Cast, World Zones & Texture Manifest: Why Swiss Prisons Painted Cells Pink

## Cast (`engine/character_rig.py`, ~3.5 Head-Heights, `#1A1416` Ink Outline)
- **`warden`**: Navy uniform `#233C64`, `police_cap` (`#1B2E4E`), `cop` mustache, `['belt', 'buckle', 'badge']`, faces: `focused`, `smug`, `deadpan`, `happy`, `shock`, `blink`.
- **`inmate`**: Burnt-orange jumpsuit `#C85A28`, `none` headgear, `['belt']`, faces: `angry`, `smug`, `grit`, `deadpan`, `blink`.
- **`researcher`**: Lab coat `#DCE2EA`, `hair_swoosh` (`#4A2E1E`), `['tie']` (`#8E2836`), faces: `deadpan`, `focused`, `blink`.

## Connected 3D Zones (Zero Hard Cuts)
- **`ZoneA` (`X=0`, Cool Moody Luma ~84):** Pfaeffikon prison cell half-painted Cool Down Pink (`#F2B6C6`), barred window cutout + cool GoboSpot, paint bucket/roller, wall spec sheet.
- **`ZoneB` (`X=14`, Warm Indoor Luma ~114):** Sunlit observation corridor + fully pink holding cell behind sliding steel bars, Swiss map corkboard, stopwatch, clipboard + red stamp.
- **`ZoneC` (`X=28`, Bright Macro Luma ~157):** Basel psychology lab desk with gridded cutting mat, miniature gray vs pink timeout diorama boxes, LCD 2014 bar graph monitor.

## Bespoke PIL Textures (`episodes/2026-11-29_swiss-pink-prison-cells/textures/`)
- `brick_gray_to_pink_seam.png`, `can_cool_down_pink.png`, `note_1979_2006_spec.png`
- `swiss_map_pink_cells.png`, `clipboard_0_percent_stamp.png`, `sign_zurich_unit4.png`
- `cutting_mat_grid.png`, `lcd_2014_basel_chart.png`, `paper_genschow_2014.png`
- Pure-alpha RGBA face packs (`warden_*`, `inmate_*`, `researcher_*`) via `generate_face_pack()`.
