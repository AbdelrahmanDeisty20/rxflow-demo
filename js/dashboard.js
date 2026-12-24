// ==========================================================================
// RxFlow PHARMACY - Dashboard Logic (dashboard.js)
// ==========================================================================

let activeRxFilter = "all";

function isDashAr() {
    return document.documentElement.lang === "ar" || window.currentSystemLang === "ar";
}

window.switchDashRadarTab = function (tab) {
    const lowPanel = document.getElementById("dashRadarLowPanel");
    const expPanel = document.getElementById("dashRadarExpPanel");
    const btnLow = document.getElementById("btnRadarLow");
    const btnExp = document.getElementById("btnRadarExp");
    if (!lowPanel || !expPanel) return;

    const showExp = tab === "exp";
    lowPanel.style.display = showExp ? "none" : "block";
    expPanel.style.display = showExp ? "block" : "none";
    if (btnLow) btnLow.classList.toggle("active", !showExp);
    if (btnExp) btnExp.classList.toggle("active", showExp);
};

function getFilteredSales() {
    const isAdmin = window.currentUser && (window.currentUser.role === 'admin' || window.currentUser.role === 'super_admin');
    return isAdmin 
        ? (window.salesHistory || []) 
        : (window.salesHistory || []).filter(s => s.user === window.currentUser?.name);
}

function getTodaySalesTotal() {
    const liveSum = getFilteredSales().reduce((acc, sale) => {
        if (sale.returned === true) return acc;
        return acc + (sale.customerPays ?? sale.total ?? 0);
    }, 0);
    return liveSum + 2800.75;
}

function getRxMedicationText(rx, isAr) {
    if (!rx) return "-";
    if (rx.medication) return rx.medication;
    if (Array.isArray(rx.items) && rx.items.length > 0) {
        return rx.items.map(i => i && i.name).filter(Boolean).join(" · ");
    }
    return isAr ? "غير محدد" : "Unspecified";
}


document.addEventListener("DOMContentLoaded", function() {
    // Check permission
    if (!window.checkPagePermission("dashboard")) return;

    // Load initial data
    initDashboard();

    // Bind Prescription Form Submission
    const addRxForm = document.getElementById("addPrescriptionForm");
    if (addRxForm) {
        addRxForm.addEventListener("submit", function(e) {
            e.preventDefault();
            
            // Check authorization to add prescription
            if (window.currentUser && window.currentUser.role !== "admin") {
                const perms = window.rolePermissions[window.currentUser.role]?.dashboard;
                if (perms && perms.add === false) {
                    alert("⚠️ ليس لديك صلاحية لإضافة روشتة جديدة!");
                    return;
                }
            }

            const patient = document.getElementById("rxPatientName").value.trim();
            const medication = document.getElementById("rxMedName").value.trim();
            const status = document.getElementById("rxStatus").value;
            const rxId = "RX-" + Math.floor(10000 + Math.random() * 90000);

            const newRx = {
                id: rxId,
                patient: patient,
                medication: medication,
                status: status,
                time: "الآن"
            };

            window.prescriptions.unshift(newRx);
            window.saveState();

            window.showToast(`تم تسجيل الروشتة ${rxId} بنجاح!`);
            window.logActivity("إضافة روشتة", `تم تسجيل روشتة طبية جديدة باسم المريض ${patient}`);

            // Reset and close
            addRxForm.reset();
            document.getElementById("addPrescriptionModal").classList.remove("active");

            // Re-render
            initDashboard();
        });
    }
});

function initDashboard() {
    try {
        renderMockupDashboard();
    } catch (e) {
        console.error("Error in renderMockupDashboard:", e);
    }
    try {
        renderAnalyticsChart();
    } catch (e) {
        console.error("Error in renderAnalyticsChart:", e);
    }
    try {
        renderFigmaDailyBarChart();
        renderFigmaTopMedsPieChart();
    } catch (e) {
        console.error("Error in Figma charts:", e);
    }
    try {
        renderOperationalSummary();
    } catch (e) {
        console.error("Error in renderOperationalSummary:", e);
    }
    try {
        renderNewDashboardWidgets();
    } catch (e) {
        console.error("Error in renderNewDashboardWidgets:", e);
    }
    try {
        initDynamicGreetings();
    } catch (e) {
        console.error("Error in initDynamicGreetings:", e);
    }
}

