# EC-HEATING-UI-002 – 3D and schematic layout proposal
Issue #253. Base: EC-HEATING-UI-001-R1 head 267508cd3a3893d1e5159b7a982b9c8134fce2d4,
run 52261762334 A1 (98/98 Node, 10/10 browser scenarios, 77/77 assertions).
Reference common.js at c15295f661acd5fc0870664196f161a72fdedef7, SHA-256 verified.

The six original screenshots were visually inspected from the original artifact
18036186310, SHA-256 7cdff9336e0c8426338903361a9e8b8fbf2573e99a55421386d6124612d7dadd.
They verified themes and the first UI but showed excess empty space and the 320px
long label split a numerical value. The illustrated boiler also held a conflicting
static temperature. This isolated revision:
- Top row tank / heat source / circuit; bottom row PV / heater / hot water.
  Each nonempty row uses only visible groups. Review update: narrow card containers
  (not just narrow viewports) show the same tiles without the pipe overlay or legend.
  From 360 through 620px card width: two columns, long labels above values; below
  360px: one column. Desktop pipes remain non-interactive and responsive.
- Generic original 3D-style symbols for gas boiler, fuel tanks, radiator,
  hot-water tank, heater and PV. The heat pump now directly uses the pinned original
  `WD.D3.heatpump` and `WD.D3.css` from `src/flow-3d.js` (#246), not a copy.
  Only a valid explicitly configured `on` status enables fan/lamp animation;
  missing, off, unavailable and ambiguous text stay static even with positive power.
  The existing reduced-motion preference is respected and SVG IDs are unique. Oil boiler reuses the concept asset
  (original MIT Energy Cockpit basis, Musicmaker3112) without a baked-in reading.
  The actual WD glass donut continues to show configured measured/derived level.
- Static fuel, heat/return and electrical paths only when explicitly configured
  in the original model and both endpoints exist. No arrows claiming measured
  direction, active pipe animations, inferred PV share or new action types. Native HA detail events on configured tiles only.
- Numeric values stay together even with very long labels. One shared period
  selector and same-unit fixture histories retained. All figures synthetic.

The old candidate and tests are unchanged. This test-only copy carries forward
the prior 77 assertions (new schematic group order expected), plus 40 new
assertions: symbols, path ports and geometry (sampled actual SVG path points),
pipe types, optional groups, mobile and a narrow card within a desktop dashboard.
Original UI-002: one pinned Chromium job, 98 untouched model tests, 14 scenarios,
117 DOM/geometry checks, eight screenshots. Review revision under draft PR #259:
15 scenarios, 138 checks, ten screenshots. The original mobile pipe checks are
replaced with the requested compact-layout assertions; desktop geometry, reading,
period and native-detail coverage retained. New checks verify the actual original
heat-pump SVG, fan motion and reduced motion, explicit status variants, unique SVG
IDs, responsive two/one columns and isolated tiles. No live HA, product integration,
editor or merge; review release baseline and visual output after CI.
