// ==========================================================================
// RxFlow PHARMACY - Static GitHub Pages Demo Runtime (/rxflow-demo)
// Handles subpath prefixing, AR/EN toggling, mock login/logout & AJAX cleanly.
// ==========================================================================
(function () {
    "use strict";

    var BASE = "/rxflow-demo";

    function stripBase(pathname) {
        var clean = String(pathname || "/");
        if (clean === BASE) return "/";
        if (clean.indexOf(BASE + "/") === 0) return clean.slice(BASE.length) || "/";
        return clean;
    }

    function isEnPath() {
        var rel = stripBase(window.location.pathname);
        return rel === "/en" || rel.indexOf("/en/") === 0;
    }

    function toLocalizedUrl(rawHref) {
        if (!rawHref) return rawHref;
        var clean = String(rawHref).replace(/^https?:\/\/(localhost(:\d+)?|127\.0\.0\.1(:\d+)?|abdelrahmandeisty20\.github\.io)/i, "");
        if (/^(#|mailto:|tel:|javascript:|https?:|data:|blob:)/i.test(clean)) return rawHref;

        clean = stripBase(clean);

        var mLang = clean.match(/\/getLang\/(ar|en)\b/i);
        if (mLang) {
            var targetLang = mLang[1].toLowerCase();
            var curBaseRoute = stripBase(window.location.pathname).replace(/^\/en(?=\/|$)/, "") || "/";
            if (curBaseRoute !== "/") curBaseRoute = curBaseRoute.replace(/\/+$/, "");
            var targetRel = targetLang === "en" ? (curBaseRoute === "/" ? "/en/" : "/en" + curBaseRoute) : curBaseRoute;
            return BASE + targetRel;
        }

        if (clean.indexOf("?lang=en") !== -1) {
            var strippedEn = stripBase(clean.split("?")[0]).replace(/^\/en(?=\/|$)/, "") || "/";
            return BASE + (strippedEn === "/" ? "/en/" : "/en" + strippedEn);
        }
        if (clean.indexOf("?lang=ar") !== -1) {
            return BASE + (stripBase(clean.split("?")[0]).replace(/^\/en(?=\/|$)/, "") || "/");
        }

        if (/^\/en\/delivery\b/i.test(clean)) return BASE + "/en/pos";
        if (/^\/delivery\b/i.test(clean)) return BASE + (isEnPath() ? "/en/pos" : "/pos");

        if (clean.charAt(0) === "/") {
            if (/^\/(css|js|images|uploads|admin-assets|build|storage|web|favicon)/i.test(clean)) {
                return BASE + clean;
            }
            if (/^\/en(\/|$)/i.test(clean)) {
                return BASE + (clean === "/en" ? "/en/" : clean);
            }
            if (isEnPath()) {
                return BASE + (clean === "/" ? "/en/" : "/en" + clean);
            }
            return BASE + clean;
        }
        return clean;
    }

    window.__rxDemoUrl = toLocalizedUrl;

    if (/[?&]lang=(ar|en)\b/i.test(window.location.search)) {
        var nextLang = /[?&]lang=en\b/i.test(window.location.search) ? "en" : "ar";
        var curPath = stripBase(window.location.pathname).replace(/^\/en(?=\/|$)/, "") || "/";
        var nextUrl = BASE + (nextLang === "en" ? (curPath === "/" ? "/en/" : "/en" + curPath) : curPath);
        if (nextUrl !== window.location.pathname) {
            window.location.replace(nextUrl);
            return;
        }
    }

    try {
        localStorage.setItem("lang", isEnPath() ? "en" : "ar");
    } catch (e) {}

    // Rewrite dynamic <a> clicks (such as mobile drawer / topnav / buttons)
    document.addEventListener("click", function (e) {
        var anchor = e.target && e.target.closest ? e.target.closest("a[href]") : null;
        if (!anchor) return;
        if (anchor.hasAttribute("data-rx-lang-switch")) return;
        var href = anchor.getAttribute("href");
        var rewritten = toLocalizedUrl(href);
        if (rewritten && rewritten !== href && rewritten.charAt(0) === "/") {
            e.preventDefault();
            window.location.href = rewritten;
        }
    }, true);

    // Intercept <form action=".../logout"> submit cleanly
    document.addEventListener("submit", function (e) {
        var form = e.target;
        if (!form || !form.getAttribute) return;
        var action = stripBase(String(form.getAttribute("action") || "").replace(/^https?:\/\/[^/]+/i, ""));
        if (/\/logout\b/i.test(action)) {
            e.preventDefault();
            e.stopPropagation();
            window.location.href = toLocalizedUrl("/login");
        }
    }, true);

    // Intercept native fetch() cleanly for notifications, chatbot, and AJAX endpoints
    var originalFetch = window.fetch ? window.fetch.bind(window) : null;
    function jsonResponse(payload) {
        return Promise.resolve(new Response(JSON.stringify(payload), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        }));
    }

    if (originalFetch) {
        window.fetch = function (input, init) {
            var url = typeof input === "string" ? input : (input && input.url ? input.url : "");
            var rel = stripBase(String(url).replace(/^https?:\/\/[^/]+/i, ""));
            var isEn = isEnPath();

            if (/^\/notifications\/data/i.test(rel)) {
                return jsonResponse({
                    status: "success",
                    unread_count: 2,
                    notifications: [
                        {
                            id: 1,
                            type: "expiry",
                            title: isEn ? "Near Expiry Alert" : "تنبيه صلاحية قريبة",
                            message: isEn ? "Augmentin 1g expired batch quarantined automatically (B-AUG26)." : "تم عزل تشغيلة منتهية لـ أوجمنتين 1 جرام (B-AUG26) تلقائياً.",
                            is_read: false,
                            created_at: "10:30"
                        },
                        {
                            id: 2,
                            type: "stock",
                            title: isEn ? "Critical Stock Alert" : "مستوى حرج للمخزون",
                            message: isEn ? "Cataflam 50mg reached minimum stock threshold." : "كتافلام 50 مجم وصل للحد الأدنى الحرج للمخزون.",
                            is_read: false,
                            created_at: "09:45"
                        }
                    ]
                });
            }
            if (/^\/notifications(\/|$)/i.test(rel)) {
                return jsonResponse({ status: "success", success: true, unread_count: 0 });
            }
            if (/^\/chatbot\/send/i.test(rel)) {
                return jsonResponse({
                    status: "success",
                    reply: isEn
                        ? "RxBot Static Demo Ready: Try AI Rx Scanner, Strip/Box toggle, or Shortage Logger right inside POS!"
                        : "مساعد RxBot جاهز في وضع العرض: جرب قارئ الروشتة AI، البيع بالشريط/العلبة، وكشكول النواقص داخل نقطة البيع!"
                });
            }
            if (/^\/chatbot\/clear/i.test(rel)) {
                return jsonResponse({ status: "success" });
            }
            if (/^\/(dashboard\/data|pos\/init-data|pos\/search|pos\/checkout|shifts\/|purchases\/|reports\/|messages\/|users\/|branches\/|settings\/)/i.test(rel)) {
                return jsonResponse({ status: "success", demo: true, products: window.products || [], data: [] });
            }
            return originalFetch(input, init);
        };
    }

    // Intercept jQuery.ajax for login/demo CRUD actions
    function wrapJQuery($) {
        if (!$ || !$.ajax || $.__rxDemoWrapped) return;
        $.__rxDemoWrapped = true;
        var origAjax = $.ajax.bind($);

        $.ajax = function (urlOrOpts, maybeOpts) {
            var opts = typeof urlOrOpts === "string"
                ? Object.assign({ url: urlOrOpts }, maybeOpts || {})
                : Object.assign({}, urlOrOpts || {});
            var rawUrl = String(opts.url || "");
            var relUrl = stripBase(rawUrl.replace(/^https?:\/\/[^/]+/i, ""));
            var isEn = isEnPath();

            if (/^\/(admin\/)?login-submit\b/i.test(relUrl)) {
                var chosenUser = "admin";
                try {
                    if (opts.data instanceof FormData) {
                        chosenUser = String(opts.data.get("username") || "admin").trim() || "admin";
                    }
                    sessionStorage.removeItem("rxPharmacySplashShown");
                    if (!localStorage.getItem("currentUser")) {
                        localStorage.setItem("currentUser", JSON.stringify({
                            id: 1,
                            name: isEn ? "Dr. Ahmed Kamal" : "دكتور أحمد كمال",
                            username: chosenUser,
                            role: "admin"
                        }));
                    }
                } catch (e) {}

                var dest = /^\/admin\//i.test(relUrl)
                    ? toLocalizedUrl("/admin")
                    : toLocalizedUrl("/dashboard");

                setTimeout(function () {
                    if (typeof opts.success === "function") {
                        opts.success({ status: "success", url: dest });
                    } else {
                        window.location.href = dest;
                    }
                }, 180);
                return { abort: function () {} };
            }

            if (/^\/(inventory|patients|prescription|profile|messages|users|branches|settings)(\/|$)/i.test(relUrl)) {
                setTimeout(function () {
                    if (window.showToast) {
                        window.showToast(isEn ? "Updated cleanly in Static Preview mode" : "تم الحفظ في وضع المعاينة التفاعلي (Static Demo)");
                    }
                    if (typeof opts.success === "function") {
                        opts.success({
                            status: "success",
                            success: true,
                            message: isEn ? "Demo action completed" : "تمت العملية بنجاح (ديمو)",
                            url: window.location.pathname
                        });
                    }
                }, 140);
                return { abort: function () {} };
            }

            return origAjax(urlOrOpts, maybeOpts);
        };
    }

    var jqBacking = window.jQuery;
    try {
        Object.defineProperty(window, "jQuery", {
            configurable: true,
            enumerable: true,
            get: function () { return jqBacking; },
            set: function (val) {
                jqBacking = val;
                wrapJQuery(val);
            }
        });
    } catch (e) {}

    document.addEventListener("DOMContentLoaded", function () {
        if (window.jQuery) wrapJQuery(window.jQuery);
    }, true);
})();