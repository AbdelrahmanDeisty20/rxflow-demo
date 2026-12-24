// ==========================================================================
// RxFlow PHARMACY - Collapsible Mini-Rail Sidebar & Responsive Mobile Drawer
// ==========================================================================
(function () {
    "use strict";

    const STORAGE_KEY = "rxSidebarCollapsed";

    function isAr() {
        return (document.documentElement.lang || "ar") === "ar";
    }

    function syncCollapseUiState() {
        const btn = document.getElementById("rxSidebarCollapseBtn");
        const nav = document.getElementById("rxSidebarNav");
        const ar = isAr();
        const isMobile = window.innerWidth <= 768;
        const expanded = isMobile
            ? Boolean(nav && nav.classList.contains("rx-mobile-expanded"))
            : !document.documentElement.classList.contains("rx-sidebar-collapsed");

        if (btn) {
            btn.setAttribute("aria-expanded", expanded ? "true" : "false");
            btn.title = expanded
                ? (ar ? "تصغير القائمة الجانبية" : "Collapse Sidebar")
                : (ar ? "توسيع القائمة الجانبية" : "Expand Sidebar");
        }
    }

    function syncMobileExtras() {
        const headerBranch = document.getElementById("headerBranchSelect");
        const mobileBranch = document.getElementById("rxSidebarMobileBranchSelect");
        if (headerBranch && mobileBranch) {
            if (mobileBranch.innerHTML !== headerBranch.innerHTML) {
                mobileBranch.innerHTML = headerBranch.innerHTML;
            }
            mobileBranch.value = headerBranch.value;
        }

        const roleGrid = document.getElementById("rxSidebarMobileRoleGrid");
        if (roleGrid && typeof window.buildRxRoleGridHtml === "function") {
            roleGrid.innerHTML = window.buildRxRoleGridHtml("drawer");
        }

        const themeBtn = document.getElementById("rxSidebarMobileThemeBtn");
        if (themeBtn) {
            const dark = document.documentElement.classList.contains("dark");
            const icon = themeBtn.querySelector("i");
            const fullLbl = themeBtn.querySelector(".rx-sidebar-lbl-full");
            const miniLbl = themeBtn.querySelector(".rx-sidebar-lbl-mini");
            if (icon) icon.className = `fas ${dark ? "fa-sun" : "fa-moon"} theme-toggle-icon`;
            if (fullLbl) {
                fullLbl.textContent = isAr()
                    ? (dark ? "الوضع المضيء" : "الوضع الداكن")
                    : (dark ? "Light Mode" : "Dark Mode");
            }
            if (miniLbl) {
                miniLbl.textContent = isAr()
                    ? (dark ? "مضيء" : "داكن")
                    : (dark ? "Light" : "Dark");
            }
        }
    }

    window.toggleRxSidebarCollapse = function () {
        const nav = document.getElementById("rxSidebarNav");
        if (window.innerWidth <= 768) {
            if (nav) {
                nav.classList.toggle("rx-mobile-expanded");
                syncMobileExtras();
            }
            syncCollapseUiState();
            return;
        }

        const willCollapse = !document.documentElement.classList.contains("rx-sidebar-collapsed");
        document.documentElement.classList.toggle("rx-sidebar-collapsed", willCollapse);
        try {
            localStorage.setItem(STORAGE_KEY, willCollapse ? "1" : "0");
        } catch (e) {}
        syncCollapseUiState();
    };

    window.openRxSidebarDrawer = function () {
        const nav = document.getElementById("rxSidebarNav");
        const backdrop = document.getElementById("rxSidebarMobileBackdrop");
        if (!nav) return false;

        nav.classList.remove("rx-mobile-expanded");
        syncMobileExtras();
        nav.classList.add("rx-mobile-open");
        if (backdrop) backdrop.classList.add("active");
        document.body.style.overflow = "hidden";
        syncCollapseUiState();
        return true;
    };

    window.closeRxSidebarDrawer = function () {
        const nav = document.getElementById("rxSidebarNav");
        const backdrop = document.getElementById("rxSidebarMobileBackdrop");
        if (nav) {
            nav.classList.remove("rx-mobile-open");
            nav.classList.remove("rx-mobile-expanded");
        }
        if (backdrop) backdrop.classList.remove("active");
        document.body.style.overflow = "";
        syncCollapseUiState();
    };

    window.syncRxSidebarMobileExtras = syncMobileExtras;

    window.addEventListener("resize", function () {
        if (window.innerWidth > 768) {
            const nav = document.getElementById("rxSidebarNav");
            if (nav && nav.classList.contains("rx-mobile-open")) {
                window.closeRxSidebarDrawer();
            }
        }
        syncCollapseUiState();
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && window.innerWidth <= 768) {
            window.closeRxSidebarDrawer();
        }
    });

    document.addEventListener("DOMContentLoaded", function () {
        syncCollapseUiState();
        syncMobileExtras();
    });
})();
