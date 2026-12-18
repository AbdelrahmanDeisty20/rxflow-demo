// ==========================================================================
// RxFlow PHARMACY - Reports Screen Logic (reports.js)
// ==========================================================================

function getRepI18n() {
    if (window.reportsI18n) return window.reportsI18n;
    const isAr = document.documentElement.lang !== "en";
    return {
        isAr,
        purchases: isAr ? "مشتريات" : "Purchases",
        expenses: isAr ? "مصروفات" : "Expenses",
        netMargin: isAr ? "هامش صافي الربح" : "Net Margin",
        cash: isAr ? "نقدي (Cash)" : "Cash",
        card: isAr ? "شبكة / فيزا" : "Card / POS",
        insurance: isAr ? "شركات التأمين" : "Insurance",
        digitalCredit: isAr ? "دفع رقمي وآجل" : "Digital & Credit",
        view: isAr ? "عرض" : "View",
        returnAction: isAr ? "إرجاع" : "Return",
        returned: isAr ? "مرتجعة" : "Returned",
        viewDetails: isAr ? "عرض التفاصيل" : "Details",
        now: isAr ? "الآن" : "Now",
        noInvoices: isAr ? "لا توجد فواتير مبيعات مطابقة حالياً." : "No matching sales invoices found.",
        noTopDrugs: isAr ? "لا توجد مبيعات أصناف مسجلة بعد." : "No medication sales recorded yet.",
        noAudit: isAr ? "سجل العمليات فارغ حالياً." : "Activity audit log is currently empty.",
    };
}

function getScopedSales() {
    const allSales = window.salesHistory || [];
    const isAdmin =
        window.currentUser &&
        (window.currentUser.role === "admin" || window.currentUser.role === "super_admin");
    return isAdmin
        ? allSales
        : window.currentUser?.name
          ? allSales.filter((s) => s.user === window.currentUser.name)
          : allSales;
}

function renderFinancialPnLMatrix() {
    const t = getRepI18n();
    const activeSales = getScopedSales().filter((s) => s.returned !== true);
    const grossSales = activeSales.reduce((acc, s) => acc + Number(s.customerPays || 0), 0);
    const totalPurchases = (window.purchaseInvoices || []).reduce((acc, inv) => acc + Number(inv.total || 0), 0);
    const totalExpenses = (window.expenses || []).reduce((acc, e) => acc + Number(e.val || 0), 0);
    const supplierDebt = (window.suppliers || []).reduce((acc, s) => {
        const bal = Number(s.balance || 0);
        return acc + (bal < 0 ? Math.abs(bal) : 0);
    }, 0);

    const netProfit = grossSales - totalPurchases - totalExpenses;
    const fmt = (v) =>
        typeof window.formatCurrency === "function" ? window.formatCurrency(v) : Number(v || 0).toFixed(2);

    const salesEl = document.getElementById("repTotalSalesVal");
    const purchEl = document.getElementById("repTotalPurchasesVal");
    const expEl = document.getElementById("repTotalExpensesVal");
    const debtEl = document.getElementById("repSupplierDebtVal");
    const netBadgeEl = document.getElementById("repNetProfitBadge");

    if (salesEl) salesEl.innerText = fmt(grossSales);
    if (purchEl) purchEl.innerText = fmt(totalPurchases);
    if (expEl) expEl.innerText = fmt(totalExpenses);
    if (debtEl) debtEl.innerText = fmt(supplierDebt);

    if (netBadgeEl) {
        const sign = netProfit >= 0 ? "+" : "-";
        netBadgeEl.innerText = `${sign}${fmt(Math.abs(netProfit))}`;
        netBadgeEl.className = `badge-custom ${netProfit >= 0 ? "success" : "danger"}`;
    }

    const totalCostBase = totalPurchases + totalExpenses;
    const denom = Math.max(grossSales, totalCostBase, 1);
    const pShare = Math.min(100, Math.round((totalPurchases / denom) * 100));
    const eShare = Math.min(100 - pShare, Math.round((totalExpenses / denom) * 100));
    const mShare = netProfit > 0 ? Math.max(0, 100 - pShare - eShare) : 0;

    const barP = document.getElementById("repBarPurchases");
    const barE = document.getElementById("repBarExpenses");
    const barM = document.getElementById("repBarProfit");
    if (barP) barP.style.width = `${pShare}%`;
    if (barE) barE.style.width = `${eShare}%`;
    if (barM) barM.style.width = `${mShare}%`;

    const legP = document.getElementById("repLegendPurchases");
    const legE = document.getElementById("repLegendExpenses");
    const legM = document.getElementById("repLegendProfit");
    if (legP) legP.innerText = `${t.purchases} ${pShare}%`;
    if (legE) legE.innerText = `${t.expenses} ${eShare}%`;
    if (legM) legM.innerText = `${t.netMargin} ${mShare}%`;
}

