# Always Design & Verify for Mobile Devices

When implementing, editing, or reviewing any UI/UX feature in this repository:

1. **Responsive Layout (320px+)**: Every view, toolbar, header, modal, and floating control must fit cleanly from `320px` mobile screens up to desktop without clipping, horizontal page overflow, or overlapping controls. Use `100dvh`, `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)`, and `flex-wrap` / `overflow-x-auto` where needed.
2. **Touch-First Interactions**: Never rely solely on desktop hover states, mouse events (`mousedown`), or HTML5 drag-and-drop (`draggable` / `onDrop`). Always provide touch equivalents (`onTouchStart`/`onPointerDown`, tap-to-assign/swap buttons, and opening the mobile bottom sheet when tapping empty slots or tools).
3. **Touch Target Sizing & Gestures**: Keep interactive buttons and resize/drag handles comfortably tappable on touchscreens (larger padding/hit areas on small screens, `touch-none` on canvas drag/pinch targets, `touch-manipulation` on buttons) and ensure nested scroll containers use `overscroll-contain` so scrolling doesn't leak.
4. **System-Wide Alignment & Export Parity**: Whenever adjusting any layout, slot, filter, effect, typography, or control, always verify alignment across all screen sizes (`320px` mobile, tablet, desktop) and ensure 1:1 visual parity with `canvasExport.js` / `imageProcessing.js` across all export formats (`PNG`, `JPG`, `PDF`, `Print`) and aspect ratios.