function renderMockupDashboard() {
    const isAr = isDashAr();
    // 1. Low Stock Items Widget
    const lowStockContainer = document.getElementById("dashboardLowStockItems");
    if (lowStockContainer) {
        const shortages = (window.products || []).filter(p => p && p.boxQty <= p.minStock);
        const lowStockCountEl = document.getElementById("dashboardLowStockCount");
        if (lowStockCountEl) {
            lowStockCountEl.innerText = shortages.length;
        }
        const lowStockInlineEl = document.getElementById("dashboardLowStockCountInline");
        if (lowStockInlineEl) {
            lowStockInlineEl.innerText = shortages.length;
        }
        const kpiLowBadge = document.getElementById("dashKpiLowStockBadge");
        if (kpiLowBadge) {
            kpiLowBadge.innerText = `${shortages.length} ${isAr ? "نواقص" : "short"}`;
            kpiLowBadge.className = `badge-custom ${shortages.length > 0 ? "danger" : "success"}`;
        }

        if (shortages.length === 0) {
            lowStockContainer.innerHTML = `<div style="text-align: center; color: var(--success); font-size: 0.76rem; padding: 12px; background: var(--bg-app); border-radius: 10px; border: 1px dashed var(--panel-border);">${isAr ? "المخزون مستقر حالياً — لا توجد نواقص حرجة." : "Inventory levels are healthy — no critical shortages."}</div>`;
        } else {
            lowStockContainer.innerHTML = shortages.slice(0, 3).map(p => {
                const scName = p.scientificName ? p.scientificName.split(" + ")[0] : (p.tradeName || "");
                return `
                    <div style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-app); padding: 9px 12px; border-radius: 10px; border: 1px solid var(--panel-border);">
                        <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
                            <i class="fas fa-pills" style="color: var(--primary);"></i>
                            <span style="font-weight: 700; color: var(--text-main); font-size: 0.82rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${scName}</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
                            <span style="font-size: 0.74rem; color: var(--text-muted); font-family: var(--font-en); font-weight: 600;">${p.boxQty}/${p.minStock * 2}</span>
                            <span class="badge-custom danger" style="padding: 2px 7px; font-size: 0.66rem; border-radius: 6px;">${isAr ? "حرج" : "Low"}</span>
                        </div>
                    </div>
                `;
            }).join("");
        }
    }

    // 2. Today's Prescriptions Widget
    const prescList = document.getElementById("dashboardPrescriptionList");
    if (prescList) {
        prescList.innerHTML = (window.prescriptions || []).slice(0, 3).map(rx => {
            let badgeClass = "info";
            if (rx.status === "Filled") badgeClass = "success";
            else if (rx.status === "Pending") badgeClass = "warning";
            else if (rx.status === "Rejected") badgeClass = "danger";

            const patientName = rx.patient || (isAr ? "مريض مجهول" : "Unknown Patient");
            const initials = patientName.split(" ").map(n => n ? n[0] : "").join("");
            const statusText = rx.status === 'Filled'
                ? (isAr ? 'تم الصرف' : 'Filled')
                : rx.status === 'Pending'
                ? (isAr ? 'معلق' : 'Pending')
                : rx.status === 'Rejected'
                ? (isAr ? 'مرفوض' : 'Rejected')
                : rx.status;

            return `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--panel-border);">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="width: 30px; height: 30px; border-radius: 50%; background: var(--primary-glow); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 0.76rem; font-weight: bold; font-family: var(--font-en);">
                            ${initials}
                        </div>
                        <div>
                            <span style="font-weight: 700; color: var(--text-main); display: block; font-size: 0.82rem;">${patientName}</span>
                            <span style="font-size: 0.7rem; color: var(--text-muted);">${rx.time || ""}</span>
                        </div>
                    </div>
                    <span class="badge-custom ${badgeClass}" style="padding: 2px 8px; font-size: 0.68rem; border-radius: 6px;">
                        ${statusText}
                    </span>
                </div>
            `;
        }).join("");
        
        const total = (window.prescriptions || []).length;
        const pending = (window.prescriptions || []).filter(r => r.status === "Pending").length;
        const processed = total - pending;
        
        const processedEl = document.getElementById("dashboardProcessedCount");
        if (processedEl) processedEl.innerText = processed + 40; // add baseline offset
        const pendingEl = document.getElementById("dashboardPendingCount");
        if (pendingEl) pendingEl.innerText = pending;
    }

    // 3. Daily Sales Widget
    const salesVal = document.getElementById("dashboardDailySalesVal");
    if (salesVal) {
        salesVal.innerText = window.formatCurrency(getTodaySalesTotal()); // matches RxBot executive summary
    }

    // 4. Prescription Activity Table
    try {
        renderPrescriptionActivityTable();
    } catch (err) {
        console.error("Error in renderPrescriptionActivityTable:", err);
    }
}