function renderPaymentCollectionMix() {
    const container = document.getElementById("repPayMixList");
    if (!container) return;

    const t = getRepI18n();
    const activeSales = getScopedSales().filter((s) => s.returned !== true);
    const buckets = {
        cash: 0,
        card: 0,
        insurance: 0,
        digitalCredit: 0,
    };

    activeSales.forEach((s) => {
        const amt = Number(s.customerPays || 0);
        if (s.insuranceName) buckets.insurance += amt;
        else if (s.paymentMethod === "card") buckets.card += amt;
        else if (s.paymentMethod === "digital" || s.paymentMethod === "credit") buckets.digitalCredit += amt;
        else buckets.cash += amt;
    });

    const total = Object.values(buckets).reduce((a, b) => a + b, 0) || 1;
    const fmt = (v) =>
        typeof window.formatCurrency === "function" ? window.formatCurrency(v) : Number(v || 0).toFixed(2);

    const rows = [
        { label: t.cash, val: buckets.cash, color: "var(--success)" },
        { label: t.card, val: buckets.card, color: "var(--primary)" },
        { label: t.insurance, val: buckets.insurance, color: "#7c3aed" },
        { label: t.digitalCredit, val: buckets.digitalCredit, color: "var(--warning)" },
    ];

    container.innerHTML = rows
        .map((r) => {
            const pct = activeSales.length === 0 ? 0 : Math.round((r.val / total) * 100);
            return `
                <div class="rep-paymix-row">
                    <div class="rep-paymix-top">
                        <span style="color: var(--text-main); font-weight: 600;">${r.label}</span>
                        <span style="font-family: var(--font-en); font-weight: 800; color: var(--text-main);">${fmt(r.val)} <span style="color: var(--text-muted); font-weight: 600;">(${pct}%)</span></span>
                    </div>
                    <div class="rep-paymix-bar">
                        <div class="rep-paymix-fill" style="width: ${pct}%; background: ${r.color};"></div>
                    </div>
                </div>
            `;
        })
        .join("");
}

document.addEventListener("DOMContentLoaded", function() {
    // Check permission
    if (!window.checkPagePermission("reports")) return;

    // Load financial P&L matrix & reports details
    renderFinancialPnLMatrix();
    renderPaymentCollectionMix();
    renderSalesHistoryTable();
    renderTopSoldDrugs();
    renderActivityLog();

    // Bind report download buttons
    const btnInv = document.getElementById("btnDownloadInventoryReport");
    if (btnInv) btnInv.addEventListener("click", downloadInventoryReport);

    const btnPL = document.getElementById("btnDownloadProfitLossReport");
    if (btnPL) btnPL.addEventListener("click", downloadProfitLossReport);

    const btnSupp = document.getElementById("btnDownloadSuppliersReport");
    if (btnSupp) btnSupp.addEventListener("click", downloadSuppliersReport);
});

