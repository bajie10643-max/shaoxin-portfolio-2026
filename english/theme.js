"use strict";

(() => {
  const key = "sx-visit.english-flow.theme";
  const paletteKey = "sx-visit.english-flow.palette";
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let selected;
  let palette;
  let button;

  function readSetting(name,choices) {
    try {
      const value = localStorage.getItem(name);
      if (choices.includes(value)) return value;
    } catch {
      // The switch still works when browser storage is unavailable.
    }
    return null;
  }

  function saveSetting(name,value) {
    try { localStorage.setItem(name,value); } catch {
      // Retain the explicit choice for the lifetime of this page.
    }
  }

  function restore() {
    selected=readSetting(key,["light","dark"]);
    palette=readSetting(paletteKey,["slate","paper","forest"])??"slate";
  }

  function applyTheme() {
    const dark = (selected ?? (media.matches ? "dark" : "light")) === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    root.dataset.palette=palette;
    const bars={slate:["#f5f7f9","#242831"],paper:["#f9f3e8","#302a25"],forest:["#f7faf6","#1c2b26"]};
    if (themeColor) themeColor.content = bars[palette][Number(dark)];
    const select=document.getElementById("background-palette");
    if(select)select.value=palette;
    if (!button) return;
    document.getElementById("theme-symbol").textContent = dark ? "☀" : "☾";
    document.getElementById("theme-action").textContent = dark ? "Day mode" : "Night mode";
    document.getElementById("theme-action-zh").textContent = dark ? "切到白天" : "切到夜间";
  }

  restore();
  applyTheme();
  if (media.addEventListener) media.addEventListener("change", applyTheme);
  else media.addListener(applyTheme);
  window.addEventListener("storage", event => {
    if (event.key !== key && event.key !== paletteKey && event.key !== null) return;
    restore();
    applyTheme();
  });

  document.addEventListener("DOMContentLoaded", () => {
    button = document.getElementById("theme-toggle");
    if (!button) return;
    applyTheme();
    button.hidden = false;
    button.addEventListener("click", () => {
      selected = root.dataset.theme === "dark" ? "light" : "dark";
      saveSetting(key,selected);
      applyTheme();
    });
    const select=document.getElementById("background-palette");
    select?.addEventListener("change",()=>{
      palette=select.value;
      saveSetting(paletteKey,palette);
      applyTheme();
    });
  }, { once: true });
})();