function renderPrescriptionActivityTable() {
    const tbody = document.getElementById("dashboardPrescriptionActivityBody");
    if (!tbody) return;

    const isAr = isDashAr();
    tbody.innerHTML = "";
    const filtered = (window.prescriptions || []).filter(rx => activeRxFilter === "all" || rx.status === activeRxFilter);

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">${isAr ? "لا توجد روشتات متطابقة مع الفلتر النشط" : "No prescriptions matching active filter"}</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(rx => {
        let badgeClass = "info";
        let statusText = rx.status;
        if (rx.status === "Filled") { badgeClass = "success"; statusText = isAr ? "تم الصرف" : "Filled"; }
        else if (rx.status === "Pending") { badgeClass = "warning"; statusText = isAr ? "قيد المراجعة" : "Pending"; }
        else if (rx.status === "Rejected") { badgeClass = "danger"; statusText = isAr ? "مرفوض" : "Rejected"; }
        else if (rx.status === "In Progress") { badgeClass = "info"; statusText = isAr ? "جاري التجهيز" : "In Progress"; }

        // Actions config based on permissions
        const canEdit = !window.currentUser || window.currentUser.role === 'admin' || window.rolePermissions[window.currentUser.role]?.dashboard?.edit !== false;

        let actionBtn = ``;
        if (rx.status === "Pending" || rx.status === "In Progress") {
            actionBtn = `<button class="btn-primary" style="padding: 4px 10px; font-size: 0.72rem; border-radius: 6px;" onclick="dispensePrescription('${rx.id}')" ${!canEdit ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}><i class="fas fa-cash-register"></i> ${isAr ? "صرف الآن" : "Dispense"}</button>`;
        } else if (rx.status === "Filled") {
            actionBtn = `<span style="font-size: 0.72rem; color: var(--success); font-weight: bold;"><i class="fas fa-check"></i> ${isAr ? "مكتملة" : "Completed"}</span>`;
        } else {
            actionBtn = `<span style="font-size: 0.72rem; color: var(--text-muted);"><i class="fas fa-times-circle"></i> ${isAr ? "ملغاة" : "Cancelled"}</span>`;
        }

        return `
            <tr>
                <td style="font-weight: 700; color: var(--text-main);">${rx.patient}</td>
                <td style="font-family: var(--font-en); font-weight: 600; color: var(--primary);">${rx.id}</td>
                <td>${getRxMedicationText(rx, isAr)}</td>
                <td><span class="badge-custom ${badgeClass}">${statusText}</span></td>
                <td>${actionBtn}</td>
            </tr>
        `;
    }).join("");
}

window.filterRx = function(filter) {
    activeRxFilter = filter;

    const chips = document.querySelectorAll('#dashboard [id^="rxFilter_"]');
    chips.forEach(c => c.classList.remove("active"));

    const target = document.getElementById("rxFilter_" + filter);
    if (target) target.classList.add("active");

    renderPrescriptionActivityTable();
};

window.showAddPrescriptionModal = function() {
    // Check permission
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.dashboard;
        if (perms && perms.add === false) {
            alert("⚠️ ليس لديك صلاحية لإضافة روشتة جديدة!");
            return;
        }
    }
    document.getElementById("addPrescriptionModal").classList.add("active");
};

window.dispensePrescription = function(rxId) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.pos;
        if (perms && perms.add === false) {
            alert("⚠️ ليس لديك صلاحية لإجراء عمليات بيع وصرف!");
            return;
        }
    }

    const rx = window.prescriptions.find(r => r.id === rxId);
    if (!rx) return;

    // Load prescription to cart
    // Try to find matching product in our DB
    const medText = (rx.medication || (Array.isArray(rx.items) && rx.items[0] ? rx.items[0].name : "") || "").trim();
    const searchName = (medText.split(" ")[0] || "").toLowerCase();
    const product = (searchName && (window.products || []).find(p => (p.tradeName || "").toLowerCase().includes(searchName) || (p.scientificName || "").toLowerCase().includes(searchName))) || (window.products || [])[0];

    // Load to Cart
    window.cart = [{
        product: product,
        qty: 1,
        rxId: rxId
    }];
    
    window.saveState();
    
    window.showToast(`تم تحميل روشتة ${rxId} إلى شاشة نقطة البيع للمتابعة!`);
    
    // Redirect to POS page
    window.location.href = (window.__rxDemoUrl ? window.__rxDemoUrl("/pos") : "/rxflow-demo/pos");
};

