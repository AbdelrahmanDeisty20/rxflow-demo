// ==========================================================================
// RxFlow PHARMACY - Lightweight Core UI Runtime (core.js)
// Used by database-connected Laravel Blade pages (no mock data / localStorage DB)
// ==========================================================================
(function () {
    "use strict";

    const isArabic = () => document.documentElement.lang === "ar";

    function getCsrfToken() {
        return document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
    }

    // 1. Theme Toggle
    window.toggleTheme = function () {
        const isDark = document.body.classList.toggle("dark");
        document.documentElement.classList.toggle("dark", isDark);
        try {
            localStorage.setItem("theme", isDark ? "dark" : "light");
        } catch (e) {}

        document.querySelectorAll(".theme-toggle-icon").forEach((icon) => {
            icon.className = isDark
                ? "theme-toggle-icon fas fa-sun"
                : "theme-toggle-icon fas fa-moon";
        });
    };

    // 2. Toast Notifications
    window.showToast = function (message) {
        const container = document.getElementById("toastContainer");
        if (!container) return;

        const toast = document.createElement("div");
        toast.className = "toast";
        toast.innerHTML = `<i class="fas fa-check-circle" style="color: var(--primary); margin-left: 8px;"></i> ${message}`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = "0";
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    };

    // 3. Currency Helper
    window.formatCurrency = function (val) {
        const num = Number(val ?? 0);
        return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + (isArabic() ? " ج.م" : " EGP");
    };

    // 4. Modals
    window.closeModal = function (id) {
        const modal = document.getElementById(id);
        if (modal) modal.classList.remove("active");
    };

    document.addEventListener("click", function (e) {
        if (e.target.classList && e.target.classList.contains("modal")) {
            e.target.classList.remove("active");
        }
    });

    // 5. Branch Selector UI Sync
    window.changeCurrentBranch = function (val) {
        const selectors = [
            "sidebarBranchSelect",
            "rxSidebarMobileBranchSelect",
            "mobileDrawerBranchSelect",
            "headerBranchSelect",
            "posBranchSelect",
        ];
        selectors.forEach((id) => {
            const el = document.getElementById(id);
            if (el && el.value !== val) el.value = val;
        });

        const selectEl = document.getElementById("headerBranchSelect") || document.getElementById("sidebarBranchSelect");
        const branchName = selectEl && selectEl.selectedOptions[0] ? selectEl.selectedOptions[0].text.trim() : val;
        window.showToast(
            isArabic()
                ? `✅ تم تغيير الفرع النشط إلى: ${branchName}`
                : `✅ Active branch changed to: ${branchName}`
        );
    };

    // 6. Global Search Hook
    window.handleGlobalSearch = function (val) {
        if (typeof window.filterInventoryTable === "function") {
            window.filterInventoryTable(val);
        } else if (typeof window.filterPatientsTable === "function") {
            const input = document.getElementById("patientSearchInput");
            if (input) {
                input.value = val;
                window.filterPatientsTable();
            }
        }
    };

    // 7. Top-Nav "More" Dropdown + Mobile Drawer (mirrors Blade links & branch state)
    window.toggleRxMoreMenu = function (e) {
        if (e) e.stopPropagation();
        const dd = document.getElementById("rxMoreMenuDropdown");
        if (dd) dd.classList.toggle("open");
    };

    document.addEventListener("click", function (e) {
        const dd = document.getElementById("rxMoreMenuDropdown");
        const btn = document.getElementById("rxMoreMenuBtn");
        if (dd && dd.classList.contains("open")) {
            if (!dd.contains(e.target) && (!btn || !btn.contains(e.target))) {
                dd.classList.remove("open");
            }
        }
    });

    function buildDrawerLinksHtml(isAr) {
        const topLinks = Array.from(document.querySelectorAll("#rxSidebarNav a.rx-sidebar-link, #rxTopnav .rx-topnav-links > li > a.rx-topnav-link, #rxTopnav #rxMoreMenuDropdown > a"));
        if (topLinks.length > 0) {
            return topLinks.map((a) => {
                const href = a.getAttribute("href") || "#";
                const iconClass = a.querySelector("i")?.className || "fas fa-circle";
                const label = a.getAttribute("data-short-label") || a.querySelector("span")?.textContent?.trim() || a.textContent.trim();
                const isActive = a.classList.contains("active") || a.closest("li")?.classList.contains("active");
                return `<a href="${href}" class="mobile-drawer-nav-link ${isActive ? "active" : ""}" onclick="if(!this.getAttribute('data-rx-locked-mod')) window.closeMobileDrawer()"><i class="${iconClass}"></i><span>${label}</span></a>`;
            }).join("");
        }
        const curPath = window.location.pathname;
        const items = [
            ["/dashboard", "fas fa-chart-line", isAr ? "الرئيسية" : "Dashboard"],
            ["/pos", "fas fa-cash-register", isAr ? "نقطة البيع" : "POS"],
            ["/prescription", "fas fa-file-medical", isAr ? "الروشتات" : "Prescriptions"],
            ["/inventory", "fas fa-boxes", isAr ? "المخزون" : "Inventory"],
            ["/patients", "fas fa-file-invoice-dollar", isAr ? "المرضى" : "Patients"],
            ["/purchases", "fas fa-truck", isAr ? "المشتريات" : "Purchases"],
            ["/reports", "fas fa-chart-pie", isAr ? "التقارير" : "Reports"],
            ["/shifts", "fas fa-clock", isAr ? "الورديات" : "Shifts"],
            ["/branches", "fas fa-store", isAr ? "الفروع" : "Branches"],
            ["/chatbot", "fas fa-robot", isAr ? "المساعد الذكي" : "AI Copilot"],
            ["/messages", "fas fa-paper-plane", isAr ? "الرسائل" : "Messages"],
            ["/notifications", "fas fa-bell", isAr ? "الإشعارات" : "Notifications"],
            ["/users", "fas fa-users-cog", isAr ? "المستخدمين" : "Users"],
            ["/profile", "fas fa-user-circle", isAr ? "الملف الشخصي" : "Profile"],
            ["/settings", "fas fa-cog", isAr ? "الإعدادات" : "Settings"],
            ["/admin", "fas fa-server", isAr ? "الإدارة العامة للمؤسسة" : "Owner Admin"],
            ["/", "fas fa-home", isAr ? "الواجهة الترحيبية" : "Landing Page"],
        ];
        return items.map(([href, icon, label]) =>
            `<a href="${href}" class="mobile-drawer-nav-link ${curPath.startsWith(href) ? "active" : ""}" onclick="window.closeMobileDrawer()"><i class="${icon}"></i><span>${label}</span></a>`
        ).join("");
    }

    function applyPlatformBranding() {
        try {
            const settings = JSON.parse(localStorage.getItem("platformSettings") || "null");
            if (!settings) return;
            const isAr = isArabic();
            const brandCandidate = (isAr ? settings.platformName : (settings.platformNameEn || settings.platformName)) || "RxFlow";
            const activeName = brandCandidate.length > 14 ? (settings.platformName || "RxFlow") : brandCandidate;
            const brandEl = document.getElementById("rxTopnavBrandName");
            if (brandEl && activeName) brandEl.textContent = activeName;
            if (settings.logo) {
                const img = document.getElementById("rxTopnavLogoImg");
                const ico = document.getElementById("rxTopnavDefaultIcon");
                if (img && ico) {
                    img.src = settings.logo;
                    img.style.display = "block";
                    ico.style.display = "none";
                }
            }
        } catch (e) {}
    }

    function injectMobileDrawer() {
        document.getElementById("mobileDrawer")?.remove();
        document.getElementById("mobileDrawerOverlay")?.remove();

        const isAr = isArabic();
        const isDark = document.documentElement.classList.contains("dark");
        const userName = document.getElementById("activeUserNameText")?.textContent?.trim() || "";
        const userRole = document.getElementById("activeUserRoleText")?.textContent?.trim() || "";
        const headerSelect = document.getElementById("headerBranchSelect") || document.getElementById("sidebarBranchSelect");
        const branchOptionsHtml = headerSelect ? headerSelect.innerHTML : `<option value="main">${isAr ? "الفرع الرئيسي" : "Main Branch"}</option>`;
        const selectedBranch = headerSelect ? headerSelect.value : "main";
        const csrfToken = getCsrfToken();
        const brandLabel = document.getElementById("rxTopnavBrandName")?.textContent?.trim() || "RxFlow";

        const overlay = document.createElement("div");
        overlay.id = "mobileDrawerOverlay";
        overlay.className = "mobile-drawer-overlay";
        overlay.onclick = () => window.closeMobileDrawer();

        const drawer = document.createElement("div");
        drawer.id = "mobileDrawer";
        drawer.className = "mobile-drawer";
        drawer.innerHTML = `
            <div class="mobile-drawer-header">
                <div style="display:flex;align-items:center;gap:10px;">
                    <span class="rx-topnav-logo-badge" style="width:28px;height:28px;border-radius:7px;font-size:0.85rem;"><i class="fas fa-capsules"></i></span>
                    <span style="font-weight:800;font-size:1.05rem;color:var(--text-main);">${brandLabel}</span>
                </div>
                <button class="mobile-drawer-close" onclick="window.closeMobileDrawer()"><i class="fas fa-times"></i></button>
            </div>
            <div class="mobile-drawer-user">
                <div class="mobile-drawer-user-avatar" style="width:38px;height:38px;border-radius:9px;background:var(--primary-glow);color:var(--primary);display:flex;align-items:center;justify-content:center;font-weight:800;flex-shrink:0;">
                    <i class="fas fa-user-md"></i>
                </div>
                <div style="min-width:0;flex:1;">
                    <div id="drawerUserNameText" style="font-weight:700;font-size:0.88rem;color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${userName}</div>
                    <div id="drawerUserRoleText" style="font-size:0.72rem;color:var(--primary);font-weight:700;">${userRole}</div>
                </div>
            </div>
            <div class="mobile-drawer-divider"></div>
            <p class="mobile-drawer-section-label"><i class="fas fa-user-shield"></i> ${isAr ? "تبديل الدور (معاينة الصلاحيات)" : "Switch Role (Live RBAC)"}</p>
            <div class="mobile-drawer-roles-grid" id="mobileDrawerRoleGrid">${window.buildRxRoleGridHtml ? window.buildRxRoleGridHtml("drawer") : ""}</div>
            <div class="mobile-drawer-divider"></div>
            <p class="mobile-drawer-section-label"><i class="fas fa-compass"></i> ${isAr ? "التنقل السريع" : "Navigation"}</p>
            <div class="mobile-drawer-nav">${buildDrawerLinksHtml(isAr)}</div>
            <div class="mobile-drawer-divider"></div>
            <p class="mobile-drawer-section-label"><i class="fas fa-store"></i> ${isAr ? "الفرع الحالي" : "Active Branch"}</p>
            <select id="mobileDrawerBranchSelect" onchange="window.changeCurrentBranch(this.value)" class="mobile-drawer-branch-select">${branchOptionsHtml}</select>
            <div class="mobile-drawer-divider"></div>
            <p class="mobile-drawer-section-label"><i class="fas fa-bolt"></i> ${isAr ? "تفضيلات سريعة" : "Quick Preferences"}</p>
            <div class="mobile-drawer-actions">
                <a class="mobile-drawer-action-btn" href="${window.__rxDemoUrl ? window.__rxDemoUrl("/") : "/"}" style="text-decoration:none;" onclick="window.closeMobileDrawer()">
                    <i class="fas fa-home" style="color:#0ea5e9;"></i> <span>${isAr ? "الواجهة الترحيبية للموقع" : "Back to Site Home"}</span>
                </a>
                <a class="mobile-drawer-action-btn" href="${window.__rxDemoUrl ? window.__rxDemoUrl("/admin") : "/admin"}" style="text-decoration:none;" onclick="window.closeMobileDrawer()">
                    <i class="fas fa-server" style="color:var(--primary);"></i> <span>${isAr ? "الإدارة العامة للمؤسسة" : "Platform Owner Admin"}</span>
                </a>
                <button class="mobile-drawer-action-btn" onclick="window.closeMobileDrawer(); window.openCommandSearchModal?.();">
                    <i class="fas fa-search"></i> <span>${isAr ? "بحث سريع في المنصة" : "Quick Search"}</span>
                    <span class="mobile-drawer-badge">Ctrl K</span>
                </button>
                <button class="mobile-drawer-action-btn" onclick="window._drawerToggleTheme()" id="drawerThemeBtn">
                    <i class="fas ${isDark ? "fa-sun" : "fa-moon"} theme-toggle-icon" id="drawerThemeIcon"></i>
                    <span id="drawerThemeLabel">${isAr ? (isDark ? "الوضع المضيء" : "الوضع الداكن") : (isDark ? "Light Mode" : "Dark Mode")}</span>
                </button>
                <a class="mobile-drawer-action-btn" href="${window.__rxDemoUrl ? window.__rxDemoUrl("/getLang/" + (isAr ? "en" : "ar")) : ("/getLang/" + (isAr ? "en" : "ar"))}" style="text-decoration:none;">
                    <i class="fas fa-globe"></i> <span>${isAr ? "English" : "عربي"}</span>
                    <span class="mobile-drawer-badge">${isAr ? "EN" : "AR"}</span>
                </a>
            </div>
            <form action="/logout" method="POST" style="margin:0;">
                <input type="hidden" name="_token" value="${csrfToken}">
                <button type="submit" class="mobile-drawer-logout">
                    <i class="fas fa-sign-out-alt"></i>
                    <span>${isAr ? "تسجيل الخروج" : "Logout"}</span>
                </button>
            </form>
        `;

        document.body.appendChild(overlay);
        document.body.appendChild(drawer);

        const drawerSelect = document.getElementById("mobileDrawerBranchSelect");
        if (drawerSelect) drawerSelect.value = selectedBranch;
        if (typeof window.applyRxRolePermissionsToUI === "function") {
            window.applyRxRolePermissionsToUI();
        }
    }

    window._drawerToggleTheme = function () {
        window.toggleTheme();
        const nowDark = document.body.classList.contains("dark");
        const isAr = isArabic();
        const icon = document.getElementById("drawerThemeIcon");
        const label = document.getElementById("drawerThemeLabel");
        if (icon) icon.className = `fas ${nowDark ? "fa-sun" : "fa-moon"} theme-toggle-icon`;
        if (label) label.textContent = isAr ? (nowDark ? "الوضع المضيء" : "الوضع الداكن") : (nowDark ? "Light Mode" : "Dark Mode");
    };

    window.openMobileDrawer = function () {
        if (typeof window.openRxSidebarDrawer === "function" && window.openRxSidebarDrawer()) {
            return;
        }
        document.getElementById("mobileDrawer")?.classList.add("open");
        document.getElementById("mobileDrawerOverlay")?.classList.add("active");
        document.body.style.overflow = "hidden";
    };

    window.closeMobileDrawer = function () {
        if (typeof window.closeRxSidebarDrawer === "function" && document.getElementById("rxSidebarNav")) {
            window.closeRxSidebarDrawer();
        }
        document.getElementById("mobileDrawer")?.classList.remove("open");
        document.getElementById("mobileDrawerOverlay")?.classList.remove("active");
        document.body.style.overflow = "";
    };

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") window.closeMobileDrawer();
    });

    // 8. Header Notifications (Server-backed only)
    let serverNotifications = [];

    window.renderNotifications = function (forcedUnreadCount) {
        const list = document.getElementById("notificationsList");
        const badge = document.getElementById("notificationBadgeCount");
        const notifs = serverNotifications;
        const count = typeof forcedUnreadCount === "number"
            ? forcedUnreadCount
            : notifs.filter((n) => !n.read).length;

        if (badge) {
            if (count > 0) {
                badge.innerText = count > 99 ? "99+" : count;
                badge.style.display = "flex";
            } else {
                badge.style.display = "none";
            }
        }

        if (!list) return;
        list.innerHTML = "";

        if (notifs.length === 0) {
            list.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.82rem;">${isArabic() ? "لا توجد تنبيهات حالياً." : "No notifications currently."}</div>`;
            return;
        }

        notifs.forEach((n) => {
            const item = document.createElement("div");
            item.className = `notification-item ${n.read ? "read" : "unread"}`;

            let iconHtml = '<i class="fas fa-info-circle text-info" style="color: var(--primary);"></i>';
            if (n.type === "expiry") iconHtml = '<i class="fas fa-exclamation-circle text-danger" style="color: var(--danger);"></i>';
            if (n.type === "stock") iconHtml = '<i class="fas fa-arrow-down text-warning" style="color: var(--warning, #f59e0b);"></i>';

            item.innerHTML = `
                ${iconHtml}
                <div class="notification-content">
                    <div class="notification-title" style="display: flex; justify-content: space-between; font-weight: 700; font-size: 0.82rem; color: var(--text-main);">
                        <span>${n.title || ""}</span>
                        <span class="notification-time" style="font-size: 0.7rem; color: var(--text-muted); font-weight: 400;">${n.time || ""}</span>
                    </div>
                    <div class="notification-text" style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">${n.text || n.content || ""}</div>
                </div>
            `;
            list.appendChild(item);
        });
    };

    window.fetchHeaderNotifications = async function () {
        try {
            if (window.CoreAjax && typeof window.CoreAjax.fetchHeaderNotifications === "function") {
                const data = await window.CoreAjax.fetchHeaderNotifications();
                if (data.success && Array.isArray(data.notifications)) {
                    serverNotifications = data.notifications;
                    window.renderNotifications(data.unread_count);
                    return;
                }
            }
        } catch (e) {
            console.warn("Failed to fetch header notifications:", e);
        }
        window.renderNotifications();
    };

    window.toggleNotificationDropdown = function (e) {
        if (e) e.stopPropagation();
        const dropdown = document.getElementById("notificationsDropdown");
        if (dropdown) {
            const isActive = dropdown.classList.toggle("active");
            if (isActive) window.fetchHeaderNotifications();
        }
    };

    window.markAllNotificationsRead = async function () {
        try {
            if (window.CoreAjax && typeof window.CoreAjax.markAllNotificationsRead === "function") {
                await window.CoreAjax.markAllNotificationsRead();
                serverNotifications.forEach((n) => (n.read = true));
                window.renderNotifications(0);
                window.showToast(isArabic() ? "تم تحديد جميع التنبيهات كمقروءة" : "All notifications marked as read");
            }
        } catch (e) {
            console.warn("Failed to mark notifications read:", e);
        }
    };

    document.addEventListener("click", function (e) {
        const dropdown = document.getElementById("notificationsDropdown");
        const bellBtn = document.getElementById("notificationBellBtn");
        if (dropdown && dropdown.classList.contains("active")) {
            if (!dropdown.contains(e.target) && (!bellBtn || !bellBtn.contains(e.target))) {
                dropdown.classList.remove("active");
            }
        }
    });

    // 9. Floating AI Copilot (Server-backed only)
    const chatHistory = [
        {
            sender: "bot",
            msg: isArabic()
                ? "أهلاً بك! أنا الصيدلي الذكي المساعد لك (Copilot). كيف يمكنني خدمتك اليوم في تحليل المخزون أو إحصاء المبيعات؟"
                : "Welcome! I am your RxFlow Copilot assistant. How can I help you today?",
        },
    ];

    function renderAIChatMessages() {
        const body = document.getElementById("aiChatBody");
        if (!body) return;
        body.innerHTML = chatHistory
            .map((ch) => `<div class="ai-message ${ch.sender}">${ch.msg}</div>`)
            .join("");
        body.scrollTop = body.scrollHeight;
    }

    window.toggleAIChat = function () {
        const windowEl = document.getElementById("aiChatWindow");
        if (windowEl) windowEl.classList.toggle("active");
        const dot = document.querySelector(".ai-trigger .ping-dot");
        if (dot) dot.style.display = "none";
    };

    window.sendAIChat = function () {
        const input = document.getElementById("aiChatInput");
        if (!input) return;
        const val = input.value.trim();
        if (!val) return;

        chatHistory.push({ sender: "user", msg: val });
        input.value = "";
        renderAIChatMessages();

        chatHistory.push({
            sender: "bot",
            msg: `<i class="fas fa-spinner fa-spin"></i> ${isArabic() ? "جاري التفكير..." : "Thinking..."}`,
        });
        renderAIChatMessages();

        if (!window.CoreAjax || typeof window.CoreAjax.sendAIChat !== "function") return;

        window.CoreAjax.sendAIChat(val)
            .then((data) => {
                chatHistory.pop();
                chatHistory.push({
                    sender: "bot",
                    msg:
                        data.status === "success"
                            ? data.reply
                            : data.message || (isArabic() ? "تعذر الحصول على رد حالياً." : "Unable to respond right now."),
                });
                renderAIChatMessages();
            })
            .catch(() => {
                chatHistory.pop();
                chatHistory.push({
                    sender: "bot",
                    msg: isArabic()
                        ? "عذراً، تعذر الاتصال بالخادم حالياً."
                        : "Sorry, could not reach the server right now.",
                });
                renderAIChatMessages();
            });
    };

    window.handleAIChatKey = function (e) {
        if (e.key === "Enter") window.sendAIChat();
    };

    // 10. Init on DOMContentLoaded
    document.addEventListener("DOMContentLoaded", function () {
        const isDark = document.documentElement.classList.contains("dark");
        if (isDark) document.body.classList.add("dark");

        document.querySelectorAll(".theme-toggle-icon").forEach((icon) => {
            icon.className = isDark
                ? "theme-toggle-icon fas fa-sun"
                : "theme-toggle-icon fas fa-moon";
        });

        document.querySelectorAll(".modal-close").forEach((btn) => {
            btn.addEventListener("click", () => {
                const modal = btn.closest(".modal");
                if (modal) modal.classList.remove("active");
            });
        });

        applyPlatformBranding();
        injectMobileDrawer();
        renderAIChatMessages();
    });
})();
