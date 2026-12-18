// RxFlow PHARMACY - Shifts Screen Logic (shifts.js) — Master-Detail Option 4

let selectedShiftInspectId = "live";
let currentTimelineFilter = "all";

const isShiftsAr = () => (document.documentElement.lang || window.currentSystemLang || "ar") === "ar";

window.switchShiftsView = function(view, btn) {
    const inspector = document.getElementById("shiftsInspectorView");
    const table = document.getElementById("shiftsTableView");
    if (btn) {
        btn.parentElement?.querySelectorAll(".category-chip").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
    }
    if (view === "table") {
        if (inspector) inspector.style.display = "none";
        if (table) table.style.display = "block";
    } else {
        if (inspector) inspector.style.display = "grid";
        if (table) table.style.display = "none";
    }
};

window.setShiftTimelineFilter = function(filter, btn) {
    currentTimelineFilter = filter || "all";
    document.querySelectorAll(".shifts-filter-pill").forEach(p => p.classList.remove("active"));
    if (btn) btn.classList.add("active");
    window.renderShiftsTimeline();
};

window.selectShiftForInspector = function(id) {
    selectedShiftInspectId = id;
    window.renderShiftsTimeline();
    renderShiftsPanel();
    renderRecentExpensesTable();
};

document.addEventListener("DOMContentLoaded", function() {
    // Check permission
    if (!window.checkPagePermission("shifts")) return;

    // Initialize shift storage variables if not exists
    if (!localStorage.getItem("shiftStatus")) localStorage.setItem("shiftStatus", "active");
    if (!localStorage.getItem("startingDrawer")) localStorage.setItem("startingDrawer", "1500.00");
    if (!localStorage.getItem("shiftUser")) localStorage.setItem("shiftUser", window.currentUser ? window.currentUser.name : "د. أحمد كمال");
    if (!localStorage.getItem("shiftOpenTime")) {
        const defaultOpen = new Date();
        defaultOpen.setHours(defaultOpen.getHours() - 6);
        localStorage.setItem("shiftOpenTime", defaultOpen.toISOString().replace("T", " ").substring(0, 16));
    }

    // Load initial views
    window.renderShiftsTimeline();
    renderRecentExpensesTable();
    renderShiftsPanel();
    renderShiftsHistoryTable();

    // Bind Add Expense Form with JQuery Validate
    if ($("#addExpenseForm").length) {
        $("#addExpenseForm").validate({
            rules: {
                expVal: { required: true, number: true, min: 0.1 },
                expDesc: "required"
            },
            errorElement: 'span',
            errorPlacement: function (error, element) {
                error.addClass('error');
                error.insertAfter(element);
            },
            submitHandler: function (form) {
                if (window.currentUser && window.currentUser.role !== "admin") {
                    const perms = window.rolePermissions[window.currentUser.role]?.shifts;
                    if (perms && perms.add === false) {
                        window.showToast("⚠️ حظر: ليس لديك صلاحية لتسجيل مصروفات الوردية!");
                        return;
                    }
                }

                const type = document.getElementById("expType").value;
                const val = parseFloat(document.getElementById("expVal").value);
                const desc = document.getElementById("expDesc").value.trim();
                const nowTime = new Date().toISOString().replace("T", " ").substring(0, 16);
                
                window.expenses.push({
                    id: window.expenses.length + 1,
                    type: type,
                    val: val,
                    desc: desc,
                    user: window.currentUser.name,
                    date: new Date().toTimeString().slice(0, 5),
                    dateTime: nowTime
                });

                window.saveState();
                window.showToast(`✅ تم حسم مصروف نثري بقيمة ${val} ج.م من صندوق الخزينة`);
                window.logActivity("تسجيل مصروف", `تسجيل بند مصروف نثري بقيمة ${val} ج.م: ${desc}`);
                
                window.closeModal("expenseModal");
                form.reset();
                selectedShiftInspectId = "live";

                window.renderShiftsTimeline();
                renderRecentExpensesTable();
                renderShiftsPanel();
            }
        });
    }

    // Bind Start Shift Form with JQuery Validate
    if ($("#startShiftForm").length) {
        $("#startShiftForm").validate({
            rules: {
                startDrawerVal: { required: true, number: true, min: 0 }
            },
            errorElement: 'span',
            errorPlacement: function (error, element) {
                error.addClass('error');
                error.insertAfter(element);
            },
            submitHandler: function (form) {
                const selectUser = document.getElementById("shiftUserSelect").value;
                const startVal = parseFloat(document.getElementById("startDrawerVal").value) || 0;
                const openTimeStr = new Date().toISOString().replace("T", " ").substring(0, 16);

                localStorage.setItem("shiftStatus", "active");
                localStorage.setItem("startingDrawer", startVal.toFixed(2));
                localStorage.setItem("shiftUser", selectUser);
                localStorage.setItem("shiftOpenTime", openTimeStr);

                window.showToast(`✅ تم فتح وردية جديدة بنجاح للمسؤول: ${selectUser} برصيد ${startVal.toFixed(2)} ج.م`);
                window.logActivity("فتح وردية", `تم بدء وردية جديدة للموظف ${selectUser} برصيد افتتاحي ${startVal.toFixed(2)} ج.م`);

                window.closeModal("startShiftModal");
                selectedShiftInspectId = "live";

                window.renderShiftsTimeline();
                renderShiftsPanel();
                renderRecentExpensesTable();
            }
        });
    }

    // Bind End Shift Form Submit with JQuery Validate
    if ($("#endShiftForm").length) {
        $("#endShiftForm").validate({
            rules: {
                actualDrawerVal: { required: true, number: true, min: 0 }
            },
            errorElement: 'span',
            errorPlacement: function (error, element) {
                error.addClass('error');
                error.insertAfter(element);
            },
            submitHandler: function (form) {
                handleEndShiftSubmit();
            }
        });
    }
});

