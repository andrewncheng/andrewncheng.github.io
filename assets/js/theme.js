/* Apply the saved/system theme before styles paint, then wire the header control. */
(() => {
    "use strict";

    const root = document.documentElement;
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    const storageKey = "andrew-cheng-theme";
    let choice = null;
    try {
        const saved = localStorage.getItem(storageKey);
        if (saved === "light" || saved === "dark") choice = saved;
    } catch (_) { /* The toggle also works when browser storage is unavailable. */ }

    // Recolor only the small, authored header illustrations. Source paper figures
    // retain their original palettes and geometry.
    const nightColors = {
        "#faf9f6": "#171d1b", "#536c60": "#a9c5b2", "#8c9c94": "#9bac9f",
        "#c4cdc4": "#62766a", "#b8c3b9": "#61766a", "#9eada4": "#839a8b",
        "#d4ded2": "#485d4e", "#7e9686": "#9cbaa5", "#984c36": "#e1a384",
        "#dfe5dd": "#26382e", "#e8ede7": "#2b4134", "#f2f5ef": "#314a3a",
        "#b5c7b5": "#839e86", "#a7b6aa": "#859c8d", "#728375": "#728375",
        "#92aa97": "#9fbea7", "#78917f": "#adc9b5", "#7b9381": "#bdd5bf",
        "#77907d": "#b0c9b0", "#b8764f": "#e1a384", "#c68559": "#edb68d",
        "#b96d43": "#e8ad82", "#f4cfad": "#ffe4c9", "#8e9e85": "#afc3a4",
        "#7a9175": "#bfd2b5", "#b66d45": "#e1a384"
    };
    window.SiteTheme = {
        color: value => root.dataset.theme === "dark" ? (nightColors[value] || value) : value
    };

    function apply() {
        const dark = (choice || (preference.matches ? "dark" : "light")) === "dark";
        root.dataset.theme = dark ? "dark" : "light";
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.content = dark ? "#171d1b" : "#faf9f6";
        const button = document.querySelector("[data-theme-toggle]");
        if (button) {
            button.hidden = false;
            button.setAttribute("aria-pressed", String(dark));
            button.title = dark ? "Switch to day mode" : "Switch to night mode";
        }
        document.querySelectorAll("[data-night-src]").forEach(image => {
            image.src = dark ? image.dataset.nightSrc : image.dataset.daySrc;
        });
        window.dispatchEvent(new Event("site-theme-change"));
    }

    apply();
    document.addEventListener("DOMContentLoaded", () => {
        const button = document.querySelector("[data-theme-toggle]");
        if (button) button.addEventListener("click", () => {
            choice = root.dataset.theme === "dark" ? "light" : "dark";
            try { localStorage.setItem(storageKey, choice); } catch (_) { /* Session-only fallback. */ }
            apply();
        });
        apply();
    });
    preference.addEventListener("change", () => { if (!choice) apply(); });
    window.addEventListener("storage", event => {
        if (event.key !== storageKey && event.key !== null) return;
        choice = event.newValue === "light" || event.newValue === "dark" ? event.newValue : null;
        apply();
    });
})();