// SVG Chart Drawer
function renderAnalyticsChart() {
    const chart = document.getElementById("analyticsSvgChart");
    if (!chart) return;

    const isAr = isDashAr();
    // Data setup
    const timeLabels = isAr
        ? ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"]
        : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const salesData = [860, 1725, 1295, 3450.75, 1580, 2230, 2085];
    const expData = [290, 650, 860, 790, 575, 1080, 505];
    const drawerData = [1500, 1720, 1680, 2050, 2190, 2300, 2500]; // Drawer Cash Trend

    const width = 500;
    const height = 150;
    const paddingLeft = 46;
    const paddingRight = 20;
    const paddingTop = 26;
    const paddingBottom = 25;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    // Max values for scaling (consistent 0 - 4k scale matching Wednesday peak)
    const maxVal = 4000;
    const maxDrawer = 4000;

    const getX = (idx) => paddingLeft + (idx * (chartWidth / (timeLabels.length - 1)));
    const getY = (val) => paddingTop + chartHeight - (val * (chartHeight / maxVal));
    const getYDrawer = (val) => paddingTop + chartHeight - (val * (chartHeight / maxDrawer));
    
    // Draw gridlines
    let gridHtml = `
        <line x1="${paddingLeft}" y1="${paddingTop}" x2="${width - paddingRight}" y2="${paddingTop}" stroke="var(--panel-border)" stroke-dasharray="4" />
        <line x1="${paddingLeft}" y1="${paddingTop + chartHeight/2}" x2="${width - paddingRight}" y2="${paddingTop + chartHeight/2}" stroke="var(--panel-border)" stroke-dasharray="4" />
        <line x1="${paddingLeft}" y1="${paddingTop + chartHeight}" x2="${width - paddingRight}" y2="${paddingTop + chartHeight}" stroke="var(--panel-border)" stroke-width="1.5" />
    `;
    
    // Draw Y axis labels
    gridHtml += `
        <text x="${paddingLeft - 10}" y="${paddingTop + 4}" fill="var(--text-muted)" font-size="8" text-anchor="end" font-family="var(--font-en)">4k</text>
        <text x="${paddingLeft - 10}" y="${paddingTop + chartHeight/2 + 4}" fill="var(--text-muted)" font-size="8" text-anchor="end" font-family="var(--font-en)">2k</text>
        <text x="${paddingLeft - 10}" y="${paddingTop + chartHeight + 4}" fill="var(--text-muted)" font-size="8" text-anchor="end" font-family="var(--font-en)">0</text>
    `;
    
    // Coordinates generator
    const salesCoords = salesData.map((val, idx) => ({ x: getX(idx), y: getY(val) }));
    const expCoords = expData.map((val, idx) => ({ x: getX(idx), y: getY(val) }));
    const drawerCoords = drawerData.map((val, idx) => ({ x: getX(idx), y: getYDrawer(val) }));
    
    // Curve path generator
    const makeCurvePath = (coords) => {
        let d = `M ${coords[0].x} ${coords[0].y}`;
        for (let i = 0; i < coords.length - 1; i++) {
            const cpX1 = coords[i].x + (coords[i+1].x - coords[i].x) / 2;
            const cpY1 = coords[i].y;
            const cpX2 = coords[i].x + (coords[i+1].x - coords[i].x) / 2;
            const cpY2 = coords[i+1].y;
            d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${coords[i+1].x} ${coords[i+1].y}`;
        }
        return d;
    };
    
    const makeAreaPath = (coords, bottomY) => {
        return makeCurvePath(coords) + ` L ${coords[coords.length - 1].x} ${bottomY} L ${coords[0].x} ${bottomY} Z`;
    };
    
    const bottomY = paddingTop + chartHeight;
    
    const salesPath = makeCurvePath(salesCoords);
    const salesArea = makeAreaPath(salesCoords, bottomY);
    
    const expPath = makeCurvePath(expCoords);
    const expArea = makeAreaPath(expCoords, bottomY);
    
    const drawerPath = makeCurvePath(drawerCoords);
    const drawerArea = makeAreaPath(drawerCoords, bottomY);
    
    chart.innerHTML = `
        <defs>
            <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.3"/>
                <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.0"/>
            </linearGradient>
            <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--danger)" stop-opacity="0.15"/>
                <stop offset="100%" stop-color="var(--danger)" stop-opacity="0.0"/>
            </linearGradient>
            <linearGradient id="drawerGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--secondary)" stop-opacity="0.15"/>
                <stop offset="100%" stop-color="var(--secondary)" stop-opacity="0.0"/>
            </linearGradient>
        </defs>
        
        ${gridHtml}
        
        <!-- X Labels -->
        ${timeLabels.map((lbl, idx) => `
            <text x="${getX(idx)}" y="${height - 8}" fill="var(--text-muted)" font-size="8.5" font-weight="700" text-anchor="middle">${lbl}</text>
            <line x1="${getX(idx)}" y1="${bottomY}" x2="${getX(idx)}" y2="${bottomY + 4}" stroke="var(--panel-border)" />
        `).join("")}
        
        <!-- Shaded Areas -->
        <path d="${drawerArea}" fill="url(#drawerGrad)" />
        <path d="${salesArea}" fill="url(#salesGrad)" />
        <path d="${expArea}" fill="url(#expGrad)" />
        
        <!-- Line Paths -->
        <path d="${drawerPath}" fill="none" stroke="var(--secondary)" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,1" />
        <path d="${salesPath}" fill="none" stroke="var(--primary)" stroke-width="3" stroke-linecap="round" />
        <path d="${expPath}" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2,2" />
        
        <!-- Dots and values -->
        ${salesCoords.map((pt, idx) => `
            <circle cx="${pt.x}" cy="${pt.y}" r="4.5" fill="var(--bg-card)" stroke="var(--primary)" stroke-width="2" />
            ${idx === 3 ? `
                <!-- Tooltip Highlight -->
                <rect x="${pt.x - 42}" y="${Math.max(4, pt.y - 25)}" width="84" height="17" rx="5" fill="var(--bg-card)" stroke="var(--primary)" stroke-width="1"/>
                <text x="${pt.x}" y="${Math.max(4, pt.y - 25) + 11.5}" fill="var(--text-main)" font-size="8" font-weight="800" text-anchor="middle" font-family="var(--font-en)">${isAr ? "الأربعاء" : "Wed"}: 3,450.75</text>
            ` : ""}
        `).join("")}
    `;
}

// Render dynamic operational summary stats for the pharmacy owner
function renderOperationalSummary() {
    const isAr = isDashAr();
    // 1. Near Expiry Batches Count
    let nearExpiryCount = 0;
    const today = new Date();
    const limitDate = new Date();
    limitDate.setMonth(today.getMonth() + 9);

    if (window.products) {
        window.products.forEach(p => {
            if (p.batches) {
                p.batches.forEach(b => {
                    const exp = new Date(b.expiryDate);
                    if (exp >= today && exp <= limitDate) {
                        nearExpiryCount++;
                    }
                });
            }
        });
    }

    const kpiNearExpiryCount = document.getElementById("kpiNearExpiryCount");
    if (kpiNearExpiryCount) {
        kpiNearExpiryCount.innerText = `${nearExpiryCount} ${isAr ? "دفعة" : "batches"}`;
    }

    // 2. Active Deliveries
    let activeDeliveries = 0;
    if (window.deliveryOrders) {
        activeDeliveries = window.deliveryOrders.filter(d => d.status !== "تم التسليم").length;
    }
    const kpiActiveDeliveries = document.getElementById("kpiActiveDeliveries");
    if (kpiActiveDeliveries) {
        kpiActiveDeliveries.innerText = `${activeDeliveries} ${isAr ? "طلبات" : "orders"}`;
    }

    // 3. Insurance Claims
    let insuranceClaimsToday = 0;
    const filteredSales = getFilteredSales();
    if (filteredSales) {
        insuranceClaimsToday = filteredSales.reduce((acc, s) => acc + (s.insurancePaid || 0), 0);
    }
    const kpiInsuranceTotal = document.getElementById("kpiInsuranceTotal");
    if (kpiInsuranceTotal) {
        kpiInsuranceTotal.innerText = window.formatCurrency ? window.formatCurrency(insuranceClaimsToday) : `${insuranceClaimsToday.toFixed(2)}`;
    }

    // 4. Today's Expenses
    let expensesToday = 0;
    if (window.expenses) {
        expensesToday = (window.expenses || []).reduce((acc, e) => acc + (e.val || 0), 0);
    }
    const kpiTodayExpenses = document.getElementById("kpiTodayExpenses");
    if (kpiTodayExpenses) {
        kpiTodayExpenses.innerText = window.formatCurrency ? window.formatCurrency(expensesToday) : `${expensesToday.toFixed(2)}`;
    }
}

function renderNewDashboardWidgets() {
    const isAr = isDashAr();
    // 1. Live Drawer Cash calculation
    const todaySales = getFilteredSales().reduce((acc, sale) => acc + (sale.returned === true ? 0 : (sale.customerPays || 0)), 0);
    const todayExpenses = (window.expenses || []).reduce((acc, e) => acc + (e.val || 0), 0);
    const startShiftCash = 2500;
    const liveDrawerCash = startShiftCash + todaySales - todayExpenses;

    const drawerEl = document.getElementById("dashboardDrawerCash");
    if (drawerEl) {
        drawerEl.innerText = window.formatCurrency ? window.formatCurrency(liveDrawerCash) : `${liveDrawerCash.toFixed(2)}`;
        drawerEl.className = `badge-custom ${liveDrawerCash >= 0 ? "info" : "danger"}`;
    }

    // 2. Patient Ledger Debt Stats
    let totalDebts = 0;
    if (window.patients) {
        totalDebts = (window.patients || []).reduce((acc, p) => acc + (p.debt || 0), 0);
    }
    const debtTotalEl = document.getElementById("dashboardDebtTotal");
    if (debtTotalEl) {
        debtTotalEl.innerText = window.formatCurrency ? window.formatCurrency(totalDebts) : `${totalDebts.toFixed(2)}`;
    }

    const topDebtorsEl = document.getElementById("dashboardTopDebtors");
    if (topDebtorsEl && window.patients) {
        const debtorsList = window.patients
            .filter(p => p.debt > 0)
            .sort((a, b) => b.debt - a.debt)
            .slice(0, 2);

        if (debtorsList.length === 0) {
            topDebtorsEl.innerHTML = `<div style="text-align: center; color: var(--text-muted); font-size: 0.72rem; padding: 10px;">${isAr ? "لا توجد حسابات مديونية معلقة." : "No pending patient debt accounts."}</div>`;
        } else {
            topDebtorsEl.innerHTML = debtorsList.map(p => `
                <div style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-app); padding: 8px 12px; border-radius: 10px; border: 1px solid var(--panel-border);">
                    <div>
                        <span style="font-weight: 700; color: var(--text-main); font-size: 0.78rem; display: block;">${p.name}</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted);">${p.id}</span>
                    </div>
                    <span style="font-family: var(--font-en); font-weight: bold; color: var(--danger); font-size: 0.8rem; white-space: nowrap;">${window.formatCurrency ? window.formatCurrency(p.debt) : p.debt.toFixed(2)}</span>
                </div>
            `).join("");
        }
    }

    // 3. Expiry Warning Widget
    const expiryAlertsEl = document.getElementById("dashboardExpiryAlerts");
    if (expiryAlertsEl && window.products) {
        const today = new Date();
        const limitDate = new Date();
        limitDate.setMonth(today.getMonth() + 9);

        const expiringBatches = [];
        window.products.forEach(p => {
            if (p.batches) {
                p.batches.forEach(b => {
                    const exp = new Date(b.expiryDate);
                    if (exp >= today && exp <= limitDate) {
                        expiringBatches.push({
                            name: p.tradeName,
                            batchNo: b.batchNo,
                            expiryDate: b.expiryDate,
                            qty: b.qty
                        });
                    }
                });
            }
        });

        const totalNearExpiry = expiringBatches.length;
        const nearExpiryCountTextEl = document.getElementById("dashboardNearExpiryCountText");
        if (nearExpiryCountTextEl) {
            nearExpiryCountTextEl.innerText = `${totalNearExpiry}`;
        }

        expiringBatches.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
        const showList = expiringBatches.slice(0, 2);

        if (showList.length === 0) {
            expiryAlertsEl.innerHTML = `<div style="text-align: center; color: var(--success); font-size: 0.76rem; padding: 12px; background: var(--bg-app); border-radius: 10px; border: 1px dashed var(--panel-border);">${isAr ? "كل الدفعات المخزنة بصلاحية ممتازة." : "All stock batches have healthy expiry dates."}</div>`;
        } else {
            expiryAlertsEl.innerHTML = showList.map(b => {
                const expDate = new Date(b.expiryDate);
                const diffMs = expDate - today;
                const diffMonths = Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24 * 30.5)));
                return `
                    <div style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-app); padding: 8px 12px; border-radius: 10px; border: 1px solid var(--panel-border);">
                        <div>
                            <span style="font-weight: 700; color: var(--text-main); font-size: 0.78rem; display: block;">${b.name} (${b.batchNo})</span>
                            <span style="font-size: 0.65rem; color: var(--text-muted); font-family: var(--font-en);">${isAr ? "تاريخ" : "Exp"}: ${b.expiryDate}</span>
                        </div>
                        <span class="badge-custom danger" style="padding: 2px 6px; font-size: 0.65rem; border-radius: 4px;">${isAr ? `متبقي ${diffMonths} شهر` : `${diffMonths}m left`}</span>
                    </div>
                `;
            }).join("");
        }
    }

    // 4. Delivery logistics status bars
    const deliveryStatsEl = document.getElementById("dashboardDeliveryStats");
    if (deliveryStatsEl) {
        const orders = window.deliveryOrders || [];
        const pendingCount = orders.filter(d => d.status === "جاهز للشحن").length;
        const shippingCount = orders.filter(d => d.status === "قيد التوصيل" || d.status === "خارج للتوصيل").length;
        const completedCount = orders.filter(d => d.status === "تم التسليم").length;
        const totalCount = orders.length || 1;
        const unit = isAr ? "طلب" : "orders";

        deliveryStatsEl.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 8px; width: 100%;">
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem; font-weight: bold; color: var(--text-main);">
                    <span>${isAr ? "جاهز للشحن (تجهيز)" : "Ready to Ship"}</span>
                    <span style="font-family: var(--font-en);">${pendingCount} ${unit}</span>
                </div>
                <div style="height: 6px; background: var(--bg-app); border-radius: 3px; overflow: hidden; width: 100%;">
                    <div style="width: ${(pendingCount/totalCount)*100}%; background: var(--primary); height: 100%; border-radius: 3px;"></div>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem; font-weight: bold; color: var(--text-main); margin-top: 2px;">
                    <span>${isAr ? "خارج للتوصيل (مع الطيار)" : "Out for Delivery"}</span>
                    <span style="font-family: var(--font-en);">${shippingCount} ${unit}</span>
                </div>
                <div style="height: 6px; background: var(--bg-app); border-radius: 3px; overflow: hidden; width: 100%;">
                    <div style="width: ${(shippingCount/totalCount)*100}%; background: var(--warning-text); height: 100%; border-radius: 3px;"></div>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem; font-weight: bold; color: var(--text-main); margin-top: 2px;">
                    <span>${isAr ? "تم التسليم بنجاح" : "Delivered"}</span>
                    <span style="font-family: var(--font-en);">${completedCount} ${unit}</span>
                </div>
                <div style="height: 6px; background: var(--bg-app); border-radius: 3px; overflow: hidden; width: 100%;">
                    <div style="width: ${(completedCount/totalCount)*100}%; background: var(--success); height: 100%; border-radius: 3px;"></div>
                </div>
            </div>
        `;
    }
}