// Render recent expenses for the inspected shift (live or closed historical)
function renderRecentExpensesTable() {
    const tbody = document.getElementById("expensesTableBody");
    const countBadge = document.getElementById("expensesCountBadge");
    const cardTitle = document.getElementById("expensesCardTitle");
    if (!tbody) return;

    const ar = isShiftsAr();
    tbody.innerHTML = "";

    let listToRender = [];
    if (selectedShiftInspectId === "live") {
        const openTimeStr = localStorage.getItem("shiftOpenTime");
        listToRender = (window.expenses || []).filter(e => {
            const expenseTime = e.dateTime || (new Date().toISOString().split("T")[0] + " " + e.date);
            return !openTimeStr || expenseTime >= openTimeStr;
        });
        if (cardTitle) cardTitle.innerText = ar ? "مصروفات ونثريات الوردية الحالية" : "Current Shift Expenses";
    } else {
        const hist = (window.shiftsHistory || []).find(s => String(s.id) === String(selectedShiftInspectId));
        listToRender = Array.isArray(hist?.expenses) ? hist.expenses : [];
        if (cardTitle) cardTitle.innerText = ar ? `مصروفات الوردية المؤرشفة (SHF-${String(selectedShiftInspectId).padStart(3, "0")})` : `Archived Shift Expenses (SHF-${String(selectedShiftInspectId).padStart(3, "0")})`;
    }

    if (countBadge) countBadge.innerText = listToRender.length;

    if (listToRender.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
                    ${selectedShiftInspectId === "live"
                        ? (ar ? "لا توجد مصروفات مسجلة خلال الوردية الحالية." : "No expenses recorded in current shift.")
                        : (ar ? "لا توجد تفاصيل مصروفات مفصلة محفوظة لهذه الوردية." : "No itemized expense snapshot saved for this archived shift.")}
                </td>
            </tr>
        `;
        return;
    }

    listToRender.forEach(exp => {
        let typeText = ar ? "أخرى" : "Other";
        let badgeClass = "badge-custom danger";
        if (exp.type === 'electricity') typeText = ar ? 'كهرباء ومرافق' : 'Utilities';
        else if (exp.type === 'rent') typeText = ar ? 'إيجار المقر' : 'Rent';
        else if (exp.type === 'salary') typeText = ar ? 'سلف موظفين' : 'Staff Advance';
        else if (exp.type === 'tea') typeText = ar ? 'ضيافة ونثريات' : 'Petty Cash';
        else if (exp.type === 'return' || (exp.desc && exp.desc.includes("مرتجع"))) {
            typeText = ar ? 'مرتجع مبيعات' : 'Sales Return';
            badgeClass = "badge-custom warning";
        }

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>
                <span class="${badgeClass}">
                    ${typeText}
                </span>
            </td>
            <td style="font-family: var(--font-en); font-weight: bold; color: var(--danger); white-space: nowrap;">${window.formatCurrency(exp.val)}</td>
            <td>${exp.desc}</td>
            <td>${exp.user}</td>
            <td style="font-family: var(--font-en); color: var(--text-muted); font-size: 0.78rem; white-space: nowrap;">${exp.date}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Calculate shift metrics based on database rules
function getShiftMetrics() {
    const startingDrawer = parseFloat(localStorage.getItem("startingDrawer")) || 1500.00;
    const openTimeStr = localStorage.getItem("shiftOpenTime");
    
    // 1. Total sales (filtered by shift timing)
    const shiftSales = window.salesHistory.filter(s => !openTimeStr || s.date >= openTimeStr);
    const totalSales = shiftSales.reduce((acc, s) => acc + s.customerPays, 0);
    
    // 2. Total debt (credit sales)
    const totalDebt = shiftSales.filter(s => s.paymentMethod === "credit").reduce((acc, s) => acc + s.total, 0);
    
    // 3. Total receipts (collected payments from patients during this shift)
    let totalReceipts = 0;
    window.patients.forEach(p => {
        p.history.forEach(h => {
            if (h.type === "payment" && (!openTimeStr || h.date >= openTimeStr)) {
                totalReceipts += h.amount;
            }
        });
    });

    // 4. Total expenses
    const currentShiftExpenses = window.expenses.filter(e => {
        const expenseTime = e.dateTime || (new Date().toISOString().split("T")[0] + " " + e.date);
        return !openTimeStr || expenseTime >= openTimeStr;
    });
    
    // Separate expenses from returns (returns are either marked as return type or contain the word 'مرتجع')
    const totalExpenses = currentShiftExpenses
        .filter(exp => exp.type !== 'return' && !exp.desc.includes("مرتجع"))
        .reduce((acc, exp) => acc + exp.val, 0);
        
    const totalReturns = currentShiftExpenses
        .filter(exp => exp.type === 'return' || exp.desc.includes("مرتجع"))
        .reduce((acc, exp) => acc + exp.val, 0);
    
    // Expected balance formula: opening + (sales - creditDebt) + receipts - expenses - returns
    const expectedDrawer = startingDrawer + (totalSales - totalDebt) + totalReceipts - totalExpenses - totalReturns;
    const netProfit = totalSales - totalExpenses - totalReturns;

    return {
        startingDrawer,
        totalSales,
        totalDebt,
        totalReceipts,
        totalExpenses,
        totalReturns,
        expectedDrawer,
        netProfit
    };
}

// Render Left Master Timeline List
window.renderShiftsTimeline = function() {
    const listEl = document.getElementById("shiftsTimelineList");
    const countEl = document.getElementById("shiftsTimelineCount");
    if (!listEl) return;

    const ar = isShiftsAr();
    const query = (document.getElementById("shiftSearchInput")?.value || "").trim().toLowerCase();
    const status = localStorage.getItem("shiftStatus") || "active";
    const shiftUser = localStorage.getItem("shiftUser") || (ar ? "غير محدد" : "Unassigned");
    const openTime = localStorage.getItem("shiftOpenTime") || "-";
    const m = getShiftMetrics();

    const cards = [];

    // 1. Live Shift Card
    const liveMatchesQuery = !query || "live current".includes(query) || shiftUser.toLowerCase().includes(query) || openTime.toLowerCase().includes(query);
    if (liveMatchesQuery && currentTimelineFilter === "all") {
        const liveVal = status === "active" ? window.formatCurrency(m.expectedDrawer) : window.formatCurrency(0);
        cards.push(`
            <button type="button" class="shift-timeline-card ${selectedShiftInspectId === 'live' ? 'active' : ''}" onclick="window.selectShiftForInspector('live')">
                <div class="shift-timeline-top">
                    <span class="shift-timeline-code">${ar ? 'الوردية الحالية' : 'LIVE SHIFT'}</span>
                    <span class="badge-custom ${status === 'active' ? 'success' : 'danger'}" style="padding: 2px 7px; font-size: 0.68rem;">
                        ${status === 'active' ? (ar ? 'نشطة الآن' : 'Active Now') : (ar ? 'مغلقة' : 'Closed')}
                    </span>
                </div>
                <div class="shift-timeline-bottom">
                    <div class="shift-timeline-meta">
                        <span class="shift-timeline-user">${shiftUser}</span>
                        <span class="shift-timeline-time">${openTime}</span>
                    </div>
                    <span class="shift-timeline-amount">${liveVal}</span>
                </div>
            </button>
        `);
    }

    // 2. Closed Shifts History
    const sorted = [...(window.shiftsHistory || [])].sort((a, b) => b.id - a.id);
    let shownCount = cards.length;

    sorted.forEach(s => {
        const code = `SHF-${String(s.id).padStart(3, "0")}`;
        const diff = Number(s.difference || 0);
        const isBalanced = Math.abs(diff) < 0.01;
        if (currentTimelineFilter === "balanced" && !isBalanced) return;
        if (currentTimelineFilter === "variance" && isBalanced) return;

        const haystack = `${code} ${s.userName || ""} ${s.openTime || ""} ${s.closeTime || ""}`.toLowerCase();
        if (query && !haystack.includes(query)) return;

        shownCount++;
        let badgeHtml = `<span class="badge-custom success" style="padding: 2px 7px; font-size: 0.68rem;">${ar ? 'متطابق ✓' : 'Balanced ✓'}</span>`;
        if (diff < -0.01) {
            badgeHtml = `<span class="badge-custom danger" style="padding: 2px 7px; font-size: 0.68rem;">${ar ? 'عجز' : 'Deficit'} -${window.formatCurrency(Math.abs(diff))}</span>`;
        } else if (diff > 0.01) {
            badgeHtml = `<span class="badge-custom info" style="padding: 2px 7px; font-size: 0.68rem;">${ar ? 'زيادة' : 'Surplus'} +${window.formatCurrency(diff)}</span>`;
        }

        const timeLabel = s.closeTime ? s.closeTime.substring(5, 16) : (s.openTime || "-");
        cards.push(`
            <button type="button" class="shift-timeline-card ${String(selectedShiftInspectId) === String(s.id) ? 'active' : ''}" onclick="window.selectShiftForInspector('${s.id}')">
                <div class="shift-timeline-top">
                    <span class="shift-timeline-code">${code}</span>
                    ${badgeHtml}
                </div>
                <div class="shift-timeline-bottom">
                    <div class="shift-timeline-meta">
                        <span class="shift-timeline-user">${s.userName || "-"}</span>
                        <span class="shift-timeline-time">${timeLabel}</span>
                    </div>
                    <span class="shift-timeline-amount">${window.formatCurrency(s.actualBalance ?? s.closingBalance ?? 0)}</span>
                </div>
            </button>
        `);
    });

    if (countEl) countEl.innerText = shownCount;
    listEl.innerHTML = cards.length > 0
        ? cards.join("")
        : `<div style="padding: 1.5rem 0.5rem; text-align: center; color: var(--text-muted); font-size: 0.8rem;">${ar ? 'لا توجد ورديات مطابقة للبحث.' : 'No shifts match your filter.'}</div>`;
};

function updateFormulaStrip(starting, sales, debt, receipts, expenses, returns, expected) {
    const cashIn = Math.max(0, (sales - debt) + receipts);
    const outflows = expenses + returns;
    if (document.getElementById("formulaOpening")) document.getElementById("formulaOpening").innerText = window.formatCurrency(starting);
    if (document.getElementById("formulaCashIn")) document.getElementById("formulaCashIn").innerText = "+" + window.formatCurrency(cashIn);
    if (document.getElementById("formulaOutflows")) document.getElementById("formulaOutflows").innerText = "-" + window.formatCurrency(outflows);
    if (document.getElementById("formulaExpected")) document.getElementById("formulaExpected").innerText = window.formatCurrency(expected);
}

// Render main shifts inspector panel
function renderShiftsPanel() {
    const ar = isShiftsAr();
    const status = localStorage.getItem("shiftStatus") || "active";
    const shiftUser = localStorage.getItem("shiftUser") || (ar ? "غير محدد" : "Unassigned");
    const openTime = localStorage.getItem("shiftOpenTime") || "-";

    const statusBadge = document.getElementById("shiftStatusBadge");
    const actionButtons = document.getElementById("shiftActionButtons");
    const addExpenseBtn = document.getElementById("addExpenseBtn");
    const inspectorTitle = document.getElementById("inspectorShiftTitle");
    const backBtn = document.getElementById("backToLiveShiftBtn");
    const auditBanner = document.getElementById("shiftAuditMetaBanner");
    const drawerSubLabel = document.getElementById("shiftDrawerSubLabel");

    // Always render Live Shift topbar actions based on active/closed state
    if (actionButtons) {
        if (status === "active") {
            actionButtons.innerHTML = `
                <button type="button" class="btn-primary" style="background: var(--danger); border-color: var(--danger);" onclick="triggerEndShift()"><i class="fas fa-sign-out-alt"></i> ${ar ? 'إغلاق الوردية وتصفية الدرج' : 'Close & Audit Shift'}</button>
            `;
        } else {
            actionButtons.innerHTML = `
                <button type="button" class="btn-primary" style="background: var(--success); border-color: var(--success);" onclick="window.showStartShiftModal()"><i class="fas fa-play"></i> ${ar ? 'فتح وردية جديدة وتفعيل الدرج' : 'Open New Shift'}</button>
            `;
        }
    }

    // Historical Shift Inspection Mode
    if (selectedShiftInspectId !== "live") {
        const s = (window.shiftsHistory || []).find(item => String(item.id) === String(selectedShiftInspectId));
        if (s) {
            const code = `SHF-${String(s.id).padStart(3, "0")}`;
            if (inspectorTitle) inspectorTitle.innerText = ar ? `${code} • سجل فحص وردية مغلقة` : `${code} • Archived Shift Inspector`;
            if (backBtn) backBtn.style.display = "inline-flex";
            if (addExpenseBtn) {
                addExpenseBtn.setAttribute("disabled", "true");
                addExpenseBtn.style.opacity = "0.5";
                addExpenseBtn.style.cursor = "not-allowed";
            }

            const diff = Number(s.difference || 0);
            if (statusBadge) {
                if (diff < -0.01) {
                    statusBadge.innerText = `${ar ? 'مغلقة - عجز' : 'Closed · Deficit'} (${window.formatCurrency(Math.abs(diff))})`;
                    statusBadge.className = "badge-custom danger";
                } else if (diff > 0.01) {
                    statusBadge.innerText = `${ar ? 'مغلقة - زيادة' : 'Closed · Surplus'} (+${window.formatCurrency(diff)})`;
                    statusBadge.className = "badge-custom info";
                } else {
                    statusBadge.innerText = ar ? "مغلقة - متطابقة ✓" : "Closed · Balanced ✓";
                    statusBadge.className = "badge-custom success";
                }
            }
            if (auditBanner) {
                auditBanner.style.display = "block";
                auditBanner.innerHTML = `<span class="badge-custom info">${ar ? 'الجرد الفعلي:' : 'Counted:'} ${window.formatCurrency(s.actualBalance ?? 0)}</span>`;
            }

            if (document.getElementById("shiftStartingDrawer")) document.getElementById("shiftStartingDrawer").innerText = window.formatCurrency(s.openingBalance || 0);
            if (document.getElementById("shiftSalesTotal")) document.getElementById("shiftSalesTotal").innerText = window.formatCurrency(s.totalSales || 0);
            if (document.getElementById("shiftExpensesTotal")) document.getElementById("shiftExpensesTotal").innerText = window.formatCurrency(s.totalExpenses || 0);
            if (document.getElementById("shiftDrawerBalance")) document.getElementById("shiftDrawerBalance").innerText = window.formatCurrency(s.actualBalance ?? s.closingBalance ?? 0);
            if (drawerSubLabel) drawerSubLabel.innerText = `${ar ? 'المتوقع قبل الجرد:' : 'Expected:'} ${window.formatCurrency(s.closingBalance || 0)}`;
            if (document.getElementById("shiftUser")) document.getElementById("shiftUser").innerText = s.userName || "-";
            if (document.getElementById("shiftOpenTime")) document.getElementById("shiftOpenTime").innerText = `${(s.openTime || "-").substring(0, 16)} → ${(s.closeTime || "-").substring(0, 16)}`;

            if (document.getElementById("shiftDebtTotal")) document.getElementById("shiftDebtTotal").innerText = window.formatCurrency(s.totalDebt || 0);
            if (document.getElementById("shiftReceiptsTotal")) document.getElementById("shiftReceiptsTotal").innerText = window.formatCurrency(s.totalReceipts || 0);
            if (document.getElementById("shiftReturnsTotal")) document.getElementById("shiftReturnsTotal").innerText = window.formatCurrency(s.totalReturns || 0);
            if (document.getElementById("shiftNetProfit")) document.getElementById("shiftNetProfit").innerText = window.formatCurrency(s.netProfit || 0);

            updateFormulaStrip(s.openingBalance || 0, s.totalSales || 0, s.totalDebt || 0, s.totalReceipts || 0, s.totalExpenses || 0, s.totalReturns || 0, s.closingBalance || 0);
            return;
        } else {
            selectedShiftInspectId = "live";
        }
    }

    // Live Shift Mode
    if (backBtn) backBtn.style.display = "none";
    if (auditBanner) auditBanner.style.display = "none";
    if (inspectorTitle) inspectorTitle.innerText = ar ? "الوردية الحالية النشطة • فحص مباشر" : "Current Active Shift • Live Inspector";
    if (drawerSubLabel) drawerSubLabel.innerText = ar ? "محسوب تلقائياً من الحركات" : "Live computed balance";

    if (status === "active") {
        if (statusBadge) {
            statusBadge.innerText = ar ? "نشطة الآن" : "Active Now";
            statusBadge.className = "badge-custom success";
        }
        if (addExpenseBtn) {
            addExpenseBtn.removeAttribute("disabled");
            addExpenseBtn.style.opacity = "1";
            addExpenseBtn.style.cursor = "pointer";
        }
        
        const m = getShiftMetrics();

        if (document.getElementById("shiftStartingDrawer")) document.getElementById("shiftStartingDrawer").innerText = window.formatCurrency(m.startingDrawer);
        if (document.getElementById("shiftSalesTotal")) document.getElementById("shiftSalesTotal").innerText = window.formatCurrency(m.totalSales);
        if (document.getElementById("shiftExpensesTotal")) document.getElementById("shiftExpensesTotal").innerText = window.formatCurrency(m.totalExpenses);
        if (document.getElementById("shiftDrawerBalance")) document.getElementById("shiftDrawerBalance").innerText = window.formatCurrency(m.expectedDrawer);
        if (document.getElementById("shiftUser")) document.getElementById("shiftUser").innerText = shiftUser;
        if (document.getElementById("shiftOpenTime")) document.getElementById("shiftOpenTime").innerText = openTime;
        
        // Detailed migration fields
        if (document.getElementById("shiftDebtTotal")) document.getElementById("shiftDebtTotal").innerText = window.formatCurrency(m.totalDebt);
        if (document.getElementById("shiftReceiptsTotal")) document.getElementById("shiftReceiptsTotal").innerText = window.formatCurrency(m.totalReceipts);
        if (document.getElementById("shiftReturnsTotal")) document.getElementById("shiftReturnsTotal").innerText = window.formatCurrency(m.totalReturns);
        if (document.getElementById("shiftNetProfit")) document.getElementById("shiftNetProfit").innerText = window.formatCurrency(m.netProfit);

        updateFormulaStrip(m.startingDrawer, m.totalSales, m.totalDebt, m.totalReceipts, m.totalExpenses, m.totalReturns, m.expectedDrawer);
    } else {
        // Closed state
        if (inspectorTitle) inspectorTitle.innerText = ar ? "لا توجد وردية نشطة حالياً" : "No Active Shift Currently";
        if (statusBadge) {
            statusBadge.innerText = ar ? "مغلقة" : "Closed";
            statusBadge.className = "badge-custom danger";
        }
        if (addExpenseBtn) {
            addExpenseBtn.setAttribute("disabled", "true");
            addExpenseBtn.style.opacity = "0.5";
            addExpenseBtn.style.cursor = "not-allowed";
        }

        if (document.getElementById("shiftStartingDrawer")) document.getElementById("shiftStartingDrawer").innerText = window.formatCurrency(0);
        if (document.getElementById("shiftSalesTotal")) document.getElementById("shiftSalesTotal").innerText = window.formatCurrency(0);
        if (document.getElementById("shiftExpensesTotal")) document.getElementById("shiftExpensesTotal").innerText = window.formatCurrency(0);
        if (document.getElementById("shiftDrawerBalance")) document.getElementById("shiftDrawerBalance").innerText = window.formatCurrency(0);
        if (document.getElementById("shiftUser")) document.getElementById("shiftUser").innerText = ar ? "لا توجد وردية نشطة حالياً" : "No active shift";
        if (document.getElementById("shiftOpenTime")) document.getElementById("shiftOpenTime").innerText = "-";
        
        // Detailed migration fields
        if (document.getElementById("shiftDebtTotal")) document.getElementById("shiftDebtTotal").innerText = window.formatCurrency(0);
        if (document.getElementById("shiftReceiptsTotal")) document.getElementById("shiftReceiptsTotal").innerText = window.formatCurrency(0);
        if (document.getElementById("shiftReturnsTotal")) document.getElementById("shiftReturnsTotal").innerText = window.formatCurrency(0);
        if (document.getElementById("shiftNetProfit")) document.getElementById("shiftNetProfit").innerText = window.formatCurrency(0);

        updateFormulaStrip(0, 0, 0, 0, 0, 0, 0);
    }
}

// Render the historical shifts table
function renderShiftsHistoryTable() {
    const tbody = document.getElementById("shiftsHistoryTableBody");
    if (!tbody) return;
    tbody.innerHTML = "";

    if (!window.shiftsHistory || window.shiftsHistory.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="14" style="text-align: center; color: var(--text-muted); padding: 2rem;">
                    <i class="fas fa-history" style="font-size: 2.5rem; display: block; margin-bottom: 0.75rem; color: var(--panel-border);"></i>
                    لا توجد ورديات سابقة مؤرشفة في النظام.
                </td>
            </tr>
        `;
        return;
    }

    // Sort descending by ID
    const sortedShifts = [...window.shiftsHistory].sort((a, b) => b.id - a.id);

    sortedShifts.forEach(s => {
        const tr = document.createElement("tr");
        
        // Calculate difference color and text
        let diffBadge = `<span style="font-family: var(--font-en); font-weight: bold; color: var(--text-main);">0.00 ج.م</span>`;
        if (s.difference < 0) {
            diffBadge = `<span style="font-family: var(--font-en); font-weight: bold; color: var(--danger);"><i class="fas fa-arrow-down"></i> ${window.formatCurrency(Math.abs(s.difference))} (عجز)</span>`;
        } else if (s.difference > 0) {
            diffBadge = `<span style="font-family: var(--font-en); font-weight: bold; color: var(--success);"><i class="fas fa-arrow-up"></i> ${window.formatCurrency(s.difference)} (زيادة)</span>`;
        }

        const openTimeFormatted = s.openTime ? s.openTime.substring(5, 16) : "-";
        const closeTimeFormatted = s.closeTime ? s.closeTime.substring(5, 16) : "-";

        tr.innerHTML = `
            <td style="font-family: var(--font-en); font-weight: bold; color: var(--primary);">SHF-${String(s.id).padStart(3, '0')}</td>
            <td style="font-weight: 600;">${s.userName}</td>
            <td style="font-family: var(--font-en); font-size: 0.75rem; color: var(--text-muted);">${openTimeFormatted}</td>
            <td style="font-family: var(--font-en); font-size: 0.75rem; color: var(--text-muted);">${closeTimeFormatted}</td>
            <td style="font-family: var(--font-en); font-weight: 500; white-space: nowrap;">${window.formatCurrency(s.openingBalance)}</td>
            <td style="font-family: var(--font-en); color: var(--success); font-weight: 500; white-space: nowrap;">${window.formatCurrency(s.totalSales)}</td>
            <td style="font-family: var(--font-en); color: var(--success); font-weight: 500; white-space: nowrap;">${window.formatCurrency(s.totalReceipts)}</td>
            <td style="font-family: var(--font-en); color: var(--danger); font-weight: 500; white-space: nowrap;">${window.formatCurrency(s.totalExpenses)}</td>
            <td style="font-family: var(--font-en); color: var(--danger); font-weight: 500; white-space: nowrap;">${window.formatCurrency(s.totalReturns)}</td>
            <td style="font-family: var(--font-en); color: var(--primary); font-weight: bold; white-space: nowrap;">${window.formatCurrency(s.netProfit)}</td>
            <td style="font-family: var(--font-en); font-weight: 600; white-space: nowrap;">${window.formatCurrency(s.closingBalance)}</td>
            <td style="font-family: var(--font-en); font-weight: 600; color: var(--primary); white-space: nowrap;">${window.formatCurrency(s.actualBalance)}</td>
            <td style="white-space: nowrap;">${diffBadge}</td>
            <td>
                <span class="badge-custom danger" style="padding: 3px 6px; font-size: 0.68rem;">مغلقة</span>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Show/Open Add Expense Modal
window.showAddExpenseModal = function() {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.shifts;
        if (perms && perms.add === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لتسجيل مصروفات الوردية!");
            return;
        }
    }
    document.getElementById("expenseModal").classList.add("active");
};

// Show/Open Start Shift Modal
window.showStartShiftModal = function() {
    const select = document.getElementById("shiftUserSelect");
    if (select) {
        select.innerHTML = window.users.map(u => `<option value="${u.name}">${u.name} (${u.role === 'admin' ? 'مدير' : u.role === 'pharmacist' ? 'صيدلي' : 'كاشير'})</option>`).join("");
        if (window.currentUser) {
            select.value = window.currentUser.name;
        }
    }
    document.getElementById("startShiftModal").classList.add("active");
};

// Trigger shift closing: prepares endShiftModal
window.triggerEndShift = function() {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.shifts;
        if (perms && perms.edit === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لإغلاق وتصفية الوردية!");
            return;
        }
    }
    
    const m = getShiftMetrics();

    document.getElementById("endShiftStarting").innerText = window.formatCurrency(m.startingDrawer);
    document.getElementById("endShiftSales").innerText = window.formatCurrency(m.totalSales);
    document.getElementById("endShiftDebt").innerText = window.formatCurrency(m.totalDebt);
    document.getElementById("endShiftReceipts").innerText = window.formatCurrency(m.totalReceipts);
    document.getElementById("endShiftExpenses").innerText = window.formatCurrency(m.totalExpenses);
    document.getElementById("endShiftReturns").innerText = window.formatCurrency(m.totalReturns);
    document.getElementById("endShiftExpected").innerText = window.formatCurrency(m.expectedDrawer);
    
    document.getElementById("actualDrawerVal").value = "";
    document.getElementById("endShiftDiff").innerText = "0.00 ج.م";
    document.getElementById("endShiftDiff").style.color = "var(--text-main)";

    document.getElementById("endShiftModal").classList.add("active");
};

// Calculate difference in End Shift modal on input change
window.calculateShiftDifference = function() {
    const m = getShiftMetrics();
    const actual = parseFloat(document.getElementById("actualDrawerVal").value) || 0;
    const diff = actual - m.expectedDrawer;
    
    const diffEl = document.getElementById("endShiftDiff");
    if (diffEl) {
        diffEl.innerText = window.formatCurrency(diff);
        if (diff < 0) {
            diffEl.style.color = "var(--danger)";
        } else if (diff > 0) {
            diffEl.style.color = "var(--success)";
        } else {
            diffEl.style.color = "var(--text-main)";
        }
    }
};

// Confirm matching count and close shift
function handleEndShiftSubmit(e) {
    if (e && typeof e.preventDefault === "function") e.preventDefault();

    const m = getShiftMetrics();
    const actual = parseFloat(document.getElementById("actualDrawerVal").value) || 0;
    const diff = actual - m.expectedDrawer;

    const currentOpenTime = localStorage.getItem("shiftOpenTime") || new Date().toISOString().replace("T", " ").substring(0, 16);
    const currentCloseTime = new Date().toISOString().replace("T", " ").substring(0, 16);
    const currentUserObj = window.users.find(u => u.name === localStorage.getItem("shiftUser")) || window.currentUser;

    const openTimeStr = localStorage.getItem("shiftOpenTime");
    const expensesSnapshot = (window.expenses || []).filter(exp => {
        const expenseTime = exp.dateTime || (new Date().toISOString().split("T")[0] + " " + exp.date);
        return !openTimeStr || expenseTime >= openTimeStr;
    });

    // Save shift summary into database history log
    const newShiftLog = {
        id: window.shiftsHistory.length + 1,
        userId: currentUserObj ? currentUserObj.id : 2,
        userName: localStorage.getItem("shiftUser") || "غير محدد",
        openTime: currentOpenTime,
        closeTime: currentCloseTime,
        openingBalance: m.startingDrawer,
        closingBalance: m.expectedDrawer,
        totalSales: m.totalSales,
        totalExpenses: m.totalExpenses,
        totalReturns: m.totalReturns,
        totalDebt: m.totalDebt,
        totalReceipts: m.totalReceipts,
        netProfit: m.netProfit,
        actualBalance: actual,
        difference: diff,
        expenses: expensesSnapshot,
        status: "closed"
    };

    window.shiftsHistory.push(newShiftLog);
    
    // Clear shift specific variables
    localStorage.setItem("shiftStatus", "closed");
    localStorage.setItem("startingDrawer", "0.00");
    localStorage.setItem("shiftUser", "غير محدد");
    localStorage.setItem("shiftOpenTime", "");

    // Clear current shift temp collections so the next starts clean
    window.salesHistory = [];
    window.expenses = [];
    window.saveState();

    window.showToast(`💵 تم بنجاح إغلاق الوردية وتصفية الخزينة. الفارق: ${window.formatCurrency(diff)}`);
    window.logActivity("تصفية وردية", `إغلاق الوردية SHF-${String(newShiftLog.id).padStart(3, '0')} وتسجيل عجز/زيادة بقيمة ${window.formatCurrency(diff)}`);

    window.closeModal("endShiftModal");
    selectedShiftInspectId = String(newShiftLog.id);

    window.renderShiftsTimeline();
    renderRecentExpensesTable();
    renderShiftsPanel();
    renderShiftsHistoryTable();
}

window.closeModal = function(id) {
    document.getElementById(id).classList.remove("active");
};
