// ==========================================================================
// RxFlow PHARMACY - Full Frontend Platform Control System (dashboard.js)
// Persists all platform entities & settings in localStorage (no multi-tenancy)
// ==========================================================================
(function () {
    "use strict";

    const isArabic = () => document.documentElement.lang === "ar";

    const STORAGE_KEYS = {
        companies: "companies",
        plans: "platformPlans",
        payments: "platformPayments",
        admins: "platformAdmins",
        settings: "platformSettings",
        audit: "platformAuditLogs",
    };

    const DEFAULT_PLANS = [
        {
            id: "trial",
            nameAr: "الباقة التجريبية",
            nameEn: "Free Trial",
            price: 0,
            maxBranches: 1,
            maxUsers: 3,
            desc: "فترة تجريبية مجانية لتجربة كافة مميزات المنصة الأساسية",
            features: { ai: true, delivery: false, reports: true, customDomain: false },
            active: true,
        },
        {
            id: "standard",
            nameAr: "الباقة القياسية",
            nameEn: "Standard Pro",
            price: 1000,
            maxBranches: 3,
            maxUsers: 15,
            desc: "الحل الكامل المتكامل للمبيعات، المشتريات، المخزون، والحسابات",
            features: { ai: true, delivery: true, reports: true, customDomain: false },
            active: true,
        },
        {
            id: "enterprise",
            nameAr: "باقة السلاسل والفروع",
            nameEn: "Enterprise Suite",
            price: 2500,
            maxBranches: 20,
            maxUsers: 100,
            desc: "إدارة وتزامن الفروع المتعددة والمخازن المركزية ودعم مخصص",
            features: { ai: true, delivery: true, reports: true, customDomain: true },
            active: true,
        },
    ];

    const DEFAULT_COMPANIES = [
        {
            id: "CMP-8812",
            name: "صيدليات الشفاء الكبرى",
            slug: "alshifa",
            owner: "د. عمر عبد العزيز",
            phone: "01023456789",
            email: "omar@alshifa.com",
            address: "القاهرة - مدينة نصر",
            planId: "standard",
            maxBranches: 3,
            maxUsers: 15,
            adminUser: "admin_alshifa",
            expiry: "2027-05-10",
            status: "Active",
            notes: "",
        },
        {
            id: "CMP-9043",
            name: "صيدلية التوحيد الطبية",
            slug: "altawhid",
            owner: "أ. محمود محمد",
            phone: "01198765432",
            email: "mahmoud@altawhid.com",
            address: "الجيزة - الدقي",
            planId: "standard",
            maxBranches: 3,
            maxUsers: 15,
            adminUser: "admin_tawhid",
            expiry: "2026-11-20",
            status: "Active",
            notes: "",
        },
        {
            id: "CMP-1294",
            name: "مجموعة صيدليات الدواء",
            slug: "aldawaa",
            owner: "د. سارة أحمد",
            phone: "01233445566",
            email: "sara@aldawaa.com",
            address: "الإسكندرية - سموحة",
            planId: "enterprise",
            maxBranches: 20,
            maxUsers: 100,
            adminUser: "admin_dawaa",
            expiry: "2027-01-15",
            status: "Active",
            notes: "",
        },
        {
            id: "CMP-7743",
            name: "صيدلية الرواد المحدودة",
            slug: "alrowad",
            owner: "أ. خالد العتيبي",
            phone: "01511223344",
            email: "khaled@alrowad.com",
            address: "المنصورة - حي الجامعة",
            planId: "trial",
            maxBranches: 1,
            maxUsers: 3,
            adminUser: "admin_rowad",
            expiry: "2025-09-01",
            status: "Suspended",
            notes: "فترة تجريبية منتهية",
        },
    ];

    const DEFAULT_ADMINS = [
        {
            id: "ADM-001",
            name: "م. محمد الشافعي",
            username: "super_shafei",
            email: "shafei@rxflow.com",
            role: "Super Admin",
            status: "Active",
            permissions: ["companies", "plans", "payments", "admins", "settings", "audit"],
        },
        {
            id: "ADM-002",
            name: "د. أحمد كمال",
            username: "super_kamal",
            email: "kamal@rxflow.com",
            role: "Subscriptions Manager",
            status: "Active",
            permissions: ["companies", "plans", "payments", "audit"],
        },
    ];

    const DEFAULT_PAYMENTS = [
        {
            id: "SUB-1001",
            companyId: "CMP-8812",
            companyName: "صيدليات الشفاء الكبرى",
            description: "اشتراك الباقة القياسية (12 شهر)",
            amount: 9600,
            method: "bank_transfer",
            date: "2026-05-10",
        },
        {
            id: "SUB-1002",
            companyId: "CMP-1294",
            companyName: "مجموعة صيدليات الدواء",
            description: "اشتراك باقة السلاسل والفروع (12 شهر)",
            amount: 24000,
            method: "bank_transfer",
            date: "2026-01-15",
        },
    ];

    const DEFAULT_SETTINGS = {
        platformName: "RxFlow",
        platformNameEn: "RxFlow",
        platformTagline: "منصة الصيدلية الذكية",
        platformDomain: "https://rxflow.com",
        supportEmail: "support@rxflow.com",
        supportPhone: "+20 100 000 0000",
        currency: "ج.م",
        footerText: "جميع الحقوق محفوظة لمنصة RxFlow",
        logo: "",
        defaultTrialDays: 14,
        discount3: 10,
        discount6: 15,
        discount12: 20,
        allowSelfRegistration: true,
        enableGlobalAI: true,
        enableGlobalDelivery: true,
        autoSuspendOnExpiry: true,
        maintenanceMode: false,
        maintenanceMessage: "المنصة في وضع الصيانة المجدولة لتحديث الأنظمة، سنعود خلال دقائق.",
    };

    // ─── Storage Helpers ──────────────────────────────────────────────────────
    function readStore(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return structuredClone(fallback);
            return JSON.parse(raw);
        } catch (e) {
            return structuredClone(fallback);
        }
    }

    function writeStore(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function ensureInitialized() {
        if (!localStorage.getItem(STORAGE_KEYS.plans)) {
            writeStore(STORAGE_KEYS.plans, DEFAULT_PLANS);
        }
        if (!localStorage.getItem(STORAGE_KEYS.companies)) {
            writeStore(STORAGE_KEYS.companies, DEFAULT_COMPANIES);
        } else {
            // Migrate legacy Paid/Trial records seamlessly
            const list = readStore(STORAGE_KEYS.companies, DEFAULT_COMPANIES);
            let changed = false;
            list.forEach((c) => {
                if (!c.planId) {
                    c.planId = c.plan === "Paid" ? "standard" : "trial";
                    changed = true;
                }
                if (!c.slug) {
                    c.slug = String(c.id || "pharmacy").toLowerCase().replace(/[^a-z0-9]/g, "");
                    changed = true;
                }
                if (!c.maxBranches) {
                    c.maxBranches = c.planId === "enterprise" ? 20 : c.planId === "standard" ? 3 : 1;
                    changed = true;
                }
                if (!c.maxUsers) {
                    c.maxUsers = c.planId === "enterprise" ? 100 : c.planId === "standard" ? 15 : 3;
                    changed = true;
                }
            });
            if (changed) writeStore(STORAGE_KEYS.companies, list);
        }
        if (!localStorage.getItem(STORAGE_KEYS.admins)) {
            writeStore(STORAGE_KEYS.admins, DEFAULT_ADMINS);
        } else {
            const admins = readStore(STORAGE_KEYS.admins, DEFAULT_ADMINS);
            let changed = false;
            admins.forEach((a) => {
                if (!a.status) {
                    a.status = "Active";
                    changed = true;
                }
                if (!Array.isArray(a.permissions)) {
                    a.permissions = ["companies", "plans", "payments", "admins", "settings", "audit"];
                    changed = true;
                }
            });
            if (changed) writeStore(STORAGE_KEYS.admins, admins);
        }
        if (!localStorage.getItem(STORAGE_KEYS.payments)) {
            writeStore(STORAGE_KEYS.payments, DEFAULT_PAYMENTS);
        }
        if (!localStorage.getItem(STORAGE_KEYS.settings)) {
            writeStore(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
        }
        if (!localStorage.getItem(STORAGE_KEYS.audit)) {
            writeStore(STORAGE_KEYS.audit, [
                {
                    time: new Date().toLocaleString("en-GB"),
                    action: "تهيئة المنصة",
                    details: "تم تشغيل لوحة التحكم الكاملة للمنصة بنجاح",
                    actor: "النظام",
                },
            ]);
        }
    }

    function getPlans() {
        return readStore(STORAGE_KEYS.plans, DEFAULT_PLANS);
    }

    function getPlanById(planId) {
        const plans = getPlans();
        return plans.find((p) => p.id === planId) || plans[0] || DEFAULT_PLANS[0];
    }

    function getCompanies() {
        return readStore(STORAGE_KEYS.companies, DEFAULT_COMPANIES);
    }

    function getPayments() {
        return readStore(STORAGE_KEYS.payments, DEFAULT_PAYMENTS);
    }

    function getAdmins() {
        return readStore(STORAGE_KEYS.admins, DEFAULT_ADMINS);
    }

    function getSettings() {
        return { ...DEFAULT_SETTINGS, ...readStore(STORAGE_KEYS.settings, DEFAULT_SETTINGS) };
    }

    function formatMoney(amount) {
        const settings = getSettings();
        const num = Number(amount || 0);
        return (
            num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) +
            " " +
            (settings.currency || "ج.م")
        );
    }

    function addAuditLog(action, details) {
        const logs = readStore(STORAGE_KEYS.audit, []);
        const currentUser = (() => {
            try {
                return JSON.parse(localStorage.getItem("currentUser") || "null");
            } catch (e) {
                return null;
            }
        })();

        logs.unshift({
            time: new Date().toLocaleString(isArabic() ? "ar-EG" : "en-US"),
            action,
            details,
            actor: currentUser?.name || (isArabic() ? "المدير العام" : "Super Admin"),
        });

        writeStore(STORAGE_KEYS.audit, logs.slice(0, 200));
        if (document.getElementById("auditSection")?.style.display !== "none") {
            window.renderAuditLogs();
        }
    }

    function buildPharmacyUrl(slug) {
        const settings = getSettings();
        const base = (settings.platformDomain || "https://rxflow.com").replace(/\/+$/, "");
        try {
            const url = new URL(base);
            return `${url.protocol}//${slug}.${url.host}`;
        } catch (e) {
            return `${base}/${slug}`;
        }
    }

    function autoCheckExpiredCompanies() {
        const settings = getSettings();
        if (!settings.autoSuspendOnExpiry) return;
        const todayStr = new Date().toISOString().slice(0, 10);
        const list = getCompanies();
        let changed = false;
        list.forEach((c) => {
            if (c.status === "Active" && c.expiry && c.expiry < todayStr) {
                c.status = "Suspended";
                changed = true;
            }
        });
        if (changed) writeStore(STORAGE_KEYS.companies, list);
    }

    // ─── Branding & Settings Sync ─────────────────────────────────────────────
    function applySettingsToUI() {
        const s = getSettings();
        const isAr = isArabic();

        const titleEl = document.getElementById("adminBrandTitle");
        if (titleEl) titleEl.textContent = isAr ? s.platformName : s.platformNameEn || s.platformName;

        const subEl = document.getElementById("adminPlatformSubtitle");
        if (subEl) subEl.textContent = s.platformTagline || (isAr ? "لوحة التحكم السحابية الموحدة للمنصة" : "Unified Cloud Administration Panel");

        const logoImg = document.getElementById("adminSidebarLogo");
        const defaultIcon = document.getElementById("adminSidebarDefaultIcon");
        if (logoImg && defaultIcon) {
            if (s.logo) {
                logoImg.src = s.logo;
                logoImg.style.display = "block";
                defaultIcon.style.display = "none";
            } else {
                logoImg.style.display = "none";
                defaultIcon.style.display = "inline-block";
            }
        }

        const maintBanner = document.getElementById("adminMaintenanceBanner");
        const maintText = document.getElementById("adminMaintenanceBannerText");
        if (maintBanner) {
            maintBanner.style.display = s.maintenanceMode ? "flex" : "none";
            if (maintText) maintText.textContent = s.maintenanceMessage || (isAr ? "وضع الصيانة العام مفعل حالياً!" : "Global Maintenance Mode is active!");
        }

        // Populate form inputs
        const map = {
            platformName: s.platformName,
            platformNameEn: s.platformNameEn,
            platformTagline: s.platformTagline,
            platformDomain: s.platformDomain,
            platformSupportEmail: s.supportEmail,
            platformSupportPhone: s.supportPhone,
            platformCurrency: s.currency,
            platformFooterText: s.footerText,
            defaultTrialDays: s.defaultTrialDays,
            discount3Months: s.discount3,
            discount6Months: s.discount6,
            discount12Months: s.discount12,
            maintenanceMessageInput: s.maintenanceMessage,
        };
        Object.entries(map).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.value = val ?? "";
        });

        const checks = {
            toggleSelfRegistration: !!s.allowSelfRegistration,
            toggleGlobalAI: !!s.enableGlobalAI,
            toggleGlobalDelivery: !!s.enableGlobalDelivery,
            toggleAutoSuspend: !!s.autoSuspendOnExpiry,
            maintenanceModeToggle: !!s.maintenanceMode,
        };
        Object.entries(checks).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.checked = val;
        });

        // Sync common.js keys
        localStorage.setItem("platformName", s.platformName);
        localStorage.setItem("systemTitle", s.platformTagline);
        localStorage.setItem("currencySymbol", s.currency);
        localStorage.setItem("enableAICopilot", String(!!s.enableGlobalAI));
    }

    function populatePlanSelectors() {
        const plans = getPlans();
        const isAr = isArabic();

        const compPlanSelect = document.getElementById("compPlan");
        if (compPlanSelect) {
            const prev = compPlanSelect.value;
            compPlanSelect.innerHTML = plans
                .filter((p) => p.active !== false)
                .map(
                    (p) =>
                        `<option value="${p.id}">${isAr ? p.nameAr : p.nameEn} (${formatMoney(p.price)} / ${isAr ? "شهر" : "mo"})</option>`
                )
                .join("");
            if (prev && plans.some((p) => p.id === prev)) compPlanSelect.value = prev;
        }

        const filterSelect = document.getElementById("companyPlanFilter");
        if (filterSelect) {
            const prev = filterSelect.value || "all";
            filterSelect.innerHTML =
                `<option value="all">${isAr ? "كل الباقات" : "All Plans"}</option>` +
                plans.map((p) => `<option value="${p.id}">${isAr ? p.nameAr : p.nameEn}</option>`).join("");
            filterSelect.value = prev;
        }
    }

    // ─── Section Navigation ───────────────────────────────────────────────────
    window.showSection = function (sectionId, element) {
        document.querySelectorAll(".admin-section").forEach((sec) => {
            sec.style.display = "none";
        });
        const activeSection = document.getElementById(sectionId);
        if (activeSection) activeSection.style.display = "block";

        document.querySelectorAll(".sidebar .nav-menu li, .rx-topnav-links li").forEach((li) => li.classList.remove("active"));
        document.querySelectorAll(".admin-mobile-tabs a").forEach((a) => a.classList.remove("active"));
        document.querySelectorAll(`[data-section="${sectionId}"]`).forEach((el) => {
            if (el.closest(".admin-mobile-tabs")) el.classList.add("active");
            if (el.closest("li")) el.closest("li").classList.add("active");
        });
        if (element) {
            element.closest("li")?.classList.add("active");
            if (element.closest(".admin-mobile-tabs")) element.classList.add("active");
        }

        const isAr = isArabic();
        const titles = {
            companiesSection: isAr ? "إدارة الصيدليات والاشتراكات" : "Pharmacies & Subscriptions",
            plansSection: isAr ? "إدارة باقات المنصة والأسعار" : "Plans & Pricing",
            paymentsSection: isAr ? "المدفوعات وفواتير الاشتراكات" : "Billing & Payments",
            adminsSection: isAr ? "مدراء المنصة والصلاحيات" : "Platform Admins",
            settingsSection: isAr ? "هوية وإعدادات المنصة الشاملة" : "Platform Identity & Settings",
            auditSection: isAr ? "سجل نشاط وإجراءات المنصة" : "Platform Audit Log",
        };
        const titleEl = document.getElementById("adminPageTitle");
        if (titleEl) titleEl.innerText = titles[sectionId] || (isAr ? "الإدارة العامة" : "Platform Admin");

        if (sectionId === "plansSection") window.renderPlans();
        if (sectionId === "paymentsSection") window.renderPayments();
        if (sectionId === "adminsSection") window.renderAdmins();
        if (sectionId === "auditSection") window.renderAuditLogs();
    };

    // ─── 1. Companies / Pharmacies ────────────────────────────────────────────
    window.renderCompanies = function () {
        const list = getCompanies();
        const payments = getPayments();
        const tbody = document.getElementById("companiesTableBody");
        if (!tbody) return;

        const query = (document.getElementById("companySearchInput")?.value || "").trim().toLowerCase();
        const statusFilter = document.getElementById("companyStatusFilter")?.value || "all";
        const planFilter = document.getElementById("companyPlanFilter")?.value || "all";
        const isAr = isArabic();

        let activeCount = 0;
        let suspendedCount = 0;
        let monthlyMrr = 0;
        let paidPlanCount = 0;

        list.forEach((c) => {
            const plan = getPlanById(c.planId);
            if (c.status === "Active") {
                activeCount++;
                monthlyMrr += Number(plan.price || 0);
                if (Number(plan.price || 0) > 0) paidPlanCount++;
            } else {
                suspendedCount++;
            }
        });

        const totalCollected = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

        document.getElementById("statTotalCompanies").innerText = list.length;
        document.getElementById("statActiveCompanies").innerText = activeCount;
        document.getElementById("statSuspendedCompanies").innerText = suspendedCount;
        document.getElementById("statTotalRevenue").innerText = formatMoney(monthlyMrr);
        const breakdownEl = document.getElementById("statCompaniesBreakdown");
        if (breakdownEl) {
            breakdownEl.innerHTML = `<i class="fas fa-layer-group"></i> ${paidPlanCount} ${isAr ? "اشتراك مدفوع" : "Paid"} / ${list.length - paidPlanCount} ${isAr ? "تجريبي أو معطل" : "Trial/Inactive"}`;
        }
        const collectedEl = document.getElementById("statCollectedTotal");
        if (collectedEl) {
            collectedEl.innerText = `${isAr ? "إجمالي المحصل:" : "Total Collected:"} ${formatMoney(totalCollected)}`;
        }

        const filtered = list.filter((c) => {
            if (statusFilter !== "all" && c.status !== statusFilter) return false;
            if (planFilter !== "all" && c.planId !== planFilter) return false;
            if (!query) return true;
            return (
                (c.name || "").toLowerCase().includes(query) ||
                (c.owner || "").toLowerCase().includes(query) ||
                (c.phone || "").toLowerCase().includes(query) ||
                (c.slug || "").toLowerCase().includes(query) ||
                (c.id || "").toLowerCase().includes(query)
            );
        });

        tbody.innerHTML = "";
        if (filtered.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:1.5rem;">${isAr ? "لا توجد صيدليات مطابقة للبحث." : "No matching pharmacies found."}</td></tr>`;
            return;
        }

        const todayStr = new Date().toISOString().slice(0, 10);

        filtered.forEach((c) => {
            const isActive = c.status === "Active";
            const plan = getPlanById(c.planId);
            const planLabel = isAr ? plan.nameAr : plan.nameEn;
            const isFree = Number(plan.price || 0) === 0;
            const isExpired = c.expiry && c.expiry < todayStr;
            const linkUrl = buildPharmacyUrl(c.slug);

            const toggleBtn = isActive
                ? `<button class="qty-btn" style="width:auto;padding:4px 8px;font-size:0.72rem;background:rgba(239,68,68,0.1);color:var(--danger);border:1px solid rgba(239,68,68,0.2);" onclick="toggleCompanyStatus('${c.id}')" title="${isAr ? "تعطيل" : "Suspend"}"><i class="fas fa-ban"></i></button>`
                : `<button class="qty-btn" style="width:auto;padding:4px 8px;font-size:0.72rem;background:rgba(34,197,94,0.1);color:var(--success);border:1px solid rgba(34,197,94,0.2);" onclick="toggleCompanyStatus('${c.id}')" title="${isAr ? "تفعيل" : "Activate"}"><i class="fas fa-check-circle"></i></button>`;

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong style="font-family:monospace;color:var(--super-admin-primary);">${c.id}</strong></td>
                <td>
                    <strong>${c.name}</strong>
                    <div style="font-size:0.72rem;color:var(--text-muted);font-family:monospace;direction:ltr;text-align:${isAr ? "right" : "left"};">${linkUrl}</div>
                </td>
                <td>
                    <div>${c.owner}</div>
                    <div style="font-size:0.74rem;color:var(--text-muted);font-family:monospace;">${c.phone}</div>
                </td>
                <td>
                    <span class="badge-custom ${isFree ? "warning" : "success"}">${planLabel}</span>
                    <div style="font-size:0.7rem;color:var(--text-muted);margin-top:3px;">${c.maxBranches} ${isAr ? "فروع" : "branches"} • ${c.maxUsers} ${isAr ? "موظف" : "users"}</div>
                </td>
                <td style="font-family:monospace;font-weight:700;color:${isExpired ? "var(--danger)" : "var(--text-main)"};">${c.expiry}</td>
                <td>
                    <span class="badge-custom ${isActive ? "active-company" : "suspended"}">${isActive ? (isAr ? "نشط ومفعل" : "Active") : (isAr ? "معطل / موقوف" : "Suspended")}</span>
                </td>
                <td>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button class="qty-btn" style="width:auto;padding:4px 8px;font-size:0.72rem;background:var(--secondary);color:white;" onclick="showCompanyDetailsModal('${c.id}')" title="${isAr ? "تفاصيل" : "Details"}"><i class="fas fa-eye"></i></button>
                        <button class="qty-btn" style="width:auto;padding:4px 8px;font-size:0.72rem;background:#eab308;color:white;" onclick="openEditCompanyModal('${c.id}')" title="${isAr ? "تعديل" : "Edit"}"><i class="fas fa-edit"></i></button>
                        <button class="qty-btn" style="width:auto;padding:4px 8px;font-size:0.72rem;background:var(--super-admin-glow);color:var(--super-admin-primary);" onclick="showExtendSubModal('${c.id}')" title="${isAr ? "تمديد الاشتراك" : "Extend"}"><i class="fas fa-calendar-plus"></i></button>
                        ${toggleBtn}
                        <button class="qty-btn" onclick="deleteCompany('${c.id}')" title="${isAr ? "حذف" : "Delete"}"><i class="fas fa-trash-alt" style="color:var(--danger);"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    };

    window.onCompanyPlanChange = function () {
        const planId = document.getElementById("compPlan")?.value;
        const plan = getPlanById(planId);
        if (!plan) return;
        document.getElementById("compMaxBranches").value = plan.maxBranches || 1;
        document.getElementById("compMaxUsers").value = plan.maxUsers || 5;
    };

    window.showAddCompanyModal = function () {
        const isAr = isArabic();
        populatePlanSelectors();
        document.getElementById("addCompanyForm").reset();
        document.getElementById("editCompanyId").value = "";
        document.getElementById("companyModalTitle").innerHTML = `<i class="fas fa-building"></i> ${isAr ? "تسجيل صيدلية/شركة جديدة في المنصة" : "Register New Pharmacy"}`;
        document.getElementById("compSubmitBtn").textContent = isAr ? "إصدار التراخيص وتفعيل الحساب" : "Issue License & Activate";

        const settings = getSettings();
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + Number(settings.defaultTrialDays || 14));
        document.getElementById("compExpiry").value = expiryDate.toISOString().slice(0, 10);

        window.onCompanyPlanChange();
        document.getElementById("addCompanyModal").classList.add("active");
    };

    window.openEditCompanyModal = function (compId) {
        const c = getCompanies().find((item) => item.id === compId);
        if (!c) return;
        const isAr = isArabic();
        populatePlanSelectors();

        document.getElementById("editCompanyId").value = c.id;
        document.getElementById("companyModalTitle").innerHTML = `<i class="fas fa-edit"></i> ${isAr ? "تعديل بيانات الصيدلية" : "Edit Pharmacy"} (${c.name})`;
        document.getElementById("compSubmitBtn").textContent = isAr ? "حفظ تعديلات الصيدلية" : "Save Pharmacy Changes";

        document.getElementById("compName").value = c.name || "";
        document.getElementById("compSlug").value = c.slug || "";
        document.getElementById("compOwner").value = c.owner || "";
        document.getElementById("compPhone").value = c.phone || "";
        document.getElementById("compEmail").value = c.email || "";
        document.getElementById("compAddress").value = c.address || "";
        document.getElementById("compPlan").value = c.planId || "trial";
        document.getElementById("compExpiry").value = c.expiry || "";
        document.getElementById("compMaxBranches").value = c.maxBranches || 1;
        document.getElementById("compMaxUsers").value = c.maxUsers || 5;
        document.getElementById("compAdminUser").value = c.adminUser || "";
        document.getElementById("compAdminPass").value = "";
        document.getElementById("compNotes").value = c.notes || "";

        document.getElementById("addCompanyModal").classList.add("active");
    };

    window.showCompanyDetailsModal = function (compId) {
        const c = getCompanies().find((item) => item.id === compId);
        if (!c) return;
        const plan = getPlanById(c.planId);
        const isAr = isArabic();
        const payments = getPayments().filter((p) => p.companyId === c.id);
        const linkUrl = buildPharmacyUrl(c.slug);

        document.getElementById("companyDetailsBody").innerHTML = `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;background:var(--bg-app);padding:12px;border-radius:10px;border:1px solid var(--panel-border);">
                <div><span style="color:var(--text-muted);font-size:0.75rem;display:block;">${isAr ? "الكود" : "Code"}</span><strong>${c.id}</strong></div>
                <div><span style="color:var(--text-muted);font-size:0.75rem;display:block;">${isAr ? "الحالة" : "Status"}</span><span class="badge-custom ${c.status === "Active" ? "active-company" : "suspended"}">${c.status === "Active" ? (isAr ? "نشط" : "Active") : (isAr ? "معطل" : "Suspended")}</span></div>
                <div><span style="color:var(--text-muted);font-size:0.75rem;display:block;">${isAr ? "اسم الصيدلية" : "Name"}</span><strong>${c.name}</strong></div>
                <div><span style="color:var(--text-muted);font-size:0.75rem;display:block;">${isAr ? "الرابط الخاص" : "URL"}</span><strong style="font-family:monospace;">${linkUrl}</strong></div>
                <div><span style="color:var(--text-muted);font-size:0.75rem;display:block;">${isAr ? "المالك" : "Owner"}</span><strong>${c.owner}</strong></div>
                <div><span style="color:var(--text-muted);font-size:0.75rem;display:block;">${isAr ? "الهاتف / البريد" : "Contact"}</span><strong>${c.phone}${c.email ? " • " + c.email : ""}</strong></div>
                <div><span style="color:var(--text-muted);font-size:0.75rem;display:block;">${isAr ? "الباقة" : "Plan"}</span><strong>${isAr ? plan.nameAr : plan.nameEn} (${formatMoney(plan.price)}/${isAr ? "شهر" : "mo"})</strong></div>
                <div><span style="color:var(--text-muted);font-size:0.75rem;display:block;">${isAr ? "الحدود" : "Limits"}</span><strong>${c.maxBranches} ${isAr ? "فروع" : "branches"} / ${c.maxUsers} ${isAr ? "موظفين" : "users"}</strong></div>
                <div><span style="color:var(--text-muted);font-size:0.75rem;display:block;">${isAr ? "اسم دخول الأدمن" : "Admin User"}</span><strong style="font-family:monospace;">${c.adminUser || "-"}</strong></div>
                <div><span style="color:var(--text-muted);font-size:0.75rem;display:block;">${isAr ? "تاريخ الانتهاء" : "Expiry"}</span><strong style="font-family:monospace;">${c.expiry}</strong></div>
            </div>
            ${c.notes ? `<div style="background:var(--bg-app);padding:10px;border-radius:8px;border:1px dashed var(--panel-border);"><strong>${isAr ? "ملاحظات:" : "Notes:"}</strong> ${c.notes}</div>` : ""}
            <div>
                <strong style="display:block;margin-bottom:6px;">${isAr ? "سجل مدفوعات الصيدلية:" : "Payment History:"}</strong>
                ${
                    payments.length === 0
                        ? `<p style="color:var(--text-muted);margin:0;">${isAr ? "لا توجد مدفوعات مسجلة." : "No payments recorded."}</p>`
                        : `<ul style="margin:0;padding-inline-start:18px;line-height:1.8;">${payments
                              .map((p) => `<li><strong>${p.id}</strong> — ${p.description} — <span style="color:var(--success);font-weight:700;">${formatMoney(p.amount)}</span> (${p.date})</li>`)
                              .join("")}</ul>`
                }
            </div>
        `;
        document.getElementById("companyDetailsModal").classList.add("active");
    };

    window.toggleCompanyStatus = function (compId) {
        const list = getCompanies();
        const item = list.find((c) => c.id === compId);
        if (!item) return;
        const isAr = isArabic();

        item.status = item.status === "Active" ? "Suspended" : "Active";
        writeStore(STORAGE_KEYS.companies, list);
        addAuditLog(
            item.status === "Active" ? "تفعيل صيدلية" : "تعطيل صيدلية",
            `${item.name} (${item.id})`
        );
        window.showToast(
            item.status === "Suspended"
                ? `⚠️ ${isAr ? "تم إيقاف ترخيص صيدلية:" : "Suspended:"} ${item.name}`
                : `✅ ${isAr ? "تم إعادة تفعيل صيدلية:" : "Activated:"} ${item.name}`
        );
        window.renderCompanies();
    };

    window.deleteCompany = function (compId) {
        const isAr = isArabic();
        if (!confirm(isAr ? "هل أنت متأكد من حذف الصيدلية نهائياً؟" : "Delete this pharmacy permanently?")) return;
        const list = getCompanies();
        const target = list.find((c) => c.id === compId);
        writeStore(
            STORAGE_KEYS.companies,
            list.filter((c) => c.id !== compId)
        );
        if (target) {
            addAuditLog("حذف صيدلية", `تم حذف ${target.name} (${target.id})`);
            window.showToast(`🗑️ ${isAr ? "تمت إزالة الصيدلية:" : "Removed:"} ${target.name}`);
        }
        window.renderCompanies();
    };

    window.showExtendSubModal = function (compId) {
        const c = getCompanies().find((item) => item.id === compId);
        if (!c) return;
        const plan = getPlanById(c.planId);
        const isAr = isArabic();

        document.getElementById("extendCompId").value = c.id;
        document.getElementById("extendCompName").innerText = c.name;
        document.getElementById("extendCompPlanInfo").innerText = `${isAr ? plan.nameAr : plan.nameEn} — ${formatMoney(plan.price)} / ${isAr ? "شهر" : "mo"}`;

        const modal = document.getElementById("extendSubModal");
        modal.dataset.planId = c.planId;
        window.calculateRenewalPrice();
        modal.classList.add("active");
    };

    window.calculateRenewalPrice = function () {
        const modal = document.getElementById("extendSubModal");
        const plan = getPlanById(modal.dataset.planId);
        const months = parseInt(document.getElementById("extendDuration").value, 10) || 1;
        const settings = getSettings();
        const isAr = isArabic();

        const pricePerMonth = Number(plan?.price || 0);
        const subtotal = pricePerMonth * months;
        let discountPct = 0;
        if (months === 3) discountPct = Number(settings.discount3 || 0);
        else if (months === 6) discountPct = Number(settings.discount6 || 0);
        else if (months === 12) discountPct = Number(settings.discount12 || 0);

        const total = subtotal * (1 - discountPct / 100);
        document.getElementById("renewalCost").innerText = formatMoney(total);
        const hintEl = document.getElementById("renewalDiscountHint");
        if (hintEl) {
            hintEl.innerText = discountPct > 0
                ? `${isAr ? "يشمل خصم تجديد بنسبة" : "Includes renewal discount"} ${discountPct}%`
                : "";
        }
        return total;
    };

    // ─── 2. Plans Management ──────────────────────────────────────────────────
    window.renderPlans = function () {
        const container = document.getElementById("plansCardsContainer");
        if (!container) return;
        const plans = getPlans();
        const companies = getCompanies();
        const isAr = isArabic();

        container.innerHTML = plans
            .map((p) => {
                const subscribers = companies.filter((c) => c.planId === p.id).length;
                const feats = p.features || {};
                return `
                    <div class="plan-control-card">
                        <div style="display:flex;justify-content:space-between;align-items:center;">
                            <div>
                                <h4 style="margin:0;color:var(--text-main);font-size:1.05rem;">${isAr ? p.nameAr : p.nameEn}</h4>
                                <span style="font-size:0.72rem;color:var(--text-muted);">${isAr ? p.nameEn : p.nameAr}</span>
                            </div>
                            <span class="badge-custom ${p.active !== false ? "active-company" : "suspended"}">
                                ${p.active !== false ? (isAr ? "مفعلة" : "Active") : (isAr ? "مخفية" : "Hidden")}
                            </span>
                        </div>
                        <div style="font-size:1.6rem;font-weight:900;color:var(--super-admin-primary);font-family:var(--font-en);">
                            ${formatMoney(p.price)} <span style="font-size:0.75rem;color:var(--text-muted);font-weight:500;">/ ${isAr ? "شهرياً" : "month"}</span>
                        </div>
                        <p style="margin:0;font-size:0.78rem;color:var(--text-muted);min-height:34px;">${p.desc || ""}</p>
                        <div style="font-size:0.78rem;background:var(--bg-app);padding:10px;border-radius:8px;border:1px solid var(--panel-border);display:flex;flex-direction:column;gap:4px;">
                            <div><i class="fas fa-store" style="color:var(--super-admin-primary);width:18px;"></i> ${isAr ? "أقصى فروع:" : "Max Branches:"} <strong>${p.maxBranches}</strong></div>
                            <div><i class="fas fa-users" style="color:var(--super-admin-primary);width:18px;"></i> ${isAr ? "أقصى موظفين:" : "Max Users:"} <strong>${p.maxUsers}</strong></div>
                            <div><i class="fas fa-building" style="color:var(--super-admin-primary);width:18px;"></i> ${isAr ? "مشتركون حاليون:" : "Subscribers:"} <strong>${subscribers}</strong></div>
                            <div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap;">
                                ${feats.ai ? `<span class="badge-custom info" style="font-size:0.68rem;">AI</span>` : ""}
                                ${feats.delivery ? `<span class="badge-custom success" style="font-size:0.68rem;">Delivery</span>` : ""}
                                ${feats.reports ? `<span class="badge-custom info" style="font-size:0.68rem;">Reports</span>` : ""}
                                ${feats.customDomain ? `<span class="badge-custom warning" style="font-size:0.68rem;">Custom Domain</span>` : ""}
                            </div>
                        </div>
                        <div style="display:flex;gap:8px;margin-top:auto;padding-top:6px;">
                            <button class="btn-primary btn-super" style="flex:1;padding:7px;font-size:0.78rem;" onclick="openEditPlanModal('${p.id}')"><i class="fas fa-edit"></i> ${isAr ? "تعديل" : "Edit"}</button>
                            <button class="qty-btn" style="width:auto;padding:7px 10px;font-size:0.78rem;" onclick="togglePlanStatus('${p.id}')" title="${isAr ? "تفعيل/إخفاء" : "Toggle"}"><i class="fas ${p.active !== false ? "fa-eye-slash" : "fa-eye"}"></i></button>
                            ${p.id !== "trial" ? `<button class="qty-btn" style="width:auto;padding:7px 10px;" onclick="deletePlan('${p.id}')"><i class="fas fa-trash-alt" style="color:var(--danger);"></i></button>` : ""}
                        </div>
                    </div>
                `;
            })
            .join("");
    };

    window.showAddPlanModal = function () {
        const isAr = isArabic();
        document.getElementById("planForm").reset();
        document.getElementById("editPlanId").value = "";
        document.getElementById("planModalTitle").innerHTML = `<i class="fas fa-layer-group"></i> ${isAr ? "إضافة باقة اشتراك جديدة" : "Add New Plan"}`;
        document.getElementById("planModal").classList.add("active");
    };

    window.openEditPlanModal = function (planId) {
        const p = getPlans().find((item) => item.id === planId);
        if (!p) return;
        const isAr = isArabic();

        document.getElementById("editPlanId").value = p.id;
        document.getElementById("planModalTitle").innerHTML = `<i class="fas fa-edit"></i> ${isAr ? "تعديل الباقة:" : "Edit Plan:"} ${isAr ? p.nameAr : p.nameEn}`;
        document.getElementById("planNameAr").value = p.nameAr;
        document.getElementById("planNameEn").value = p.nameEn;
        document.getElementById("planPrice").value = p.price;
        document.getElementById("planMaxBranches").value = p.maxBranches;
        document.getElementById("planMaxUsers").value = p.maxUsers;
        document.getElementById("planDesc").value = p.desc || "";
        document.getElementById("planFeatAi").checked = !!p.features?.ai;
        document.getElementById("planFeatDelivery").checked = !!p.features?.delivery;
        document.getElementById("planFeatReports").checked = !!p.features?.reports;
        document.getElementById("planFeatCustomDomain").checked = !!p.features?.customDomain;

        document.getElementById("planModal").classList.add("active");
    };

    window.togglePlanStatus = function (planId) {
        const plans = getPlans();
        const p = plans.find((item) => item.id === planId);
        if (!p) return;
        p.active = p.active === false;
        writeStore(STORAGE_KEYS.plans, plans);
        populatePlanSelectors();
        window.renderPlans();
        addAuditLog("تغيير حالة باقة", `${p.nameAr}: ${p.active ? "مفعلة" : "مخفية"}`);
        window.showToast("✅ " + (isArabic() ? "تم تحديث حالة الباقة" : "Plan visibility updated"));
    };

    window.deletePlan = function (planId) {
        const isAr = isArabic();
        if (getCompanies().some((c) => c.planId === planId)) {
            window.showToast("⚠️ " + (isAr ? "لا يمكن حذف باقة مشترك عليها صيدليات حالياً!" : "Cannot delete a plan with active pharmacies!"));
            return;
        }
        if (!confirm(isAr ? "حذف هذه الباقة نهائياً؟" : "Delete this plan permanently?")) return;
        writeStore(
            STORAGE_KEYS.plans,
            getPlans().filter((p) => p.id !== planId)
        );
        populatePlanSelectors();
        window.renderPlans();
        addAuditLog("حذف باقة", `تم حذف الباقة ${planId}`);
        window.showToast("🗑️ " + (isAr ? "تم حذف الباقة" : "Plan deleted"));
    };

    // ─── 3. Payments & Invoices ───────────────────────────────────────────────
    function methodLabel(method) {
        const isAr = isArabic();
        const labels = {
            bank_transfer: isAr ? "تحويل بنكي" : "Bank Transfer",
            cash: isAr ? "نقدي" : "Cash",
            vodafone_cash: isAr ? "محفظة إلكترونية" : "Mobile Wallet",
            card: isAr ? "بطاقة" : "Card",
        };
        return labels[method] || method;
    }

    window.renderPayments = function () {
        const tbody = document.getElementById("paymentsTableBody");
        if (!tbody) return;
        const query = (document.getElementById("paymentSearchInput")?.value || "").trim().toLowerCase();
        const isAr = isArabic();

        const payments = getPayments().filter((p) => {
            if (!query) return true;
            return (
                (p.id || "").toLowerCase().includes(query) ||
                (p.companyName || "").toLowerCase().includes(query) ||
                (p.description || "").toLowerCase().includes(query)
            );
        });

        tbody.innerHTML = "";
        if (payments.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:1.5rem;">${isAr ? "لا توجد مدفوعات مسجلة." : "No payments recorded."}</td></tr>`;
            return;
        }

        payments.forEach((p) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong style="font-family:monospace;color:var(--super-admin-primary);">${p.id}</strong></td>
                <td><strong>${p.companyName}</strong></td>
                <td>${p.description}</td>
                <td style="font-family:var(--font-en);font-weight:800;color:var(--success);">${formatMoney(p.amount)}</td>
                <td><span class="badge-custom info">${methodLabel(p.method)}</span></td>
                <td style="font-family:monospace;">${p.date}</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="qty-btn" style="width:auto;padding:4px 8px;font-size:0.72rem;background:var(--secondary);color:white;" onclick="printPaymentReceipt('${p.id}')" title="${isAr ? "طباعة إيصال" : "Print Receipt"}"><i class="fas fa-print"></i></button>
                        <button class="qty-btn" onclick="deletePayment('${p.id}')" title="${isAr ? "حذف" : "Delete"}"><i class="fas fa-trash-alt" style="color:var(--danger);"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    };

    window.showRecordPaymentModal = function () {
        const select = document.getElementById("payCompanyId");
        const companies = getCompanies();
        if (select) {
            select.innerHTML = companies
                .map((c) => `<option value="${c.id}">${c.name} (${c.id})</option>`)
                .join("");
        }
        document.getElementById("paymentForm").reset();
        document.getElementById("paymentModal").classList.add("active");
    };

    window.deletePayment = function (payId) {
        const isAr = isArabic();
        if (!confirm(isAr ? "حذف سجل هذه الدفعة؟" : "Delete this payment record?")) return;
        writeStore(
            STORAGE_KEYS.payments,
            getPayments().filter((p) => p.id !== payId)
        );
        window.renderPayments();
        window.renderCompanies();
        addAuditLog("حذف فاتورة اشتراك", `تم حذف الفاتورة ${payId}`);
        window.showToast("🗑️ " + (isAr ? "تم حذف الدفعة" : "Payment removed"));
    };

    window.printPaymentReceipt = function (payId) {
        const p = getPayments().find((item) => item.id === payId);
        if (!p) return;
        const s = getSettings();
        const isAr = isArabic();
        const win = window.open("", "_blank");
        if (!win) return;
        win.document.write(`
            <html dir="${isAr ? "rtl" : "ltr"}">
            <head><title>${p.id}</title>
            <style>body{font-family:Segoe UI,Tahoma,sans-serif;padding:30px;max-width:540px;margin:auto;color:#0f172a} .box{border:1px solid #cbd5e1;border-radius:12px;padding:20px} h2{color:#3b82f6;margin-top:0}</style>
            </head>
            <body onload="window.print();">
                <div class="box">
                    <h2>${s.platformName} — ${isAr ? "إيصال سداد اشتراك" : "Subscription Receipt"}</h2>
                    <p><strong>${isAr ? "رقم الإيصال:" : "Receipt #:"}</strong> ${p.id}</p>
                    <p><strong>${isAr ? "الصيدلية:" : "Pharmacy:"}</strong> ${p.companyName}</p>
                    <p><strong>${isAr ? "البيان:" : "Details:"}</strong> ${p.description}</p>
                    <p><strong>${isAr ? "المبلغ المدفوع:" : "Amount:"}</strong> ${formatMoney(p.amount)}</p>
                    <p><strong>${isAr ? "طريقة الدفع:" : "Method:"}</strong> ${methodLabel(p.method)}</p>
                    <p><strong>${isAr ? "التاريخ:" : "Date:"}</strong> ${p.date}</p>
                    <hr><small>${s.supportEmail} | ${s.supportPhone}</small>
                </div>
            </body>
            </html>
        `);
        win.document.close();
    };

    // ─── 4. Platform Admins & Permissions ─────────────────────────────────────
    window.renderAdmins = function () {
        const list = getAdmins();
        const tbody = document.getElementById("adminsTableBody");
        if (!tbody) return;
        const isAr = isArabic();

        tbody.innerHTML = list
            .map((a) => {
                const isActive = a.status !== "Suspended";
                const permsCount = Array.isArray(a.permissions) ? a.permissions.length : 0;
                return `
                    <tr>
                        <td><strong style="font-family:monospace;color:var(--super-admin-primary);">${a.id}</strong></td>
                        <td><strong>${a.name}</strong></td>
                        <td style="font-family:monospace;">${a.username}</td>
                        <td style="font-family:monospace;">${a.email}</td>
                        <td>
                            <span class="badge-custom info">${a.role}</span>
                            <div style="font-size:0.7rem;color:var(--text-muted);margin-top:2px;">${permsCount} ${isAr ? "صلاحيات مفعلة" : "permissions"}</div>
                        </td>
                        <td>
                            <span class="badge-custom ${isActive ? "active-company" : "suspended"}">${isActive ? (isAr ? "نشط" : "Active") : (isAr ? "موقوف" : "Suspended")}</span>
                        </td>
                        <td>
                            <div style="display:flex;gap:6px;">
                                <button class="qty-btn" style="width:auto;padding:4px 8px;font-size:0.72rem;background:#eab308;color:white;" onclick="openEditAdminModal('${a.id}')"><i class="fas fa-edit"></i></button>
                                <button class="qty-btn" style="width:auto;padding:4px 8px;font-size:0.72rem;" onclick="toggleAdminStatus('${a.id}')" ${a.id === "ADM-001" ? "disabled" : ""}><i class="fas ${isActive ? "fa-user-slash" : "fa-user-check"}"></i></button>
                                <button class="qty-btn" onclick="deleteAdmin('${a.id}')" ${a.id === "ADM-001" ? "disabled" : ""}><i class="fas fa-trash-alt" style="color:var(--danger);"></i></button>
                            </div>
                        </td>
                    </tr>
                `;
            })
            .join("");
    };

    window.showAddAdminModal = function () {
        const isAr = isArabic();
        document.getElementById("addAdminForm").reset();
        document.getElementById("editAdminId").value = "";
        document.getElementById("adminModalTitle").innerHTML = `<i class="fas fa-user-plus"></i> ${isAr ? "تسجيل مدير عام للمنصة" : "Register Platform Admin"}`;
        document.getElementById("adminSubmitBtn").textContent = isAr ? "إضافة وحفظ صلاحيات المدير" : "Create Admin Account";
        document.querySelectorAll(".adm-perm-check").forEach((cb) => (cb.checked = true));
        document.getElementById("addAdminModal").classList.add("active");
    };

    window.openEditAdminModal = function (admId) {
        const a = getAdmins().find((item) => item.id === admId);
        if (!a) return;
        const isAr = isArabic();

        document.getElementById("editAdminId").value = a.id;
        document.getElementById("adminModalTitle").innerHTML = `<i class="fas fa-edit"></i> ${isAr ? "تعديل صلاحيات المدير:" : "Edit Admin:"} ${a.name}`;
        document.getElementById("adminSubmitBtn").textContent = isAr ? "حفظ تعديلات المدير" : "Save Admin Changes";
        document.getElementById("admName").value = a.name;
        document.getElementById("admUsername").value = a.username;
        document.getElementById("admEmail").value = a.email;
        document.getElementById("admRole").value = a.role || "Super Admin";
        document.getElementById("admPassword").value = "";

        const perms = a.permissions || [];
        document.querySelectorAll(".adm-perm-check").forEach((cb) => {
            cb.checked = perms.includes(cb.value);
        });

        document.getElementById("addAdminModal").classList.add("active");
    };

    window.toggleAdminStatus = function (admId) {
        if (admId === "ADM-001") return;
        const list = getAdmins();
        const a = list.find((item) => item.id === admId);
        if (!a) return;
        a.status = a.status === "Suspended" ? "Active" : "Suspended";
        writeStore(STORAGE_KEYS.admins, list);
        addAuditLog("تغيير حالة مدير منصة", `${a.name}: ${a.status}`);
        window.renderAdmins();
        window.showToast("✅ " + (isArabic() ? "تم تحديث حالة المدير" : "Admin status updated"));
    };

    window.deleteAdmin = function (admId) {
        const isAr = isArabic();
        if (admId === "ADM-001") {
            alert(isAr ? "لا يمكن حذف حساب المسؤول الرئيسي للمنصة!" : "Cannot delete the root platform admin!");
            return;
        }
        if (!confirm(isAr ? "هل أنت متأكد من إزالة هذا المدير؟" : "Remove this platform admin?")) return;
        const target = getAdmins().find((a) => a.id === admId);
        writeStore(
            STORAGE_KEYS.admins,
            getAdmins().filter((a) => a.id !== admId)
        );
        if (target) addAuditLog("حذف مدير منصة", target.name);
        window.showToast("🗑️ " + (isArabic() ? "تمت إزالة حساب مدير المنصة" : "Platform admin removed"));
        window.renderAdmins();
    };

    // ─── 5. Platform Settings, Branding, Backups ──────────────────────────────
    window.handlePlatformLogoUpload = function (input) {
        if (!input.files || !input.files[0]) return;
        const reader = new FileReader();
        reader.onload = function (e) {
            const s = getSettings();
            s.logo = e.target.result;
            writeStore(STORAGE_KEYS.settings, s);
            applySettingsToUI();
            window.showToast("✅ " + (isArabic() ? "تم تحديث لوجو المنصة" : "Platform logo updated"));
        };
        reader.readAsDataURL(input.files[0]);
    };

    window.clearPlatformLogo = function () {
        const s = getSettings();
        s.logo = "";
        writeStore(STORAGE_KEYS.settings, s);
        const fileEl = document.getElementById("platformLogoFile");
        if (fileEl) fileEl.value = "";
        applySettingsToUI();
        window.showToast("🗑️ " + (isArabic() ? "تمت إزالة اللوجو المخصص" : "Custom logo cleared"));
    };

    window.savePlatformSettings = function () {
        const prev = getSettings();
        const next = {
            ...prev,
            platformName: document.getElementById("platformName")?.value.trim() || "RxFlow",
            platformNameEn: document.getElementById("platformNameEn")?.value.trim() || "RxFlow Pharmacy Cloud",
            platformTagline: document.getElementById("platformTagline")?.value.trim() || "منصة الصيدلية الذكية",
            platformDomain: document.getElementById("platformDomain")?.value.trim() || "https://rxflow.com",
            supportEmail: document.getElementById("platformSupportEmail")?.value.trim() || "support@rxflow.com",
            supportPhone: document.getElementById("platformSupportPhone")?.value.trim() || "",
            currency: document.getElementById("platformCurrency")?.value || "ج.م",
            footerText: document.getElementById("platformFooterText")?.value.trim() || "",
            defaultTrialDays: Number(document.getElementById("defaultTrialDays")?.value || 14),
            discount3: Number(document.getElementById("discount3Months")?.value || 0),
            discount6: Number(document.getElementById("discount6Months")?.value || 0),
            discount12: Number(document.getElementById("discount12Months")?.value || 0),
            allowSelfRegistration: !!document.getElementById("toggleSelfRegistration")?.checked,
            enableGlobalAI: !!document.getElementById("toggleGlobalAI")?.checked,
            enableGlobalDelivery: !!document.getElementById("toggleGlobalDelivery")?.checked,
            autoSuspendOnExpiry: !!document.getElementById("toggleAutoSuspend")?.checked,
            maintenanceMode: !!document.getElementById("maintenanceModeToggle")?.checked,
            maintenanceMessage: document.getElementById("maintenanceMessageInput")?.value.trim() || prev.maintenanceMessage,
        };

        writeStore(STORAGE_KEYS.settings, next);
        applySettingsToUI();
        window.renderCompanies();
        window.renderPlans();
        addAuditLog("تحديث إعدادات المنصة", `تم تحديث هوية وإعدادات ${next.platformName} (صيانة: ${next.maintenanceMode ? "نعم" : "لا"})`);

        window.showToast("✅ " + (isArabic() ? "تم حفظ وتطبيق جميع إعدادات المنصة!" : "All platform settings saved and applied!"));
    };

    window.disableMaintenanceQuick = function () {
        const s = getSettings();
        s.maintenanceMode = false;
        writeStore(STORAGE_KEYS.settings, s);
        applySettingsToUI();
        addAuditLog("إيقاف وضع الصيانة", "تم تعطيل وضع الصيانة العام للمنصة");
        window.showToast("✅ " + (isArabic() ? "تم إيقاف وضع الصيانة" : "Maintenance mode disabled"));
    };

    window.exportPlatformBackup = function () {
        const payload = {
            exportedAt: new Date().toISOString(),
            companies: getCompanies(),
            plans: getPlans(),
            payments: getPayments(),
            admins: getAdmins(),
            settings: getSettings(),
            auditLogs: readStore(STORAGE_KEYS.audit, []),
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `rxflow_platform_backup_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        addAuditLog("تصدير نسخة احتياطية", "تم تنزيل ملف JSON لبيانات المنصة بالكامل");
        window.showToast("✅ " + (isArabic() ? "تم تحميل ملف النسخة الاحتياطية بنجاح" : "Backup file downloaded"));
    };

    window.importPlatformBackup = function (input) {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (e) {
            try {
                const data = JSON.parse(e.target.result);
                if (Array.isArray(data.plans)) writeStore(STORAGE_KEYS.plans, data.plans);
                if (Array.isArray(data.companies)) writeStore(STORAGE_KEYS.companies, data.companies);
                if (Array.isArray(data.payments)) writeStore(STORAGE_KEYS.payments, data.payments);
                if (Array.isArray(data.admins)) writeStore(STORAGE_KEYS.admins, data.admins);
                if (data.settings && typeof data.settings === "object") writeStore(STORAGE_KEYS.settings, data.settings);
                if (Array.isArray(data.auditLogs)) writeStore(STORAGE_KEYS.audit, data.auditLogs);

                populatePlanSelectors();
                applySettingsToUI();
                window.renderCompanies();
                window.renderPlans();
                window.renderPayments();
                window.renderAdmins();
                addAuditLog("استيراد نسخة احتياطية", `تم استعادة بيانات المنصة من الملف ${file.name}`);
                window.showToast("✅ " + (isArabic() ? "تمت استعادة النسخة الاحتياطية بنجاح" : "Backup restored successfully"));
            } catch (err) {
                window.showToast("⚠️ " + (isArabic() ? "ملف النسخة الاحتياطية غير صالح!" : "Invalid backup file!"));
            }
            input.value = "";
        };
        reader.readAsText(file);
    };

    window.resetPlatformData = function () {
        const isAr = isArabic();
        if (!confirm(isAr ? "سيتم مسح تعديلات لوحة الإدارة وإعادتها للحالة الافتراضية، هل أنت متأكد؟" : "Reset admin panel data to defaults?")) return;
        Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
        ensureInitialized();
        populatePlanSelectors();
        applySettingsToUI();
        window.renderCompanies();
        window.renderPlans();
        window.renderPayments();
        window.renderAdmins();
        window.renderAuditLogs();
        window.showToast("🔄 " + (isArabic() ? "تمت إعادة ضبط بيانات لوحة الإدارة" : "Admin panel reset complete"));
    };

    // ─── 6. Audit Log ─────────────────────────────────────────────────────────
    window.renderAuditLogs = function () {
        const tbody = document.getElementById("auditTableBody");
        if (!tbody) return;
        const query = (document.getElementById("auditSearchInput")?.value || "").trim().toLowerCase();
        const isAr = isArabic();
        const logs = readStore(STORAGE_KEYS.audit, []).filter((l) => {
            if (!query) return true;
            return (
                (l.action || "").toLowerCase().includes(query) ||
                (l.details || "").toLowerCase().includes(query) ||
                (l.actor || "").toLowerCase().includes(query)
            );
        });

        if (logs.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:1.5rem;">${isAr ? "لا توجد أحداث مسجلة." : "No audit logs."}</td></tr>`;
            return;
        }

        tbody.innerHTML = logs
            .map(
                (l) => `
                <tr>
                    <td style="font-family:monospace;font-size:0.78rem;color:var(--text-muted);white-space:nowrap;">${l.time}</td>
                    <td><span class="badge-custom info">${l.action}</span></td>
                    <td>${l.details}</td>
                    <td><strong>${l.actor}</strong></td>
                </tr>
            `
            )
            .join("");
    };

    window.clearAuditLogs = function () {
        if (!confirm(isArabic() ? "تفريغ سجل نشاط المنصة بالكامل؟" : "Clear all audit logs?")) return;
        writeStore(STORAGE_KEYS.audit, []);
        window.renderAuditLogs();
        window.showToast("🗑️ " + (isArabic() ? "تم تفريغ سجل النشاط" : "Audit log cleared"));
    };

    // ─── Theme & Modals ───────────────────────────────────────────────────────
    window.toggleTheme = function () {
        const isDark = document.body.classList.toggle("dark");
        document.documentElement.classList.toggle("dark", isDark);
        localStorage.setItem("theme", isDark ? "dark" : "light");

        const themeBtn = document.getElementById("themeToggleBtn");
        if (themeBtn) {
            themeBtn.querySelector("i").className = isDark ? "theme-toggle-icon fas fa-sun" : "theme-toggle-icon fas fa-moon";
        }
    };

    window.closeModal = function (id) {
        document.getElementById(id)?.classList.remove("active");
    };

    // ─── Form Bindings & Init ─────────────────────────────────────────────────
    document.addEventListener("DOMContentLoaded", function () {
        ensureInitialized();
        autoCheckExpiredCompanies();
        populatePlanSelectors();
        applySettingsToUI();

        const isDark = localStorage.getItem("theme") === "dark";
        const themeBtn = document.getElementById("themeToggleBtn");
        if (themeBtn) {
            themeBtn.querySelector("i").className = isDark ? "theme-toggle-icon fas fa-sun" : "theme-toggle-icon fas fa-moon";
        }

        window.renderCompanies();
        window.renderPlans();
        window.renderPayments();
        window.renderAdmins();
        window.renderAuditLogs();

        // Add / Edit Company Form
        document.getElementById("addCompanyForm")?.addEventListener("submit", function (e) {
            e.preventDefault();
            const isAr = isArabic();
            const editId = document.getElementById("editCompanyId").value;
            const name = document.getElementById("compName").value.trim();
            const slug = document.getElementById("compSlug").value.trim().toLowerCase().replace(/[^a-z0-9\-]/g, "");
            const owner = document.getElementById("compOwner").value.trim();
            const phone = document.getElementById("compPhone").value.trim();
            const email = document.getElementById("compEmail").value.trim();
            const address = document.getElementById("compAddress").value.trim();
            const planId = document.getElementById("compPlan").value;
            const expiry = document.getElementById("compExpiry").value;
            const maxBranches = Number(document.getElementById("compMaxBranches").value || 1);
            const maxUsers = Number(document.getElementById("compMaxUsers").value || 5);
            const adminUser = document.getElementById("compAdminUser").value.trim();
            const notes = document.getElementById("compNotes").value.trim();

            const list = getCompanies();
            if (list.some((c) => c.slug === slug && c.id !== editId)) {
                window.showToast("⚠️ " + (isAr ? "هذا الرابط (Slug) مستخدم لصيدلية أخرى!" : "This slug is already taken!"));
                return;
            }

            if (editId) {
                const idx = list.findIndex((c) => c.id === editId);
                if (idx > -1) {
                    list[idx] = {
                        ...list[idx],
                        name,
                        slug,
                        owner,
                        phone,
                        email,
                        address,
                        planId,
                        maxBranches,
                        maxUsers,
                        adminUser: adminUser || list[idx].adminUser,
                        expiry,
                        notes,
                    };
                    writeStore(STORAGE_KEYS.companies, list);
                    addAuditLog("تعديل بيانات صيدلية", `تم تعديل ${name} (${editId})`);
                    window.showToast(`✅ ${isAr ? "تم تحديث بيانات الصيدلية:" : "Updated:"} ${name}`);
                }
            } else {
                const newComp = {
                    id: "CMP-" + Math.floor(1000 + Math.random() * 9000),
                    name,
                    slug,
                    owner,
                    phone,
                    email,
                    address,
                    planId,
                    maxBranches,
                    maxUsers,
                    adminUser: adminUser || `admin_${slug}`,
                    expiry,
                    status: "Active",
                    notes,
                };
                list.unshift(newComp);
                writeStore(STORAGE_KEYS.companies, list);

                const plan = getPlanById(planId);
                if (Number(plan?.price || 0) > 0) {
                    const payments = getPayments();
                    payments.unshift({
                        id: "SUB-" + Math.floor(1000 + Math.random() * 9000),
                        companyId: newComp.id,
                        companyName: name,
                        description: `${isAr ? "تفعيل باقة" : "Activate"} ${isAr ? plan.nameAr : plan.nameEn}`,
                        amount: Number(plan.price),
                        method: "cash",
                        date: new Date().toISOString().slice(0, 10),
                    });
                    writeStore(STORAGE_KEYS.payments, payments);
                }

                addAuditLog("تسجيل صيدلية جديدة", `${name} (${slug}) — ${isAr ? plan.nameAr : plan.nameEn}`);
                window.showToast(`✅ ${isAr ? "تم ترخيص وتفعيل صيدلية:" : "Activated:"} ${name}`);
            }

            this.reset();
            window.closeModal("addCompanyModal");
            window.renderCompanies();
            window.renderPayments();
        });

        // Extend Subscription Form
        document.getElementById("extendSubForm")?.addEventListener("submit", function (e) {
            e.preventDefault();
            const isAr = isArabic();
            const compId = document.getElementById("extendCompId").value;
            const durationMonths = parseInt(document.getElementById("extendDuration").value, 10);
            const method = document.getElementById("extendPaymentMethod").value;
            const totalPaid = window.calculateRenewalPrice();

            const list = getCompanies();
            const comp = list.find((c) => c.id === compId);
            if (!comp) return;

            const currentExpiry = new Date(comp.expiry || new Date());
            const baseDate = currentExpiry > new Date() ? currentExpiry : new Date();
            baseDate.setMonth(baseDate.getMonth() + durationMonths);
            comp.expiry = baseDate.toISOString().slice(0, 10);
            comp.status = "Active";
            writeStore(STORAGE_KEYS.companies, list);

            const plan = getPlanById(comp.planId);
            const payments = getPayments();
            payments.unshift({
                id: "SUB-" + Math.floor(1000 + Math.random() * 9000),
                companyId: comp.id,
                companyName: comp.name,
                description: `${isAr ? "تجديد" : "Renew"} ${isAr ? plan.nameAr : plan.nameEn} (${durationMonths} ${isAr ? "شهر" : "mo"})`,
                amount: totalPaid,
                method,
                date: new Date().toISOString().slice(0, 10),
            });
            writeStore(STORAGE_KEYS.payments, payments);

            addAuditLog("تجديد اشتراك", `${comp.name} لمدة ${durationMonths} شهر بمبلغ ${formatMoney(totalPaid)}`);
            window.showToast(`✅ ${isAr ? "تم تجديد ترخيص" : "Renewed"} ${comp.name}`);
            window.closeModal("extendSubModal");
            window.renderCompanies();
            window.renderPayments();
        });

        // Plan Form
        document.getElementById("planForm")?.addEventListener("submit", function (e) {
            e.preventDefault();
            const isAr = isArabic();
            const editId = document.getElementById("editPlanId").value;
            const nameAr = document.getElementById("planNameAr").value.trim();
            const nameEn = document.getElementById("planNameEn").value.trim();
            const price = Number(document.getElementById("planPrice").value || 0);
            const maxBranches = Number(document.getElementById("planMaxBranches").value || 1);
            const maxUsers = Number(document.getElementById("planMaxUsers").value || 5);
            const desc = document.getElementById("planDesc").value.trim();
            const features = {
                ai: !!document.getElementById("planFeatAi").checked,
                delivery: !!document.getElementById("planFeatDelivery").checked,
                reports: !!document.getElementById("planFeatReports").checked,
                customDomain: !!document.getElementById("planFeatCustomDomain").checked,
            };

            const plans = getPlans();
            if (editId) {
                const idx = plans.findIndex((p) => p.id === editId);
                if (idx > -1) {
                    plans[idx] = { ...plans[idx], nameAr, nameEn, price, maxBranches, maxUsers, desc, features };
                }
                addAuditLog("تعديل باقة", `${nameAr} (${formatMoney(price)})`);
            } else {
                const id = nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "_") + "_" + Math.floor(10 + Math.random() * 90);
                plans.push({ id, nameAr, nameEn, price, maxBranches, maxUsers, desc, features, active: true });
                addAuditLog("إضافة باقة جديدة", `${nameAr} (${formatMoney(price)})`);
            }

            writeStore(STORAGE_KEYS.plans, plans);
            populatePlanSelectors();
            window.renderPlans();
            window.renderCompanies();
            window.closeModal("planModal");
            window.showToast("✅ " + (isAr ? "تم حفظ الباقة بنجاح" : "Plan saved successfully"));
        });

        // Record Payment Form
        document.getElementById("paymentForm")?.addEventListener("submit", function (e) {
            e.preventDefault();
            const isAr = isArabic();
            const companyId = document.getElementById("payCompanyId").value;
            const comp = getCompanies().find((c) => c.id === companyId);
            const amount = Number(document.getElementById("payAmount").value || 0);
            const method = document.getElementById("payMethod").value;
            const notes = document.getElementById("payNotes").value.trim();

            const payments = getPayments();
            const payId = "SUB-" + Math.floor(1000 + Math.random() * 9000);
            payments.unshift({
                id: payId,
                companyId,
                companyName: comp ? comp.name : companyId,
                description: notes,
                amount,
                method,
                date: new Date().toISOString().slice(0, 10),
            });
            writeStore(STORAGE_KEYS.payments, payments);

            addAuditLog("تسجيل دفعة مالية", `${payId} — ${comp ? comp.name : companyId}: ${formatMoney(amount)}`);
            window.closeModal("paymentModal");
            window.renderPayments();
            window.renderCompanies();
            window.showToast("✅ " + (isAr ? "تم تسجيل الدفعة وإصدار الإيصال" : "Payment recorded"));
        });

        // Add / Edit Admin Form
        document.getElementById("addAdminForm")?.addEventListener("submit", function (e) {
            e.preventDefault();
            const isAr = isArabic();
            const editId = document.getElementById("editAdminId").value;
            const name = document.getElementById("admName").value.trim();
            const username = document.getElementById("admUsername").value.trim();
            const email = document.getElementById("admEmail").value.trim();
            const role = document.getElementById("admRole").value;
            const permissions = Array.from(document.querySelectorAll(".adm-perm-check:checked")).map((cb) => cb.value);

            const list = getAdmins();
            if (editId) {
                const idx = list.findIndex((a) => a.id === editId);
                if (idx > -1) {
                    list[idx] = { ...list[idx], name, username, email, role, permissions };
                }
                addAuditLog("تعديل مدير منصة", `${name} (${role})`);
                window.showToast(`✅ ${isAr ? "تم تحديث بيانات المدير:" : "Updated admin:"} ${name}`);
            } else {
                list.push({
                    id: "ADM-" + Math.floor(100 + Math.random() * 900),
                    name,
                    username,
                    email,
                    role,
                    status: "Active",
                    permissions,
                });
                addAuditLog("إضافة مدير منصة", `${name} (${role})`);
                window.showToast(`✅ ${isAr ? "تم إضافة المدير:" : "Added admin:"} ${name}`);
            }

            writeStore(STORAGE_KEYS.admins, list);
            this.reset();
            window.closeModal("addAdminModal");
            window.renderAdmins();
        });
    });
})();