window.renderSalesHistoryTable = renderSalesHistoryTable;
function renderSalesHistoryTable() {
    const tbody = document.getElementById("salesHistoryTableBody");
    if (!tbody) return;

    const t = getRepI18n();
    const query = (document.getElementById("repInvoiceSearchInput")?.value || "").trim().toLowerCase();
    tbody.innerHTML = "";

    const baseSales = getScopedSales();
    const filteredSales = !query
        ? baseSales
        : baseSales.filter((s) => {
              const hay = `${s.id || ""} ${s.user || ""} ${s.insuranceName || ""} ${s.paymentMethod || ""} ${s.date || ""}`.toLowerCase();
              return hay.includes(query);
          });

    const countBadge = document.getElementById("repInvoicesCountBadge");
    if (countBadge) countBadge.innerText = String(filteredSales.length);

    if (filteredSales.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">${t.noInvoices}</td></tr>`;
        return;
    }

    filteredSales.forEach(sale => {
        const tr = document.createElement("tr");
        const isReturned = sale.returned === true;
        const payLabel = sale.insuranceName
            ? (t.isAr ? `تأمين (${sale.insuranceName})` : `Ins. (${sale.insuranceName})`)
            : sale.paymentMethod === "card"
            ? (t.isAr ? "💳 شبكة / فيزا" : "💳 Card / POS")
            : sale.paymentMethod === "digital"
            ? (t.isAr ? "📱 دفع رقمي" : "📱 Digital")
            : sale.paymentMethod === "credit"
            ? (t.isAr ? "📓 بيع آجل (مديونية)" : "📓 Credit")
            : (t.isAr ? "💵 نقدي (Cash)" : "💵 Cash");

        tr.innerHTML = `
            <td><strong style="font-family: var(--font-en); font-weight: bold; color: var(--primary);">${sale.id}</strong></td>
            <td style="font-family: var(--font-en); color: var(--text-muted); font-size: 0.8rem;">${sale.date}</td>
            <td><strong>${sale.user || 'د. أحمد كمال'}</strong></td>
            <td style="font-family: var(--font-en); font-weight: bold; color: ${isReturned ? 'var(--text-muted)' : 'var(--success)'}; text-decoration: ${isReturned ? 'line-through' : 'none'}; white-space: nowrap;">
                ${window.formatCurrency(sale.customerPays)}
            </td>
            <td><span style="font-size: 0.78rem; font-weight: 600;">${payLabel}</span></td>
            <td style="font-family: var(--font-en); font-weight: bold; text-align: center;">${sale.itemsCount}</td>
            <td>
                <div style="display: flex; gap: 4px;">
                    <button class="btn-primary" style="padding: 4px 8px; font-size: 0.72rem;" onclick="showPastSaleReceipt('${sale.id}')">
                        <i class="fas fa-print"></i> ${t.view}
                    </button>
                    ${isReturned ? `
                        <span class="badge-custom danger" style="padding: 2px 6px; font-size: 0.72rem; display: inline-block;">${t.returned}</span>
                    ` : `
                        <button class="btn-primary" style="padding: 4px 8px; font-size: 0.72rem; background: #ef4444; border-color: #ef4444; color: white;" onclick="returnSaleInvoice('${sale.id}')">
                            <i class="fas fa-undo"></i> ${t.returnAction}
                        </button>
                    `}
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderTopSoldDrugs() {
    const tbody = document.getElementById("topSoldDrugsTableBody");
    if (!tbody) return;

    const t = getRepI18n();
    tbody.innerHTML = "";

    const filteredSales = getScopedSales();

    // Accumulate sales of each drug
    const drugSales = {};
    filteredSales.forEach(sale => {
        if (sale.items) {
            sale.items.forEach(item => {
                if (!drugSales[item.name]) {
                    drugSales[item.name] = { qty: 0, revenue: 0 };
                }
                drugSales[item.name].qty += item.qty;
                drugSales[item.name].revenue += item.price * item.qty;
            });
        }
    });

    const sortedDrugs = Object.keys(drugSales).map(name => ({
        name: name,
        qty: drugSales[name].qty,
        revenue: drugSales[name].revenue
    })).sort((a, b) => b.qty - a.qty);

    if (sortedDrugs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">${t.noTopDrugs}</td></tr>`;
        return;
    }

    sortedDrugs.forEach(drug => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${drug.name}</strong></td>
            <td style="font-family: var(--font-en); font-weight: bold; text-align: center;">${drug.qty}</td>
            <td style="font-family: var(--font-en); font-weight: bold; color: var(--success); white-space: nowrap;">${window.formatCurrency(drug.revenue)}</td>
        `;
        tbody.appendChild(tr);
    });
}

window.renderActivityLog = renderActivityLog;
function renderActivityLog() {
    const tbody = document.getElementById("activityLogTableBody");
    if (!tbody) return;

    const t = getRepI18n();
    const query = (document.getElementById("repAuditSearchInput")?.value || "").trim().toLowerCase();
    tbody.innerHTML = "";

    const entries = (window.activities || []).map((log, index) => ({ log, index }));
    const filtered = !query
        ? entries
        : entries.filter(({ log }) =>
              `${log.type || ""} ${log.user || ""} ${log.detail || ""}`.toLowerCase().includes(query)
          );

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">${t.noAudit}</td></tr>`;
        return;
    }

    filtered.forEach(({ log, index }) => {
        const tr = document.createElement("tr");

        let badgeClass = "info";
        if (log.type.includes("مصروف") || log.type.includes("حظر") || log.type.includes("حذف")) badgeClass = "danger";
        else if (log.type.includes("توريد") || log.type.includes("بيع") || log.type.includes("تصفية") || log.type.includes("تأكيد")) badgeClass = "success";

        tr.innerHTML = `
            <td style="font-family: var(--font-en); font-size: 0.78rem; color: var(--text-muted); white-space: nowrap;">${log.time || t.now}</td>
            <td>
                <span class="badge-custom ${badgeClass}" style="font-size: 0.72rem; padding: 2px 6px;">${log.type}</span>
            </td>
            <td><strong style="font-size: 0.8rem; color: var(--text-main);">${log.user || (window.currentUser ? window.currentUser.name : "System")}</strong></td>
            <td style="font-size: 0.8rem; color: var(--text-main);">${log.detail}</td>
            <td>
                <button class="qty-btn" style="width: auto; padding: 4px 8px; font-size: 0.72rem; background: var(--secondary); color: white;" onclick="window.showActivityDetails(${index})">
                    ${t.viewDetails}
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

window.showActivityDetails = function(index) {
    const log = window.activities[index];
    if (!log) return;

    document.getElementById("adType").innerText = log.type;
    document.getElementById("adUser").innerText = log.user || "النظام";
    document.getElementById("adTime").innerText = log.time || "غير محدد";
    document.getElementById("adDate").innerText = log.date || "2026/06/17";
    document.getElementById("adDetail").innerText = log.detail;

    // Subsystem classification logic
    const subSpan = document.getElementById("adSubsystem");
    const subIcon = document.getElementById("adIcon");
    let subsystem = "إدارة النظام العام";
    let iconClass = "fas fa-cogs";

    const type = log.type;
    if (type.includes("مصروف") || type.includes("وردية") || type.includes("تصفية")) {
        subsystem = "قسم الوردية والخزينة";
        iconClass = "fas fa-cash-register";
    } else if (type.includes("مورد") || type.includes("فاتورة") || type.includes("تسوية")) {
        subsystem = "قسم المشتريات والموردين";
        iconClass = "fas fa-truck-loading";
    } else if (type.includes("منتج") || type.includes("شحنة") || type.includes("مخزون") || type.includes("دواء")) {
        subsystem = "قسم المخازن والمخزون";
        iconClass = "fas fa-boxes";
    } else if (type.includes("POS") || type.includes("مبيعات") || type.includes("بيع") || type.includes("فاتورة مبيعات")) {
        subsystem = "نقطة البيع POS";
        iconClass = "fas fa-shopping-cart";
    } else if (type.includes("روشتة")) {
        subsystem = "قسم الروشتات";
        iconClass = "fas fa-file-prescription";
    } else if (type.includes("طيار") || type.includes("دليفري") || type.includes("توصيل")) {
        subsystem = "قسم الدليفري والتوصيل";
        iconClass = "fas fa-motorcycle";
    }

    subSpan.innerText = subsystem;
    subIcon.className = iconClass;

    document.getElementById("activityDetailsModal").classList.add("active");
};

window.clearActivityLog = function() {
    if (window.currentUser && window.currentUser.role !== "admin") {
        window.showToast("⚠️ حظر: ليس لديك صلاحية لمسح سجل العمليات!");
        return;
    }
    
    window.activities = [];
    window.logActivity("تفريغ السجل", "تم إفراغ سجل التدقيق والعمليات بالكامل");
    window.saveState();
    
    renderActivityLog();
    window.showToast("تم تفريغ سجل العمليات والأنشطة بالكامل");
};

window.showPastSaleReceipt = function(saleId) {
    const sale = window.salesHistory.find(s => s.id === saleId);
    if (!sale) return;
    
    const receiptContent = document.getElementById("receiptContent");
    if (!receiptContent) return;
    
    const isInsurance = !!sale.insuranceName;
    
    const payMethodLabel = sale.insuranceName 
        ? `تأمين (${sale.insuranceName})` 
        : sale.paymentMethod === 'card' 
        ? 'شبكة/فيزا' 
        : sale.paymentMethod === 'digital' 
        ? 'دفع إلكتروني (رقمي)' 
        : sale.paymentMethod === 'credit' 
        ? 'آجل على الحساب' 
        : 'نقدي (Cash)';

    const saleBranchObj = window.branches.find(b => b.id === (sale.branch || 'main')) || window.branches[0];
    const saleBranchAddress = window.currentSystemLang === 'ar' ? saleBranchObj.addressAr : saleBranchObj.addressEn;
    const saleBranchPhone = saleBranchObj.phone;

    receiptContent.innerHTML = `
        <div style="text-align: center; padding-bottom: 12px; border-bottom: 2px dashed var(--panel-border); margin-bottom: 12px;">
            <div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: var(--primary-glow); color: var(--primary); font-size: 1.3rem; margin-bottom: 8px;">
                <i class="fas fa-prescription-bottle-alt"></i>
            </div>
            <h3 style="margin: 0; font-size: 1.15rem; color: var(--text-main); font-weight: 800; font-family: var(--font-ar);">صيدلية RxFlow الطبية</h3>
            <span style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 2px;">${saleBranchAddress} | هاتف: ${saleBranchPhone}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 0.75rem; color: var(--text-main); margin-bottom: 12px; direction: rtl; text-align: right;">
            <div><strong>رقم الفاتورة:</strong> <span style="font-family: var(--font-en); font-weight: bold; color: var(--primary);">${sale.id}</span></div>
            <div><strong>طريقة الدفع:</strong> <span style="font-weight: 700;">${payMethodLabel}</span></div>
            <div><strong>التاريخ:</strong> <span style="font-family: var(--font-en); color: var(--text-muted);">${sale.date}</span></div>
            <div><strong>الصيدلي:</strong> <span style="color: var(--text-muted);">د. أحمد كمال</span></div>
            ${isInsurance ? `<div style="grid-column: span 2; border-top: 1px dashed var(--panel-border); padding-top: 4px; margin-top: 4px;"><strong>الجهة الضامنة:</strong> <span style="font-weight: bold; color: var(--primary);">${sale.insuranceName}</span></div>` : ""}
        </div>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 0.75rem; direction: rtl; text-align: right;">
            <thead>
                <tr style="border-top: 1px dashed var(--panel-border); border-bottom: 1px dashed var(--panel-border);">
                    <th style="padding: 6px 0; text-align: right; color: var(--text-muted); font-weight: bold;">الصنف</th>
                    <th style="padding: 6px 0; text-align: center; color: var(--text-muted); width: 40px; font-weight: bold;">الكمية</th>
                    <th style="padding: 6px 0; text-align: left; color: var(--text-muted); width: 70px; font-weight: bold;">القيمة</th>
                </tr>
            </thead>
            <tbody>
                ${sale.items ? sale.items.map(item => `
                    <tr style="border-bottom: 1px solid rgba(0,0,0,0.02);">
                        <td style="padding: 6px 0; font-weight: bold; color: var(--text-main);">${item.name}</td>
                        <td style="padding: 6px 0; text-align: center; font-family: var(--font-en); font-weight: 700;">${item.qty}</td>
                        <td style="padding: 6px 0; text-align: left; font-family: var(--font-en); font-weight: 700; color: var(--text-main); white-space: nowrap;">${window.formatCurrency(item.price * item.qty)}</td>
                    </tr>
                `).join("") : `
                    <tr style="border-bottom: 1px solid rgba(0,0,0,0.02);">
                        <td style="padding: 6px 0; font-weight: bold; color: var(--text-main);">منتج مباع</td>
                        <td style="padding: 6px 0; text-align: center; font-family: var(--font-en); font-weight: 700;">${sale.itemsCount}</td>
                        <td style="padding: 6px 0; text-align: left; font-family: var(--font-en); font-weight: 700; color: var(--text-main); white-space: nowrap;">${window.formatCurrency(sale.total)}</td>
                    </tr>
                `}
            </tbody>
        </table>
        <div style="border-top: 1px dashed var(--panel-border); padding-top: 8px; font-size: 0.78rem; direction: rtl; text-align: right; display: flex; flex-direction: column; gap: 4px;">
            <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--text-muted);">المجموع الفرعي:</span>
                <span style="font-family: var(--font-en); font-weight: bold;">${window.formatCurrency(sale.total)}</span>
            </div>
            ${sale.insurancePaid > 0 ? `
            <div style="display: flex; justify-content: space-between; color: var(--primary);">
                <span>مساهمة شركة التأمين:</span>
                <span style="font-family: var(--font-en); font-weight: bold;">-${window.formatCurrency(sale.insurancePaid)}</span>
            </div>` : ""}
            <div style="display: flex; justify-content: space-between; font-size: 0.95rem; font-weight: 800; border-top: 2px solid var(--panel-border); padding-top: 6px; margin-top: 2px; color: var(--primary);">
                <span>${sale.paymentMethod === 'credit' ? 'المستحق على الحساب' : 'صافي المطلوب سداده'}:</span>
                <span style="font-family: var(--font-en);">${window.formatCurrency(sale.customerPays)}</span>
            </div>
        </div>
        <div style="text-align: center; margin-top: 15px; padding-top: 10px; border-top: 2px dashed var(--panel-border); display: flex; flex-direction: column; align-items: center; gap: 6px;">
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=RxFlowInvoice:${sale.id};Total:${sale.customerPays.toFixed(2)};Date:${encodeURIComponent(sale.date)}" style="width: 80px; height: 80px; border: 1px solid var(--panel-border); padding: 4px; border-radius: 6px; background: white;" alt="QR Code">
            <span style="font-size: 0.65rem; color: var(--text-muted);">فاتورة مبسطة خاضعة لمتطلبات الفوترة الإلكترونية</span>
            <div style="font-family: var(--font-en); font-size: 0.8rem; letter-spacing: 3px; color: var(--text-main); font-weight: bold; border: 1px solid var(--panel-border); padding: 2px 8px; border-radius: 4px; background: var(--bg-app); margin-top: 2px;">
                ||||||||| | || ||||| | || |||
            </div>
            <span style="font-size: 0.7rem; color: var(--text-muted); font-weight: bold; margin-top: 2px;">شفاكم الله وعافاكم! شكراً لزيارتكم</span>
        </div>
    `;
    
    document.getElementById("receiptModal").classList.add("active");
};

window.closeModal = function(id) {
    document.getElementById(id).classList.remove("active");
};

window.returnSaleInvoice = function(saleId) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        window.showToast("⚠️ حظر: ليس لديك صلاحية لإجراء عمليات المرتجعات!");
        return;
    }

    const sale = window.salesHistory.find(s => s.id === saleId);
    if (!sale) return;

    const confirmReturn = confirm(`هل أنت متأكد من إرجاع الفاتورة ${saleId} بالكامل بقيمة ${window.formatCurrency(sale.customerPays)}؟ سيتم إعادة الكميات للمخزون واسترجاع المبلغ من الخزينة.`);
    if (!confirmReturn) return;

    // Refund items back to stock
    if (sale.items) {
        sale.items.forEach(item => {
            const product = window.products.find(p => p.tradeName === item.name);
            if (product) {
                product.boxQty += item.qty;
                if (product.batches && product.batches.length > 0) {
                    product.batches[0].qty += item.qty;
                } else {
                    product.batches.push({
                        id: Math.floor(1000 + Math.random() * 9000),
                        batchNo: "B-RET",
                        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
                        qty: item.qty
                    });
                }
            }
        });
    }

    // Record as positive expense to reduce drawer (only if it was cash payment)
    if (sale.paymentMethod !== "credit" && sale.paymentMethod !== "digital") {
        window.expenses.push({
            id: window.expenses.length + 1,
            type: "other",
            val: sale.customerPays,
            desc: `مرتجع مبيعات الفاتورة ${saleId}`,
            user: window.currentUser.name,
            date: new Date().toTimeString().slice(0, 5)
        });
    }

    // If it was a credit sale, refund/reduce the patient's debt
    if (sale.paymentMethod === "credit" && window.patients) {
        const patient = window.patients.find(p => p.history.some(h => h.notes.includes(saleId)));
        if (patient) {
            patient.debt = Math.max(0, patient.debt - sale.customerPays);
            patient.lastActivity = new Date().toISOString().replace("T", " ").substring(0, 16);
            patient.history.push({
                date: patient.lastActivity,
                type: "payment",
                amount: sale.customerPays,
                method: "credit",
                notes: `مرتجع الفاتورة رقم #${saleId}`
            });
        }
    }

    // Mark as returned
    sale.returned = true;

    window.saveState();
    window.showToast(`تمت عملية إرجاع الفاتورة ${saleId} بالكامل بنجاح.`);
    window.logActivity("مرتجع مبيعات", `إرجاع الفاتورة رقم ${saleId} بقيمة ${window.formatCurrency(sale.customerPays)}`);

    renderFinancialPnLMatrix();
    renderPaymentCollectionMix();
    renderSalesHistoryTable();
    renderTopSoldDrugs();
    renderActivityLog();
};

