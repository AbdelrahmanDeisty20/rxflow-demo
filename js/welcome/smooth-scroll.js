// Feature: Smooth Animated Section Scrolling & Click Handling
(function () {
    "use strict";

    var activeScrollRaf = null;
    var cancelHandlerAttached = false;

    function cancelActiveSmoothScroll() {
        if (activeScrollRaf !== null) {
            cancelAnimationFrame(activeScrollRaf);
            activeScrollRaf = null;
            document.documentElement.style.scrollBehavior = "";
        }
    }

    function attachUserCancelListeners() {
        if (cancelHandlerAttached) return;
        cancelHandlerAttached = true;

        window.addEventListener("wheel", cancelActiveSmoothScroll, { passive: true });
        window.addEventListener("touchstart", cancelActiveSmoothScroll, { passive: true });
        window.addEventListener("keydown", function (e) {
            if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) {
                cancelActiveSmoothScroll();
            }
        }, { passive: true });
    }

    function getStickyHeaderOffset() {
        var offset = 12;
        var nav = document.querySelector(".welcome-navbar");
        if (nav) offset += nav.offsetHeight || 62;

        var subbar = document.querySelector(".welcome-mobile-subbar");
        if (subbar && window.getComputedStyle(subbar).display !== "none") {
            offset += subbar.offsetHeight || 0;
        }
        return offset;
    }

    function pulseTargetSection(targetEl) {
        if (!targetEl || targetEl.id === "welcomeHeroTop") return;

        targetEl.querySelectorAll(".rx-reveal").forEach(function (el) {
            el.classList.add("is-visible");
        });
        targetEl.classList.remove("rx-section-landed");
        void targetEl.offsetWidth;
        targetEl.classList.add("rx-section-landed");
        setTimeout(function () {
            targetEl.classList.remove("rx-section-landed");
        }, 900);
    }

    function easeInOutQuart(t) {
        return t < 0.5
            ? 8 * t * t * t * t
            : 1 - Math.pow(-2 * t + 2, 4) / 2;
    }

    function rxSmoothScrollTo(hashOrSelector) {
        var selector = hashOrSelector || "#welcomeHeroTop";
        var isTop = selector === "#welcomeHeroTop" || selector === "#top" || selector === "#";
        var targetEl = isTop ? document.body : document.querySelector(selector);
        if (!targetEl) return;

        var startY = window.scrollY || window.pageYOffset || 0;
        var rawTop = isTop
            ? 0
            : Math.max(0, targetEl.getBoundingClientRect().top + startY - getStickyHeaderOffset());
        var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        var endY = Math.min(rawTop, maxScroll);
        var delta = endY - startY;

        var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduceMotion || Math.abs(delta) < 2) {
            window.scrollTo(0, endY);
            pulseTargetSection(targetEl);
            return;
        }

        cancelActiveSmoothScroll();
        attachUserCancelListeners();

        // Disable native CSS smooth temporarily so per-frame RAF steps never stutter
        document.documentElement.style.scrollBehavior = "auto";

        var duration = Math.min(920, Math.max(540, Math.abs(delta) * 0.65));
        var startTime = performance.now();

        function step(now) {
            var elapsed = now - startTime;
            var progress = Math.min(1, elapsed / duration);
            window.scrollTo(0, startY + delta * easeInOutQuart(progress));

            if (progress < 1) {
                activeScrollRaf = requestAnimationFrame(step);
            } else {
                activeScrollRaf = null;
                document.documentElement.style.scrollBehavior = "";
                pulseTargetSection(targetEl);
            }
        }

        activeScrollRaf = requestAnimationFrame(step);
    }

    window.rxGetStickyHeaderOffset = getStickyHeaderOffset;
    window.rxSmoothScrollTo = rxSmoothScrollTo;

    document.addEventListener("click", function (e) {
        var trigger = e.target.closest('a[href^="#"], [data-scroll-target]');
        if (!trigger) return;

        var targetHash = trigger.getAttribute("data-scroll-target") || trigger.getAttribute("href");
        if (!targetHash || !targetHash.startsWith("#")) return;
        if (targetHash.length > 1 && !document.querySelector(targetHash)) return;

        e.preventDefault();
        rxSmoothScrollTo(targetHash);
        try {
            if (targetHash !== "#welcomeHeroTop") {
                history.replaceState(null, "", targetHash);
            } else if (window.location.hash) {
                history.replaceState(null, "", window.location.pathname + window.location.search);
            }
        } catch (err) {}
    });
})();
