// The script Layout.astro inlines in <head> to apply the device's theme choice
// before the first paint, so a light page never flashes dark on its way in.
// Dark unless Light was picked; blocked storage just means dark. ThemeSwitch
// keeps both in step after.
//
// It lives here, as a string, so astro.config.mjs can hash exactly what the
// page sends and list it in the Content-Security-Policy. Web only: the phone
// applies its theme natively.

import { THEME_KEY, THEME_SURFACE } from "./themeChoice";

export const THEME_SCRIPT = `(() => {
  const surfaces = ${JSON.stringify(THEME_SURFACE)};
  let theme = "dark";
  try {
    if (localStorage.getItem(${JSON.stringify(THEME_KEY)}) === "light") theme = "light";
  } catch {}
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", surfaces[theme]);
})();`;
