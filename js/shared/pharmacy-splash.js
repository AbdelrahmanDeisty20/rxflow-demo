// Feature: Once-Per-Session Animated Pharmacy Splash Overlay
(function () {
    "use strict";

    var overlay = document.getElementById("rxPharmacySplashOverlay");
    if (!overlay) return;

    try {
        var urlParams = new URLSearchParams(window.location.search);
        var forceReplay = urlParams.get("splash") === "1";
        if (forceReplay) {
            urlParams.delete("splash");
            var cleanUrl = window.location.pathname + (urlParams.toString() ? "?" + urlParams.toString() : "") + window.location.hash;
            if (window.history && window.history.replaceState) {
                window.history.replaceState(null, "", cleanUrl);
            }
        } else if (sessionStorage.getItem("rxPharmacySplashShown") === "1") {
            overlay.remove();
            return;
        }
        sessionStorage.setItem("rxPharmacySplashShown", "1");
    } catch (e) {}

    var isAr = document.documentElement.lang === "ar";
    var statusEl = document.getElementById("rxSplashStatus");
    var fillEl = document.getElementById("rxSplashProgressFill");
    var timerEl = document.getElementById("rxSplashTimer");

    var stages = isAr
        ? [
            "جاري تهيئة المنصة الصيدلانية الذكية...",
            "فحص المخزون والتشغيلات...",
            "تجهيز نقطة البيع والورديات...",
            "كل شيء جاهز! أهلاً بك في RxFlow"
        ]
        : [
            "Initializing Smart Pharmacy Cloud...",
            "Syncing inventory & batch expiry...",
            "Preparing POS terminal & active shifts...",
            "All systems ready! Welcome to RxFlow"
        ];

    var durationMs = 3000;
    var startedAt = performance.now();
    var dismissed = false;
    var rafId = null;

    window.dismissRxSplash = function () {
        if (dismissed) return;
        dismissed = true;
        if (rafId) cancelAnimationFrame(rafId);
        overlay.classList.add("is-dismissing");
        setTimeout(function () {
            overlay.remove();
        }, 460);
    };

    document.addEventListener("keydown", function onSplashEsc(e) {
        if (e.key === "Escape" && !dismissed) {
            window.dismissRxSplash();
            document.removeEventListener("keydown", onSplashEsc);
        }
    });

    function tick(now) {
        if (dismissed) return;
        var elapsed = Math.min(durationMs, now - startedAt);
        var pct = Math.min(100, (elapsed / durationMs) * 100);
        var rem = Math.max(0, (durationMs - elapsed) / 1000);

        if (fillEl) fillEl.style.width = pct.toFixed(1) + "%";
        if (timerEl) timerEl.textContent = rem.toFixed(1) + "s";

        var idx = Math.min(stages.length - 1, Math.floor((elapsed / durationMs) * stages.length));
        if (statusEl && statusEl.textContent !== stages[idx]) {
            statusEl.textContent = stages[idx];
        }

        if (elapsed >= durationMs) {
            window.dismissRxSplash();
        } else {
            rafId = requestAnimationFrame(tick);
        }
    }

    rafId = requestAnimationFrame(tick);
})();