function downloadInventoryReport() {
    let totalCostValue = 0;
    let totalSellValue = 0;
    let totalQty = 0;
    
    let tableRowsHtml = "";
    (window.products || []).forEach(p => {
        totalQty += p.boxQty;
        const sellPrice = p.prices.find(pr => pr.type === 'sell')?.val || 0;
        const costPrice = p.prices.find(pr => pr.type === 'cost')?.val || 0;
        totalCostValue += costPrice * p.boxQty;
        totalSellValue += sellPrice * p.boxQty;
        
        let catText = p.category === 'medicines' ? 'دواء' : p.category === 'cosmetics' ? 'تجميل' : 'مستلزمات';
        
        tableRowsHtml += `
            <tr>
                <td style="font-family: monospace;">${p.barcode || '-'}</td>
                <td><strong>${p.tradeName}</strong><br><span style="font-size:0.7rem;color:#666;">${p.scientificName}</span></td>
                <td>${catText}</td>
                <td style="font-family: monospace;">${costPrice.toFixed(2)} ج.م</td>
                <td style="font-family: monospace;">${sellPrice.toFixed(2)} ج.م</td>
                <td style="font-family: monospace; font-weight: bold; color: ${p.boxQty <= p.minStock ? '#dc2626' : '#1e293b'}">${p.boxQty} علبة</td>
                <td style="font-family: monospace; font-weight: bold;">${(sellPrice * p.boxQty).toFixed(2)} ج.م</td>
            </tr>
        `;
    });

    const reportWindow = window.open("", "_blank");
    reportWindow.document.write(`
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>تقرير الجرد السنوي للمخزون - صيدلية RxFlow</title>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; direction: rtl; padding: 30px; color: #1e293b; background: #fff; }
                .header { text-align: center; border-bottom: 2px dashed #7c3aed; padding-bottom: 15px; margin-bottom: 25px; }
                .header h1 { margin: 0; color: #7c3aed; font-size: 1.8rem; }
                .header p { margin: 6px 0 0; color: #64748b; font-size: 0.88rem; }
                .meta-info { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 25px; font-size: 0.85rem; background: #f8fafc; padding: 15px; border-radius: 12px; border: 1px solid #e2e8f0; }
                .meta-info div { display: flex; flex-direction: column; gap: 4px; }
                .meta-info div span { color: #64748b; font-size: 0.75rem; }
                .meta-info div strong { color: #0f172a; font-size: 1rem; }
                table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 0.82rem; }
                th, td { padding: 12px 10px; text-align: right; border-bottom: 1px solid #e2e8f0; }
                th { background-color: #f1f5f9; color: #475569; font-weight: 700; }
                tr:nth-child(even) { background-color: #f8fafc; }
                .footer { text-align: center; margin-top: 40px; font-size: 0.75rem; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 15px; }
            </style>
        </head>
        <body onload="window.print()">
            <div class="header">
                <h1>تقرير الجرد السنوي للمخزون</h1>
                <p>صيدلية RxFlow الطبية المتكاملة | تاريخ استخراج التقرير: ${new Date().toISOString().slice(0,10)}</p>
            </div>
            
            <div class="meta-info">
                <div><span>إجمالي الأصناف</span><strong>${window.products.length} صنف</strong></div>
                <div><span>إجمالي كمية المخزون</span><strong>${totalQty} علبة</strong></div>
                <div><span>قيمة المخزون (سعر التكلفة)</span><strong>${totalCostValue.toFixed(2)} ج.م</strong></div>
                <div><span>قيمة المخزون (سعر البيع)</span><strong>${totalSellValue.toFixed(2)} ج.م</strong></div>
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th>الباركود</th>
                        <th>اسم الدواء العلمي والتجاري</th>
                        <th>التصنيف</th>
                        <th>سعر التكلفة</th>
                        <th>سعر البيع</th>
                        <th>الكمية المتاحة</th>
                        <th>إجمالي القيمة (بيع)</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRowsHtml}
                </tbody>
            </table>
            
            <div class="footer">
                <p>تم استخراج هذا التقرير آلياً من نظام إدارة الصيدلية RxFlow. صفحة 1 من 1</p>
            </div>
        </body>
        </html>
    `);
    reportWindow.document.close();
}

