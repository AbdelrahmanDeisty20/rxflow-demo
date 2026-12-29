// Shared Pre-Paint Theme/Lang Initializer & Theme Switcher for Auth/Admin Pages
(function () {
    "use strict";

    try {
        var lang = document.documentElement.lang;
        if (lang && document.currentScript && document.currentScript.dataset.syncLang === "1") {
            localStorage.setItem("lang", lang);
        }
        if (localStorage.getItem("theme") === "dark") {
            document.documentElement.classList.add("dark");
        }
    } catch (e) {}

    function syncThemeIcons(isDark) {
        document.querySelectorAll(".theme-toggle-icon").forEach(function (icon) {
            icon.className = isDark ? "theme-toggle-icon fas fa-sun" : "theme-toggle-icon fas fa-moon";
        });
    }

    window.toggleAuthTheme = function () {
        var isDark = document.documentElement.classList.toggle("dark");
        if (document.body) document.body.classList.toggle("dark", isDark);
        try {
            localStorage.setItem("theme", isDark ? "dark" : "light");
        } catch (e) {}
        syncThemeIcons(isDark);
    };

    // Compatibility aliases used by existing markup
    window.toggleLoginTheme = window.toggleAuthTheme;
    window.toggleAdminAuthTheme = window.toggleAuthTheme;

    window.addEventListener("DOMContentLoaded", function () {
        var isDark = document.documentElement.classList.contains("dark");
        if (isDark && document.body) document.body.classList.add("dark");
        syncThemeIcons(isDark);
    });
})();
