// Feature: Light/Dark Theme Switcher & Platform Branding Sync
(function () {
    "use strict";

    function syncWelcomeThemeIcon() {
        var isDark = document.documentElement.classList.contains("dark");
        document.querySelectorAll(".theme-toggle-icon").forEach(function (icon) {
            icon.className = isDark ? "theme-toggle-icon fas fa-sun" : "theme-toggle-icon fas fa-moon";
        });
    }

    window.toggleAppTheme = function () {
        var html = document.documentElement;
        var body = document.body;
        var isDark = !html.classList.contains("dark");
        html.classList.toggle("dark", isDark);
        body.classList.toggle("dark", isDark);
        try {
            localStorage.setItem("theme", isDark ? "dark" : "light");
        } catch (e) {}
        syncWelcomeThemeIcon();
    };

    window.addEventListener("DOMContentLoaded", function () {
        if (document.documentElement.classList.contains("dark")) {
            document.body.classList.add("dark");
        }
        syncWelcomeThemeIcon();
    });
})();