function downloadSuppliersReport() {
    let totalLiabilities = 0;
    let tableSuppliersHtml = "";
    (window.suppliers || []).forEach(s => {
        totalLiabilities += s.balance;
        const isDebtor = s.balance < 0;
        tableSuppliersHtml += `
            <tr>
                <td><strong>${s.name}</strong></td>
                <td style="font-family: monospace;">${s.contact || '-'}</td>
                <td>${s.address || '-'}</td>
                <td style="font-family: monospace; font-weight: bold; color: ${isDebtor ? '#dc2626' : '#16a34a'}">
                    ${Math.abs(s.balance).toFixed(2)} ج.م ${isDebtor ? '(مستحق له)' : '(مسدد)'}
                </td>
            </tr>
        `;
    });

    let totalPurchases = 0;
    let tableInvoicesHtml = "";
    (window.purchaseInvoices || []).forEach(inv => {
        totalPurchases += inv.total;
        tableInvoicesHtml += `
            <tr>
                <td style="font-family: monospace; font-weight: bold;">${inv.id}</td>
                <td><strong>${inv.supplierName}</strong></td>
                <td style="font-family: monospace;">${inv.date}</td>
                <td>${inv.paymentType === 'cash' ? 'نقدي مسدد' : 'أجل على الحساب'}</td>
                <td style="font-family: monospace; font-weight: bold;">${inv.total.toFixed(2)} ج.م</td>
            </tr>
        `;
    });

    const reportWindow = window.open("", "_blank");
    reportWindow.document.write(`
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>تقرير شحنات الموردين والمدفوعات - صيدلية RxFlow</title>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; direction: rtl; padding: 30px; color: #1e293b; background: #fff; }
                .header { text-align: center; border-bottom: 2px dashed #3b82f6; padding-bottom: 15px; margin-bottom: 25px; }
                .header h1 { margin: 0; color: #3b82f6; font-size: 1.8rem; }
                .header p { margin: 6px 0 0; color: #64748b; font-size: 0.88rem; }
                .section-title { font-size: 1.1rem; color: #1e293b; border-right: 4px solid #3b82f6; padding-right: 10px; margin-top: 30px; margin-bottom: 15px; font-weight: bold; }
                .meta-info { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 25px; font-size: 0.85rem; background: #f8fafc; padding: 15px; border-radius: 12px; border: 1px solid #e2e8f0; }
                .meta-info div { display: flex; flex-direction: column; gap: 4px; }
                .meta-info div span { color: #64748b; font-size: 0.75rem; }
                .meta-info div strong { color: #0f172a; font-size: 1rem; }
                table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.82rem; }
                th, td { padding: 12px 10px; text-align: right; border-bottom: 1px solid #e2e8f0; }
                th { background-color: #f1f5f9; color: #475569; font-weight: 700; }
                tr:nth-child(even) { background-color: #f8fafc; }
                .footer { text-align: center; margin-top: 40px; font-size: 0.75rem; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 15px; }
            </style>
        </head>
        <body onload="window.print()">
            <div class="header">
                <h1>تقرير شحنات الموردين والمدفوعات والتسويات</h1>
                <p>صيدلية RxFlow الطبية المتكاملة | تاريخ استخراج التقرير: ${new Date().toISOString().slice(0,10)}</p>
            </div>
            
            <div class="meta-info">
                <div><span>إجمالي الموردين</span><strong>${(window.suppliers || []).length} شركة توريد</strong></div>
                <div><span>إجمالي المستحقات المطلوبة للموردين</span><strong>${Math.abs(totalLiabilities).toFixed(2)} ج.م</strong></div>
                <div><span>إجمالي المشتريات المستلمة</span><strong>${totalPurchases.toFixed(2)} ج.م</strong></div>
            </div>
            
            <div class="section-title">حسابات شركات الأدوية والموردين المسجلين</div>
            <table>
                <thead>
                    <tr>
                        <th>اسم شركة التوريد</th>
                        <th>رقم الهاتف للتواصل</th>
                        <th>العنوان والمقر</th>
                        <th>الرصيد المالي المستحق</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableSuppliersHtml}
                </tbody>
            </table>
            
            <div class="section-title">سجل فواتير التوريد وشحنات الأدوية المستلمة</div>
            <table>
                <thead>
                    <tr>
                        <th>رقم الفاتورة</th>
                        <th>المورد</th>
                        <th>تاريخ التوريد</th>
                        <th>طريقة الدفع</th>
                        <th>القيمة الإجمالية للفاتورة</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableInvoicesHtml || '<tr><td colspan="5" style="text-align:center;color:#64748b;">لا توجد فواتير توريد مسجلة حالياً.</td></tr>'}
                </tbody>
            </table>
            
            <div class="footer">
                <p>تم استخراج هذا التقرير آلياً من نظام إدارة الصيدلية RxFlow. صفحة 1 من 1</p>
            </div>
        </body>
        </html>
    `);
    reportWindow.document.close();
}