// Concise executive RxBot summary (no clipping marquee)
function initDynamicGreetings() {
    const greetingTextEl = document.getElementById("dynamicGreetingText");
    if (!greetingTextEl) return;

    const shortagesCount = (window.products || []).filter(p => p && p.boxQty <= p.minStock).length;
    const activeDeliveries = (window.deliveryOrders || []).filter(d => d.status !== "تم التسليم").length;
    const totalSalesToday = getTodaySalesTotal();
    const totalDebts = (window.patients || []).reduce((acc, p) => acc + (p.debt || 0), 0);

    const isAr = isDashAr();
    const userName = window.currentUser
        ? (isAr ? (window.currentUser.nameAr || window.currentUser.name) : (window.currentUser.nameEn || window.currentUser.name))
        : (isAr ? "مدير النظام" : "System Admin");
    const fmt = (v) => window.formatCurrency ? window.formatCurrency(v) : Number(v).toFixed(2);

    if (isAr) {
        greetingTextEl.innerHTML =
            `أهلاً <strong>${userName}</strong> — مبيعات اليوم <strong style="color: var(--success);">${fmt(totalSalesToday)}</strong> · ` +
            `التوصيل النشط <strong style="color: var(--primary);">${activeDeliveries}</strong> · ` +
            `النواقص الحرجة <strong style="color: ${shortagesCount > 0 ? "var(--danger)" : "var(--success)"};">${shortagesCount}</strong> · ` +
            `مديونيات الآجل <strong style="color: var(--warning-text);">${fmt(totalDebts)}</strong>`;
    } else {
        greetingTextEl.innerHTML =
            `Welcome <strong>${userName}</strong> — Today's sales <strong style="color: var(--success);">${fmt(totalSalesToday)}</strong> · ` +
            `Active deliveries <strong style="color: var(--primary);">${activeDeliveries}</strong> · ` +
            `Critical shortages <strong style="color: ${shortagesCount > 0 ? "var(--danger)" : "var(--success)"};">${shortagesCount}</strong> · ` +
            `Credit receivables <strong style="color: var(--warning-text);">${fmt(totalDebts)}</strong>`;
    }
}

