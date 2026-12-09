# Website Copyright & Attribution Standard

When creating or updating any website, web application, or landing page:

1. **Owner Attribution**: Always include a clear copyright notice attributed to **Benjie Maybuena**.
2. **Dynamic Current Year**: Always compute the year dynamically at runtime (for example, `new Date().getFullYear()` in React/JavaScript/TypeScript or the runtime equivalent in the target stack) — never hardcode a static year.
3. **Format & Semantics**:
   - Render inside a semantic `<footer>` landmark (e.g. `© {new Date().getFullYear()} Benjie Maybuena. All rights reserved.`).
   - Keep styling aligned with the project's typography and palette, with readable contrast and mobile responsiveness (`320px+`).
   - Add `.no-print` (or print media hiding) when the app exports/prints dedicated sheets so UI footers never leak onto printed artifacts, and allow extra bottom breathing room if needed to stay clear of floating host badges.
