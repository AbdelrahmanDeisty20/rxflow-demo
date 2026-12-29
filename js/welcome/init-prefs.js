// Pre-paint preferences (language, dark theme, and once-per-session splash flag)
(function () {
    "use strict";

    try {
        var lang = document.documentElement.lang || "ar";
        localStorage.setItem("lang", lang);

        if (localStorage.getItem("theme") === "dark") {
            document.documentElement.classList.add("dark");
        }

        if (
            !/[?&]splash=1(?:&|$)/.test(window.location.search) &&
            sessionStorage.getItem("rxPharmacySplashShown") === "1"
        ) {
            document.documentElement.classList.add("rx-splash-done");
        }
    } catch (e) {}
})();