// Figma Dual Chart 1: Vertical Emerald Teal Bars (Daily Orders)
function renderFigmaDailyBarChart() {
    const svg = document.getElementById("figmaDailyOrdersBarSvg");
    if (!svg) return;

    const isAr = isDashAr();
    const days = isAr
        ? ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"]
        : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
    const values = [12, 8, 15, 10, 18, 22, 6];
    const maxVal = 24;

    const w = 460;
    const h = 190;
    const padL = 34;
    const padR = 14;
    const padT = 16;
    const padB = 30;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;

    let html = "";
    [0, 6, 12, 18, 24].forEach(tick => {
        const y = padT + chartH - (tick / maxVal) * chartH;
        html += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--panel-border)" stroke-dasharray="3,3" />`;
        html += `<text x="${padL - 8}" y="${y + 4}" fill="var(--text-muted)" font-size="9.5" text-anchor="end" font-family="var(--font-en)">${tick}</text>`;
    });

    const slotW = chartW / days.length;
    const barW = Math.min(34, slotW * 0.56);
    days.forEach((day, idx) => {
        const val = values[idx];
        const barH = (val / maxVal) * chartH;
        const x = padL + idx * slotW + (slotW - barW) / 2;
        const y = padT + chartH - barH;
        const radius = 5;
        html += `
            <rect x="${x}" y="${y}" width="${barW}" height="${Math.max(2, barH)}" rx="${radius}" fill="var(--primary)" opacity="0.92">
                <title>${day}: ${val}</title>
            </rect>
            <text x="${x + barW / 2}" y="${h - 10}" fill="var(--text-muted)" font-size="9.5" font-weight="700" text-anchor="middle">${day}</text>
        `;
    });

    svg.innerHTML = html;
}