function downloadProfitLossReport() {
    const isAdmin = window.currentUser && (window.currentUser.role === 'admin' || window.currentUser.role === 'super_admin');
    const filteredSales = isAdmin 
        ? (window.salesHistory || []) 
        : (window.salesHistory || []).filter(s => s.user === window.currentUser?.name);

    const totalSales = filteredSales.reduce((acc, sale) => acc + (sale.returned === true ? 0 : sale.customerPays), 0);
    const totalExpenses = (window.expenses || []).reduce((acc, e) => acc + (e.val || 0), 0);
    const netProfit = totalSales - totalExpenses;
    
    let csvContent = "";
    csvContent += `"تقرير الأرباح والخسائر - صيدلية RxFlow"\n`;
    csvContent += `"تاريخ التقرير:","${new Date().toISOString().slice(0,10)}"\n`;
    csvContent += `\n`;
    
    csvContent += `"الملخص المالي الإجمالي"\n`;
    csvContent += `"إجمالي المبيعات","إجمالي المصروفات","صافي الأرباح والتدفقات"\n`;
    csvContent += `"${totalSales.toFixed(2)} ج.م","${totalExpenses.toFixed(2)} ج.م","${netProfit.toFixed(2)} ج.م"\n`;
    csvContent += `\n`;
    
    csvContent += `"سجل فواتير المبيعات"\n`;
    csvContent += `"رقم الفاتورة","التاريخ والوقت","البائع","طريقة الدفع","القيمة الإجمالية","الحالة"\n`;
    filteredSales.forEach(s => {
        const statusText = s.returned ? "مرتجعة" : "نشطة";
        const methodText = s.insuranceName 
            ? `تأمين (${s.insuranceName})` 
            : s.paymentMethod === 'card' 
            ? 'شبكة/فيزا' 
            : s.paymentMethod === 'digital' 
            ? 'دفع رقمي' 
            : s.paymentMethod === 'credit' 
            ? 'آجل' 
            : 'نقدي';
        csvContent += `"${s.id}","${s.date}","${s.user || 'د. أحمد كمال'}","${methodText}","${s.customerPays.toFixed(2)} ج.م","${statusText}"\n`;
    });
    csvContent += `\n`;
    
    csvContent += `"سجل المصروفات والنفقات"\n`;
    csvContent += `"رقم السند","التوقيت","المسؤول","نوع المصروف","البيان والوصف","القيمة المصروفة"\n`;
    (window.expenses || []).forEach(e => {
        let typeText = "أخرى";
        if (e.type === 'electricity') typeText = 'كهرباء ومرافق';
        else if (e.type === 'rent') typeText = 'إيجار المقر';
        else if (e.type === 'salary') typeText = 'سلف موظفين';
        else if (e.type === 'tea') typeText = 'ضيافة ونثريات';
        else if (e.type === 'return' || e.desc.includes("مرتجع")) {
            typeText = 'مرتجع مبيعات';
        }
        csvContent += `"${e.id}","${e.date || 'غير محدد'}","${e.user || 'النظام'}","${typeText}","${e.desc}","${e.val.toFixed(2)} ج.م"\n`;
    });
    
    const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `profit_loss_report_${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    window.showToast("✅ تم تصدير تقرير الحسابات والأرباح كملف CSV بنجاح!");
}
