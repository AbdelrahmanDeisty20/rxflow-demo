// ==========================================================================
// RxFlow PHARMACY - Live 9-Role RBAC Demo & Permission Switcher (roles-demo.js)
// Shared across Blade (common.js + core.js), Mobile Drawer, Desktop User Pill, and /login
// ==========================================================================
(function () {
    "use strict";

    const ROLE_STORAGE_KEY = "rxActiveDemoRole";

    const RX_DEMO_ROLES = [
        {
            key: "admin",
            nameAr: "المدير العام",
            nameEn: "General Manager",
            userAr: "د. أحمد كمال",
            userEn: "Dr. Ahmed Kamal",
            email: "admin@rxflow.com",
            icon: "fas fa-crown",
            color: "#0284c7",
            allowed: "*",
            readOnly: false,
            hideFinancials: false,
            summaryAr: "صلاحية كاملة على جميع الشاشات والتقارير وإدارة المنصة",
            summaryEn: "Full access to all modules, financials & platform console"
        },
        {
            key: "manager",
            nameAr: "مدير النظام",
            nameEn: "System Admin",
            userAr: "م. كريم منصور",
            userEn: "Eng. Karim Mansour",
            email: "manager@rxflow.com",
            icon: "fas fa-user-tie",
            color: "#0ea5e9",
            allowed: ["dashboard", "pos", "prescription", "inventory", "patients", "purchases", "reports", "shifts", "branches", "chatbot", "messages", "notifications", "users", "profile", "settings"],
            readOnly: false,
            hideFinancials: false,
            summaryAr: "إدارة فروع الصيدلية كاملة (بدون لوحة مالك المنصة SaaS)",
            summaryEn: "Full branch operations (excludes SaaS Owner Console)"
        },
        {
            key: "accountant",
            nameAr: "المحاسب المالي",
            nameEn: "Accountant",
            userAr: "أ. طارق حسن",
            userEn: "Tarek Hassan",
            email: "accountant@rxflow.com",
            icon: "fas fa-calculator",
            color: "#10b981",
            allowed: ["dashboard", "reports", "purchases", "shifts", "patients", "messages", "notifications", "profile"],
            readOnly: false,
            hideFinancials: false,
            summaryAr: "التقارير المالية والأرباح، المشتريات، الورديات، وأرصدة العملاء",
            summaryEn: "Financial Reports, Purchases, Shifts & Patient Balances"
        },
        {
            key: "cashier",
            nameAr: "كاشير POS",
            nameEn: "POS Cashier",
            userAr: "أ. مينا عادل",
            userEn: "Mina Adel",
            email: "cashier@rxflow.com",
            icon: "fas fa-cash-register",
            color: "#8b5cf6",
            allowed: ["dashboard", "pos", "prescription", "patients", "shifts", "notifications", "profile"],
            readOnly: false,
            hideFinancials: true,
            summaryAr: "نقطة البيع POS وصرف الروشتات والمرضى فقط (التقارير والمخزون مقفولة)",
            summaryEn: "POS Checkout, Rx Dispensing & Patients only (Financials hidden)"
        },
        {
            key: "storekeeper",
            nameAr: "أمين المخزن",
            nameEn: "Storekeeper",
            userAr: "أ. محمود عاطف",
            userEn: "Mahmoud Atef",
            email: "storekeeper@rxflow.com",
            icon: "fas fa-boxes",
            color: "#f59e0b",
            allowed: ["dashboard", "inventory", "purchases", "notifications", "messages", "profile"],
            readOnly: false,
            hideFinancials: true,
            summaryAr: "إدارة المخزون والتشغيلات وفواتير التوريد فقط (الكاشير والتقارير مقفولة)",
            summaryEn: "Inventory batches, Expiry Radar & Purchases only"
        },
        {
            key: "hr",
            nameAr: "الموارد البشرية",
            nameEn: "Human Resources",
            userAr: "أ. ندى شريف",
            userEn: "Nada Sherif",
            email: "hr@rxflow.com",
            icon: "fas fa-users-cog",
            color: "#ec4899",
            allowed: ["dashboard", "users", "shifts", "branches", "messages", "notifications", "profile"],
            readOnly: false,
            hideFinancials: true,
            summaryAr: "إدارة الطاقم والموظفين والورديات والفروع فقط",
            summaryEn: "Staff Management, Shifts & Branch Assignments only"
        },
        {
            key: "salesman",
            nameAr: "مندوب المبيعات",
            nameEn: "Sales Rep",
            userAr: "أ. مصطفى سامي",
            userEn: "Mostafa Sami",
            email: "salesman@rxflow.com",
            icon: "fas fa-shopping-bag",
            color: "#06b6d4",
            allowed: ["dashboard", "pos", "patients", "shifts", "notifications", "messages", "profile"],
            readOnly: false,
            hideFinancials: true,
            summaryAr: "تنفيذ المبيعات المباشرة والعملاء بدون الوصول للمخزون أو الأرباح",
            summaryEn: "Direct POS Sales & Clients without Inventory/Profit access"
        },
        {
            key: "techassistant",
            nameAr: "فني الصيانة",
            nameEn: "Tech Support",
            userAr: "م. حسام بدر",
            userEn: "Hossam Badr",
            email: "tech@rxflow.com",
            icon: "fas fa-tools",
            color: "#64748b",
            allowed: ["dashboard", "settings", "branches", "chatbot", "notifications", "messages", "profile"],
            readOnly: false,
            hideFinancials: true,
            summaryAr: "إعدادات الأجهزة والنظام والفروع والمساعد التقني فقط",
            summaryEn: "System Settings, Terminals, Branches & Tech AI only"
        },
        {
            key: "reviewer",
            nameAr: "مراجع الحسابات",
            nameEn: "Auditor",
            userAr: "أ. خالد نبيل",
            userEn: "Khaled Nabil",
            email: "reviewer@rxflow.com",
            icon: "fas fa-clipboard-check",
            color: "#f97316",
            allowed: ["dashboard", "reports", "shifts", "purchases", "patients", "notifications", "profile"],
            readOnly: true,
            hideFinancials: false,
            summaryAr: "صلاحية عرض وتدقيق مالي فقط بدون إضافة أو تعديل أو حذف",
            summaryEn: "Read-only financial audit & review mode across ledgers"
        }
    ];

    const MODULE_LABELS = {
        dashboard: { ar: "الرئيسية", en: "Dashboard" },
        pos: { ar: "نقطة البيع POS", en: "POS Terminal" },
        prescription: { ar: "الروشتات", en: "Prescriptions" },
        inventory: { ar: "المخزون", en: "Inventory" },
        patients: { ar: "المرضى", en: "Patients" },
        purchases: { ar: "المشتريات", en: "Purchases" },
        reports: { ar: "التقارير المالية", en: "Reports" },
        shifts: { ar: "الورديات والخزينة", en: "Shifts" },
        branches: { ar: "إدارة الفروع", en: "Branches" },
        chatbot: { ar: "المساعد الذكي", en: "AI Copilot" },
        messages: { ar: "الرسائل", en: "Messages" },
        notifications: { ar: "الإشعارات", en: "Notifications" },
        users: { ar: "المستخدمون والصلاحيات", en: "Users & RBAC" },
        profile: { ar: "الملف الشخصي", en: "Profile" },
        settings: { ar: "الإعدادات", en: "Settings" },
        admin: { ar: "الإدارة العامة للمؤسسة", en: "Platform Admin" }
    };

    const TOTAL_CORE_MODULES = Object.keys(MODULE_LABELS).length;

    function isAr() {
        return (document.documentElement.lang || "ar") === "ar";
    }

    function normalizeRoleKey(rawKey) {
        const key = String(rawKey || "admin").toLowerCase().trim();
        return RX_DEMO_ROLES.some(r => r.key === key) ? key : "admin";
    }

    window.RX_DEMO_ROLES = RX_DEMO_ROLES;

    window.getRxRoleDefinition = function (roleKey) {
        const norm = normalizeRoleKey(roleKey || window.getRxActiveRoleKey());
        return RX_DEMO_ROLES.find(r => r.key === norm) || RX_DEMO_ROLES[0];
    };

    window.getRxActiveRoleKey = function () {
        try {
            const saved = localStorage.getItem(ROLE_STORAGE_KEY);
            if (saved) return normalizeRoleKey(saved);
        } catch (e) {}
        return "admin";
    };

    window.setRxActiveRoleKey = function (roleKey) {
        const role = window.getRxRoleDefinition(roleKey);
        try {
            localStorage.setItem(ROLE_STORAGE_KEY, role.key);
            const cur = JSON.parse(localStorage.getItem("currentUser") || "null") || {};
            cur.name = isAr() ? role.userAr : role.userEn;
            cur.role = role.key;
            cur.email = role.email;
            cur.username = role.key;
            localStorage.setItem("currentUser", JSON.stringify(cur));
            window.currentUser = cur;
        } catch (e) {}
        return role;
    };

    window.resolveRxModuleFromHref = function (rawHref) {
        const href = String(rawHref || "").split("?")[0].split("#")[0];
        if (!href || href === "/" || /^\/(?:rxflow-demo\/?)?(?:en\/?)?$/i.test(href)) return null; // Landing Page always open
        const m = href.match(/\/(?:rxflow-demo\/)?(?:en\/)?(dashboard|pos|prescription|inventory|patients|purchases|reports|shifts|branches|chatbot|messages|notifications|users|profile|settings|admin)(?:\/|$)/i);
        return m ? m[1].toLowerCase() : null;
    };

    window.canRoleAccessModule = function (moduleKey, roleKey) {
        if (!moduleKey) return true;
        const role = window.getRxRoleDefinition(roleKey);
        if (role.allowed === "*") return true;
        return role.allowed.includes(moduleKey);
    };

    function getModuleTitle(moduleKey) {
        const entry = MODULE_LABELS[moduleKey];
        if (!entry) return moduleKey;
        return isAr() ? entry.ar : entry.en;
    }

    function escapeHtml(text) {
        return String(text || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    window.buildRxRoleGridHtml = function (variant) {
        const activeKey = window.getRxActiveRoleKey();
        const ar = isAr();
        const isDrawer = variant === "drawer";

        return RX_DEMO_ROLES.map(r => {
            const active = r.key === activeKey;
            const title = ar ? r.nameAr : r.nameEn;
            const countLabel = r.allowed === "*"
                ? (ar ? "كامل الصلاحيات" : "Full")
                : (ar ? `${r.allowed.length} شاشات` : `${r.allowed.length} pgs`);

            return `
                <button type="button"
                    class="${isDrawer ? "mobile-drawer-role-pill" : "rx-popover-role-btn"} ${active ? "active" : ""}"
                    data-role="${r.key}"
                    style="--rx-role-accent: ${r.color};"
                    onclick="window.switchDemoRole('${r.key}', event)">
                    <span class="rx-role-chip-icon"><i class="${r.icon}"></i></span>
                    <span class="rx-role-chip-meta">
                        <strong>${escapeHtml(title)}</strong>
                        <small>${escapeHtml(countLabel)}${r.readOnly ? (ar ? " • عرض فقط" : " • Audit") : ""}</small>
                    </span>
                </button>
            `;
        }).join("");
    };

    window.toggleRxRolePopover = function (e) {
        if (e) {
            if (e.target && e.target.closest && e.target.closest("form, button[type='submit']")) return;
            e.stopPropagation();
        }
        const pop = document.getElementById("rxRoleSwitcherPopover");
        if (!pop) return;
        const willOpen = !pop.classList.contains("open");
        if (willOpen) {
            const grid = document.getElementById("rxPopoverRolesGrid");
            if (grid) grid.innerHTML = window.buildRxRoleGridHtml("dropdown");
        }
        pop.classList.toggle("open", willOpen);
    };

    document.addEventListener("click", function (e) {
        const pop = document.getElementById("rxRoleSwitcherPopover");
        const pill = document.getElementById("rxUserPillTrigger");
        if (pop && pop.classList.contains("open")) {
            if (!pop.contains(e.target) && (!pill || !pill.contains(e.target))) {
                pop.classList.remove("open");
            }
        }
    });

    function syncUserMetaElements(role) {
        const ar = isAr();
        const roleLabel = ar ? role.nameAr : role.nameEn;
        const userName = ar ? role.userAr : role.userEn;

        const nameEl = document.getElementById("activeUserNameText");
        const roleEl = document.getElementById("activeUserRoleText");
        if (nameEl) nameEl.textContent = userName;
        if (roleEl) roleEl.textContent = roleLabel;

        const dNameEl = document.getElementById("drawerUserNameText");
        const dRoleEl = document.getElementById("drawerUserRoleText");
        if (dNameEl) dNameEl.textContent = userName;
        if (dRoleEl) dRoleEl.textContent = roleLabel;

        const sNameEl = document.getElementById("rxSidebarUserName");
        const sRoleEl = document.getElementById("rxSidebarRoleTag");
        if (sNameEl) sNameEl.textContent = userName;
        if (sRoleEl) sRoleEl.textContent = roleLabel;

        const pillLbl = document.getElementById("dashActiveRolePillLabel");
        if (pillLbl) {
            pillLbl.textContent = ar ? `الدور: ${roleLabel}` : `Role: ${roleLabel}`;
        }

        const topIcon = document.querySelector("#rxUserPillTrigger .rx-user-avatar i");
        if (topIcon) topIcon.className = role.icon;
        const dIcon = document.querySelector("#mobileDrawer .mobile-drawer-user-avatar i");
        if (dIcon) dIcon.className = role.icon;
    }

    function applyFinancialAndReadOnlyGuards(role) {
        const ar = isAr();

        // When unmasking financial figures, recompute live figures from dashboard.js if available
        if (!role.hideFinancials) {
            if (typeof window.renderMockupDashboard === "function") {
                try { window.renderMockupDashboard(); } catch (e) {}
            }
            if (typeof window.renderOperationalSummary === "function") {
                try { window.renderOperationalSummary(); } catch (e) {}
            }
            if (typeof window.initDynamicGreetings === "function") {
                try { window.initDynamicGreetings(); } catch (e) {}
            }
        }

        // Mask sensitive revenue/expenses figures for Cashier / Storekeeper / HR / Salesman / Tech
        const sensitiveIds = ["dashboardDailySalesVal", "kpiTodayExpenses"];
        sensitiveIds.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            const rawTxt = (el.textContent || "").trim();
            if (!/🔒|••••/.test(rawTxt) && /[1-9]/.test(rawTxt)) {
                el.dataset.rxOrigText = rawTxt;
            }
            if (role.hideFinancials) {
                el.innerHTML = `<span class="rx-kpi-masked" title="${ar ? "محجوب حسب صلاحيات الدور" : "Hidden by role permissions"}"><i class="fas fa-lock"></i> ••••• (${ar ? "مقيد" : "Restricted"})</span>`;
            } else if (/🔒|••••/.test(rawTxt) && el.dataset.rxOrigText) {
                el.textContent = el.dataset.rxOrigText;
            }
        });

        // Mask RxBot financial summary sentence when role.hideFinancials is active
        const greetEl = document.getElementById("dynamicGreetingText");
        if (greetEl) {
            if (role.hideFinancials) {
                greetEl.innerHTML = ar
                    ? `أهلاً <strong>${escapeHtml(role.userAr)}</strong> (${escapeHtml(role.nameAr)}) — <span style="color:var(--warning-text);font-weight:700;"><i class="fas fa-lock"></i> المبيعات الإجمالية والمصاريف محجوبة حسب صلاحياتك</span>`
                    : `Welcome <strong>${escapeHtml(role.userEn)}</strong> (${escapeHtml(role.nameEn)}) — <span style="color:var(--warning-text);font-weight:700;"><i class="fas fa-lock"></i> Total revenue & expenses restricted by your role</span>`;
            } else if (typeof window.initDynamicGreetings === "function") {
                try { window.initDynamicGreetings(); } catch (e) {}
            }
        }

        // Read-only banner for Reviewer/Auditor role (and toggle write-action hints)
        const existingReadBanner = document.getElementById("rxReadOnlyBanner");
        if (role.readOnly) {
            const mainEl = document.querySelector("main.main-content");
            if (mainEl && !existingReadBanner) {
                const banner = document.createElement("div");
                banner.id = "rxReadOnlyBanner";
                banner.className = "rx-readonly-audit-banner";
                banner.innerHTML = `
                    <i class="fas fa-eye"></i>
                    <span>${ar
                        ? "وضع <strong>مراجع الحسابات (Read-Only)</strong>: مسموح بعرض الفواتير والتقارير فقط، وأزرار الإضافة والحذف والتعديل مقفولة."
                        : "<strong>Auditor Mode (Read-Only)</strong>: You can inspect ledgers & reports; create, edit, and delete actions are locked."}</span>
                `;
                const header = mainEl.querySelector(".top-header");
                if (header && header.nextSibling) {
                    mainEl.insertBefore(banner, header.nextSibling);
                } else {
                    mainEl.prepend(banner);
                }
            }
        } else if (existingReadBanner) {
            existingReadBanner.remove();
        }
    }

    function applyNavAndQuickGridPermissions(role) {
        const ar = isAr();

        // 0. Figma Vertical Sidebar Links
        document.querySelectorAll("#rxSidebarNav a.rx-sidebar-link").forEach(link => {
            const mod = window.resolveRxModuleFromHref(link.getAttribute("href"));
            const ok = window.canRoleAccessModule(mod, role.key);
            link.style.display = ok ? "" : "none";
        });

        // 1. Desktop TopNav items (legacy compatibility)
        document.querySelectorAll("#rxTopnav .rx-topnav-links > li").forEach(li => {
            const link = li.querySelector("a.rx-topnav-link");
            if (!link) return; // keep "More" wrapper
            const mod = window.resolveRxModuleFromHref(link.getAttribute("href"));
            const ok = window.canRoleAccessModule(mod, role.key);
            li.style.display = ok ? "" : "none";
        });

        // 2. Desktop "More" dropdown items
        let visibleMoreCount = 0;
        document.querySelectorAll("#rxMoreMenuDropdown > a").forEach(a => {
            const mod = window.resolveRxModuleFromHref(a.getAttribute("href"));
            const ok = window.canRoleAccessModule(mod, role.key);
            a.style.display = ok ? "" : "none";
            if (ok) visibleMoreCount++;
        });
        const moreWrap = document.querySelector(".rx-topnav-more-wrapper");
        if (moreWrap) moreWrap.style.display = visibleMoreCount > 0 ? "" : "none";

        // 3. Top Header quick buttons (except logout / home)
        document.querySelectorAll(".top-header-actions a[href]").forEach(a => {
            const mod = window.resolveRxModuleFromHref(a.getAttribute("href"));
            if (!mod || mod === "dashboard") return;
            const ok = window.canRoleAccessModule(mod, role.key);
            a.classList.toggle("rx-btn-role-locked", !ok);
            a.setAttribute("data-rx-locked-mod", ok ? "" : mod);
        });

        // 4. Dashboard Quick Actions Hub tiles + Gradient CTA cards (show crisp 🔒 Lock badge so client SEES restricted modules)
        document.querySelectorAll(".dash-quick-grid a.dash-quick-tile, .dash-quick-grid button.dash-quick-tile, .figma-quick-cta-grid a.figma-gradient-cta, .figma-quick-cta-grid button.figma-gradient-cta").forEach(tile => {
            let mod = null;
            if (tile.tagName === "A") {
                mod = window.resolveRxModuleFromHref(tile.getAttribute("href"));
            } else {
                const oc = tile.getAttribute("onclick") || "";
                if (oc.includes("Prescription")) mod = "prescription";
            }
            const ok = window.canRoleAccessModule(mod, role.key);
            tile.classList.toggle("rx-tile-locked", !ok);
            tile.setAttribute("data-rx-locked-mod", ok ? "" : mod);

            let badge = tile.querySelector(".rx-tile-lock-badge");
            if (!ok) {
                if (!badge) {
                    badge = document.createElement("span");
                    badge.className = "rx-tile-lock-badge";
                    badge.innerHTML = `<i class="fas fa-lock"></i> ${ar ? "مقيد" : "Locked"}`;
                    tile.appendChild(badge);
                }
            } else if (badge) {
                badge.remove();
            }
        });

        // 5. Copilot Bar buttons on Dashboard
        document.querySelectorAll(".dash-copilot-actions a[href], .dash-copilot-actions button").forEach(btn => {
            let mod = btn.tagName === "A"
                ? window.resolveRxModuleFromHref(btn.getAttribute("href"))
                : ((btn.getAttribute("onclick") || "").includes("Prescription") ? "prescription" : null);
            const ok = window.canRoleAccessModule(mod, role.key);
            btn.classList.toggle("rx-btn-role-locked", !ok);
            btn.setAttribute("data-rx-locked-mod", ok ? "" : (mod || ""));
        });

        // 6. Live Mobile Drawer Navigation Grid + Role Pills
        document.querySelectorAll("#mobileDrawer .mobile-drawer-nav-link").forEach(link => {
            const mod = window.resolveRxModuleFromHref(link.getAttribute("href"));
            const ok = window.canRoleAccessModule(mod, role.key);
            link.classList.toggle("rx-drawer-link-locked", !ok);
            link.setAttribute("data-rx-locked-mod", ok ? "" : (mod || ""));

            let lockIcon = link.querySelector(".rx-drawer-lock-ico");
            if (!ok) {
                if (!lockIcon) {
                    lockIcon = document.createElement("i");
                    lockIcon.className = "fas fa-lock rx-drawer-lock-ico";
                    link.appendChild(lockIcon);
                }
            } else if (lockIcon) {
                lockIcon.remove();
            }
        });

        document.querySelectorAll("#mobileDrawerRoleGrid .mobile-drawer-role-pill, #rxSidebarMobileRoleGrid .mobile-drawer-role-pill, #rxPopoverRolesGrid .rx-popover-role-btn").forEach(btn => {
            btn.classList.toggle("active", btn.getAttribute("data-role") === role.key);
        });
    }

    function renderDashboardRoleBanner(role) {
        const dashSection = document.getElementById("dashboard");
        if (!dashSection) return;

        const ar = isAr();
        const roleLabel = ar ? role.nameAr : role.nameEn;
        const summary = ar ? role.summaryAr : role.summaryEn;
        const unlockedCount = role.allowed === "*" ? TOTAL_CORE_MODULES : role.allowed.length;
        const lockedCount = Math.max(0, TOTAL_CORE_MODULES - unlockedCount);

        let bar = document.getElementById("rxDashboardRoleShowcase");
        const isFirstCreate = !bar;
        if (!bar) {
            bar = document.createElement("div");
            bar.id = "rxDashboardRoleShowcase";
            bar.className = "rx-role-showcase-bar";
            if (role.key === "admin" && !window._rxRoleShowcaseManuallyToggled) {
                bar.style.display = "none";
            }
            const kpiGrid = document.getElementById("operationalSummaryBar");
            if (kpiGrid && kpiGrid.parentNode === dashSection) {
                dashSection.insertBefore(bar, kpiGrid);
            } else {
                dashSection.prepend(bar);
            }
        } else if (role.key !== "admin") {
            bar.style.display = "flex";
        }

        window.toggleDashboardRoleShowcase = function () {
            const box = document.getElementById("rxDashboardRoleShowcase");
            if (!box) return;
            window._rxRoleShowcaseManuallyToggled = true;
            const willShow = box.style.display === "none";
            box.style.display = willShow ? "flex" : "none";
        };

        const quickRoles = ["admin", "manager", "accountant", "cashier", "storekeeper", "hr", "salesman", "techassistant", "reviewer"];
        const pillsHtml = quickRoles.map(k => {
            const def = window.getRxRoleDefinition(k);
            const active = def.key === role.key;
            return `<button type="button" class="rx-showcase-role-chip ${active ? "active" : ""}" style="--chip-color:${def.color};" onclick="window.switchDemoRole('${def.key}')">
                <i class="${def.icon}"></i>
                <span>${escapeHtml(ar ? def.nameAr : def.nameEn)}</span>
            </button>`;
        }).join("");

        bar.innerHTML = `
            <div class="rx-role-showcase-head">
                <div class="rx-role-showcase-info">
                    <span class="rx-role-showcase-badge" style="background:${role.color}18; color:${role.color}; border-color:${role.color}40;">
                        <i class="${role.icon}"></i>
                        <strong>${escapeHtml(roleLabel)}</strong>
                    </span>
                    <span class="rx-role-showcase-counts">
                        <span class="ok"><i class="fas fa-unlock"></i> ${ar ? `متاح ${unlockedCount}` : `${unlockedCount} Open`}</span>
                        ${lockedCount > 0
                            ? `<span class="locked"><i class="fas fa-lock"></i> ${ar ? `مقيد ${lockedCount}` : `${lockedCount} Locked`}</span>`
                            : `<span class="ok"><i class="fas fa-check-double"></i> ${ar ? "تحكم كامل" : "Full Access"}</span>`}
                    </span>
                </div>
                <p class="rx-role-showcase-summary">${escapeHtml(summary)}</p>
            </div>
            <div class="rx-showcase-pills-row">${pillsHtml}</div>
        `;
    }

    function applyCurrentPageGuard(role) {
        const curModule = window.resolveRxModuleFromHref(window.location.pathname);
        const existingGuard = document.getElementById("rxPageRoleGuardOverlay");

        if (!curModule || window.canRoleAccessModule(curModule, role.key)) {
            if (existingGuard) existingGuard.remove();
            return;
        }

        const ar = isAr();
        const modTitle = getModuleTitle(curModule);
        const roleLabel = ar ? role.nameAr : role.nameEn;

        // Suggest valid roles that CAN open the current page
        const allowedRoles = RX_DEMO_ROLES.filter(r => window.canRoleAccessModule(curModule, r.key)).slice(0, 4);
        const roleSwitchButtons = allowedRoles.map(r => `
            <button type="button" class="btn-secondary" style="padding: 8px 14px; font-size: 0.8rem;" onclick="window.switchDemoRole('${r.key}')">
                <i class="${r.icon}" style="color:${r.color};"></i>
                <span>${ar ? `الدخول كـ ${r.nameAr}` : `Switch to ${r.nameEn}`}</span>
            </button>
        `).join("");

        const host = document.querySelector(".rx-workspace") || document.body || document.querySelector("main.main-content");
        if (!host) return;

        const guard = existingGuard || document.createElement("div");
        guard.id = "rxPageRoleGuardOverlay";
        guard.className = "rx-page-role-guard";
        guard.innerHTML = `
            <div class="rx-page-role-guard-card">
                <div class="rx-guard-icon"><i class="fas fa-user-lock"></i></div>
                <h3>${ar ? `تم تقييد الوصول إلى شاشة «${modTitle}»` : `Access Restricted to "${modTitle}"`}</h3>
                <p>${ar
                    ? `أنت تتصفح النظام الآن بدور <strong>${escapeHtml(roleLabel)}</strong>، وهذا الدور لا يملك صلاحية فتح شاشة <strong>${escapeHtml(modTitle)}</strong>.`
                    : `You are currently browsing as <strong>${escapeHtml(roleLabel)}</strong>. This role is not permitted to open <strong>${escapeHtml(modTitle)}</strong>.`}
                </p>
                <div class="rx-guard-actions">
                    <a href="${window.__rxDemoUrl ? window.__rxDemoUrl('/dashboard') : '/dashboard'}" class="btn-primary" style="padding: 9px 16px; text-decoration: none;">
                        <i class="fas fa-chart-line"></i> ${ar ? "العودة للوحة التحكم" : "Back to Dashboard"}
                    </a>
                    ${roleSwitchButtons}
                </div>
            </div>
        `;
        if (!existingGuard) host.appendChild(guard);
    }

    window.applyRxRolePermissionsToUI = function () {
        const role = window.setRxActiveRoleKey(window.getRxActiveRoleKey());
        syncUserMetaElements(role);
        applyNavAndQuickGridPermissions(role);
        applyFinancialAndReadOnlyGuards(role);
        renderDashboardRoleBanner(role);
        applyCurrentPageGuard(role);
    };

    window.switchDemoRole = function (roleKey, ev) {
        if (ev) ev.stopPropagation();
        const role = window.setRxActiveRoleKey(roleKey);
        const ar = isAr();

        // Update greeting if on dashboard
        const greetingEl = document.getElementById("dynamicGreetingText");
        if (greetingEl) {
            greetingEl.textContent = ar
                ? `تم تفعيل صلاحيات «${role.nameAr}» (${role.userAr}) — ${role.summaryAr}`
                : `Active role switched to "${role.nameEn}" (${role.userEn}) — ${role.summaryEn}`;
        }

        window.applyRxRolePermissionsToUI();

        const pop = document.getElementById("rxRoleSwitcherPopover");
        if (pop) pop.classList.remove("open");

        if (typeof window.showToast === "function") {
            const countTxt = role.allowed === "*"
                ? (ar ? "كامل الصلاحيات" : "Full Access")
                : (ar ? `${role.allowed.length} شاشات متاحة فقط` : `${role.allowed.length} modules unlocked`);
            window.showToast(
                ar
                    ? `👤 تم التبديل إلى: <strong>${role.nameAr}</strong> (${countTxt})`
                    : `👤 Switched role to: <strong>${role.nameEn}</strong> (${countTxt})`
            );
        }
    };

    // Intercept clicks on locked tiles/drawer items/buttons cleanly
    document.addEventListener("click", function (e) {
        const target = e.target && e.target.closest ? e.target.closest("[data-rx-locked-mod]") : null;
        if (!target) return;
        const lockedMod = target.getAttribute("data-rx-locked-mod");
        if (!lockedMod) return;

        e.preventDefault();
        e.stopPropagation();

        const role = window.getRxRoleDefinition();
        const ar = isAr();
        const roleLabel = ar ? role.nameAr : role.nameEn;
        const modLabel = getModuleTitle(lockedMod);

        if (typeof window.showToast === "function") {
            window.showToast(
                ar
                    ? `🔒 مقفول لدور <strong>${roleLabel}</strong>: غير مصرح بفتح <strong>${modLabel}</strong>. بدّل الدور من الأعلى للمعاينة.`
                    : `🔒 Locked for <strong>${roleLabel}</strong>: Not authorized to open <strong>${modLabel}</strong>.`
            );
        }
    }, true);

    // Block mutating form/buttons subtly in Read-Only Auditor mode
    document.addEventListener("click", function (e) {
        const role = window.getRxRoleDefinition();
        if (!role.readOnly) return;
        const btn = e.target && e.target.closest ? e.target.closest("button, a") : null;
        if (!btn) return;
        if (btn.closest("#rxTopnav, #mobileDrawer, #rxRoleSwitcherPopover, #rxDashboardRoleShowcase, #rxPageRoleGuardOverlay")) return;
        const txt = (btn.textContent || "").trim();
        if (/(حذف|إضافة|تسجيل فاتورة|تعديل|اعتماد|حفظ|Delete|Save|Confirm|Create|Add )/i.test(txt)) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.showToast === "function") {
                const ar = isAr();
                window.showToast(
                    ar
                        ? "👁️ وضع <strong>مراجع الحسابات (عرض فقط)</strong> لا يسمح بالتعديل أو الحذف."
                        : "👁️ <strong>Auditor Mode (Read-Only)</strong> prohibits modifications."
                );
            }
        }
    }, true);

    document.addEventListener("DOMContentLoaded", function () {
        if (window.location.pathname.includes("/admin")) return; // Super Admin console has its own owner panel
        window.applyRxRolePermissionsToUI();
        // Re-apply after page-specific scripts (e.g. dashboard.js / pos.js) populate async KPI numbers
        setTimeout(window.applyRxRolePermissionsToUI, 180);
    });
    window.addEventListener("load", function () {
        if (window.location.pathname.includes("/admin")) return;
        window.applyRxRolePermissionsToUI();
    });
})();