// Figma Dual Chart 2: Emerald Teal Pie Chart (Top Selling Medications)
function renderFigmaTopMedsPieChart() {
    const svg = document.getElementById("figmaTopMedsPieSvg");
    const legend = document.getElementById("figmaTopMedsLegend");
    if (!svg || !legend) return;

    const isAr = isDashAr();
    const slices = [
        { label: isAr ? "باراسيتامول" : "Paracetamol", pct: 35, color: "#00897b" },
        { label: isAr ? "مضاد حيوي" : "Antibiotics", pct: 25, color: "#14b8a6" },
        { label: isAr ? "أسبرين" : "Aspirin", pct: 20, color: "#047857" },
        { label: isAr ? "فيتامين C" : "Vitamin C", pct: 15, color: "#2dd4bf" },
        { label: isAr ? "أخرى" : "Other", pct: 5, color: "#f59e0b" }
    ];

    const cx = 90;
    const cy = 90;
    const r = 74;
    let startDeg = -90;
    let pathsHtml = "";

    slices.forEach(s => {
        const angle = (s.pct / 100) * 360;
        const endDeg = startDeg + angle;
        const rad1 = (startDeg * Math.PI) / 180;
        const rad2 = (endDeg * Math.PI) / 180;
        const x1 = cx + r * Math.cos(rad1);
        const y1 = cy + r * Math.sin(rad1);
        const x2 = cx + r * Math.cos(rad2);
        const y2 = cy + r * Math.sin(rad2);
        const largeArc = angle > 180 ? 1 : 0;

        pathsHtml += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${s.color}" stroke="var(--bg-panel)" stroke-width="1.8"><title>${s.label} (${s.pct}%)</title></path>`;
        startDeg = endDeg;
    });

    svg.innerHTML = pathsHtml;
    legend.innerHTML = slices.map(s => `
        <div class="figma-pie-legend-row">
            <span style="display: inline-flex; align-items: center; gap: 7px;">
                <span class="figma-pie-swatch" style="background: ${s.color};"></span>
                <span>${s.label}</span>
            </span>
            <strong style="color: var(--primary); font-family: var(--font-en);">${s.pct}%</strong>
        </div>
    `).join("");
}
