// ==========================================================================
// RxFlow PHARMACY - Purchases Screen Logic (purchases.js)
// ==========================================================================

let activeSupplierIdForPay = null;
let activeInvoicePayFilter = "all";

function isPurAr() {
    return document.documentElement.lang === "ar" || window.currentSystemLang === "ar";
}

function escapePurHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function updatePurchasesSummaryKpis() {
    const suppliers = window.suppliers || [];
    const invoices = window.purchaseInvoices || [];

    const totalSuppliers = suppliers.length;
    const totalPayables = suppliers.reduce((acc, s) => acc + (Number(s.balance || 0) < 0 ? Math.abs(Number(s.balance || 0)) : 0), 0);
    const totalInvoices = invoices.length;
    const totalPurchases = invoices.reduce((acc, inv) => acc + Number(inv.total || 0), 0);
    const fmt = (v) => (typeof window.formatCurrency === "function" ? window.formatCurrency(v) : Number(v || 0).toFixed(2));

    const elSupp = document.getElementById("purTotalSuppliersCount");
    const elPay = document.getElementById("purTotalPayablesVal");
    const elInv = document.getElementById("purTotalInvoicesCount");
    const elTot = document.getElementById("purTotalPurchasesVal");

    if (elSupp) elSupp.innerText = String(totalSuppliers);
    if (elPay) elPay.innerText = fmt(totalPayables);
    if (elInv) elInv.innerText = String(totalInvoices);
    if (elTot) elTot.innerText = fmt(totalPurchases);
}

window.filterPurchaseInvoices = function (payType, btnEl) {
    activeInvoicePayFilter = payType || "all";
    document.querySelectorAll("#purInvoiceFilterPills .pat-filter-pill").forEach((pill) => {
        pill.classList.remove("active");
    });
    if (btnEl) btnEl.classList.add("active");
    window.renderRecentInvoicesTable();
};

window.openInvoiceForSupplier = function (supplierId) {
    window.showPurchaseInvoiceModal();
    const sSelect = document.getElementById("piSupplier");
    if (sSelect) {
        sSelect.value = String(supplierId);
        if (typeof window.updatePurchaseInvoiceFormPreview === "function") {
            window.updatePurchaseInvoiceFormPreview();
        }
    }
};

document.addEventListener("DOMContentLoaded", function() {
    // Check permission
    if (!window.checkPagePermission("purchases")) return;

    // Load elements
    renderSupplierTable();
    renderRecentInvoicesTable();
    updatePurchasesSummaryKpis();

    // Bind Add Supplier Form with JQuery Validate
    if ($("#addSupplierForm").length) {
        $("#addSupplierForm").validate({
            rules: {
                suppName: "required",
                suppContact: "required",
                suppAddress: "required"
            },
            errorElement: 'span',
            errorPlacement: function (error, element) {
                error.addClass('error');
                error.insertAfter(element);
            },
            submitHandler: function (form) {
                if (window.currentUser && window.currentUser.role !== "admin") {
                    const perms = window.rolePermissions[window.currentUser.role]?.inventory;
                    if (perms && perms.add === false) {
                        window.showToast("⚠️ حظر: ليس لديك صلاحية لإضافة موردين!");
                        return;
                    }
                }

                const name = document.getElementById("suppName").value.trim();
                const contact = document.getElementById("suppContact").value.trim();
                const email = document.getElementById("suppEmail").value.trim();
                const address = document.getElementById("suppAddress").value.trim();
                
                const newId = window.suppliers.length + 1;
                window.suppliers.push({
                    id: newId,
                    name: name,
                    contact: contact,
                    email: email,
                    address: address,
                    balance: 0
                });
                
                window.saveState();
                window.showToast(`تم تسجيل المورد الجديد ${name} بنجاح`);
                window.logActivity("تسجيل مورد", `إضافة شركة توريد جديدة باسم: ${name}`);
                
                document.getElementById("supplierModal").classList.remove("active");
                form.reset();
                
                renderSupplierTable();
                window.updatePurchaseInvoiceFormPreview();
            }
        });
    }

    // Bind Edit Supplier Form with JQuery Validate
    if ($("#editSupplierForm").length) {
        $("#editSupplierForm").validate({
            rules: {
                editSuppName: "required",
                editSuppContact: "required",
                editSuppAddress: "required"
            },
            errorElement: 'span',
            errorPlacement: function (error, element) {
                error.addClass('error');
                error.insertAfter(element);
            },
            submitHandler: function (form) {
                if (window.currentUser && window.currentUser.role !== "admin") {
                    const perms = window.rolePermissions[window.currentUser.role]?.inventory;
                    if (perms && perms.edit === false) {
                        window.showToast("⚠️ حظر: ليس لديك صلاحية لتعديل بيانات الموردين!");
                        return;
                    }
                }

                const id = parseInt(document.getElementById("editSuppId").value);
                const name = document.getElementById("editSuppName").value.trim();
                const contact = document.getElementById("editSuppContact").value.trim();
                const email = document.getElementById("editSuppEmail").value.trim();
                const address = document.getElementById("editSuppAddress").value.trim();

                const supp = window.suppliers.find(s => s.id === id);
                if (supp) {
                    supp.name = name;
                    supp.contact = contact;
                    supp.email = email;
                    supp.address = address;

                    window.saveState();
                    window.showToast(`تم تعديل بيانات المورد ${name} بنجاح`);
                    window.logActivity("تعديل مورد", `تعديل بيانات المورد: ${name}`);

                    document.getElementById("editSupplierModal").classList.remove("active");
                    form.reset();

                    renderSupplierTable();
                    if (typeof window.updatePurchaseInvoiceFormPreview === 'function') {
                        window.updatePurchaseInvoiceFormPreview();
                    }
                }
            }
        });
    }

    // Bind Purchase Invoice Form with JQuery Validate
    if ($("#purchaseInvoiceForm").length) {
        $("#purchaseInvoiceForm").validate({
            rules: {
                piQty: { required: true, min: 1 },
                piCost: { required: true, min: 0.1 },
                piBatchNo: {
                    required: function() {
                        return $("#piBatchSelectDropdown").val() === "new";
                    }
                },
                piExpiry: {
                    required: function() {
                        return $("#piBatchSelectDropdown").val() === "new";
                    }
                }
            },
            errorElement: 'span',
            errorPlacement: function (error, element) {
                error.addClass('error');
                error.insertAfter(element);
            },
            submitHandler: function (form) {
                if (window.currentUser && window.currentUser.role !== "admin") {
                    const perms = window.rolePermissions[window.currentUser.role]?.inventory;
                    if (perms && perms.add === false) {
                        window.showToast("⚠️ حظر: ليس لديك صلاحية لتسجيل فواتير توريد!");
                        return;
                    }
                }

                if (!window.tempPurchaseItems || window.tempPurchaseItems.length === 0) {
                    window.showToast("⚠️ خطأ: يجب إضافة صنف واحد على الأقل للفاتورة!");
                    return;
                }

                const sId = parseInt(document.getElementById("piSupplier").value);
                const type = document.getElementById("piPaymentType").value;
                
                const supplier = window.suppliers.find(s => s.id === sId);
                if (!supplier) {
                    window.showToast("⚠️ خطأ: المورد غير موجود!");
                    return;
                }
                
                const newInvId = "INV-" + Math.floor(1000 + Math.random() * 9000);
                let total = 0;
                const savedItems = [];

                // Process each item in the temp list
                window.tempPurchaseItems.forEach(item => {
                    const product = window.products.find(p => p.id === item.productId);
                    if (product) {
                        const itemTotal = item.qty * item.cost;
                        total += itemTotal;

                        // Add product stock
                        product.boxQty += item.qty;

                        if (item.isNewBatch) {
                            product.batches.push({
                                id: Math.floor(1000 + Math.random() * 9000),
                                batchNo: item.batchNo,
                                expiryDate: item.expiry,
                                qty: item.qty
                            });
                        } else {
                            const existingBatch = product.batches.find(b => b.batchNo === item.batchNo);
                            if (existingBatch) {
                                existingBatch.qty += item.qty;
                            } else {
                                product.batches.push({
                                    id: Math.floor(1000 + Math.random() * 9000),
                                    batchNo: item.batchNo,
                                    expiryDate: item.expiry || new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString().slice(0, 10),
                                    qty: item.qty
                                });
                            }
                        }

                        savedItems.push({
                            productName: product.tradeName,
                            qty: item.qty,
                            cost: item.cost,
                            batchNo: item.batchNo,
                            expiry: item.expiry
                        });
                    }
                });
                
                if (type === "cash") {
                    // Deduct from shifts / drawer cash
                    window.expenses.push({
                        id: window.expenses.length + 1,
                        type: "other",
                        val: total,
                        desc: `دفع كاش فاتورة توريد ${newInvId} للمورد ${supplier.name}`,
                        user: window.currentUser.name,
                        date: new Date().toTimeString().slice(0, 5)
                    });
                } else {
                    // Increase liability
                    supplier.balance -= total;
                }
                
                window.purchaseInvoices.push({
                    id: newInvId,
                    supplierName: supplier.name,
                    date: new Date().toISOString().slice(0, 10),
                    total: total,
                    itemsCount: savedItems.length,
                    paymentType: type,
                    status: "مستلمة",
                    items: savedItems
                });
                
                window.saveState();

                window.showToast(`تم توريد المنتجات وتسجيل الفاتورة بنجاح بالرمز ${newInvId}`);
                window.logActivity("توريد فاتورة", `فاتورة ${newInvId} من ${supplier.name} بقيمة ${window.formatCurrency(total)} لعدد ${savedItems.length} أصناف`);
                
                document.getElementById("purchaseInvoiceModal").classList.remove("active");
                form.reset();
                window.tempPurchaseItems = [];
                
                renderSupplierTable();
                renderRecentInvoicesTable();
                
                // Auto launch visual walkthrough step
                window.showWalkthroughModal(newInvId);
            }
        });
    }

    // Bind Supplier Settle Pay Form with JQuery Validate
    if ($("#supplierPayForm").length) {
        $("#supplierPayForm").validate({
            rules: {
                payAmount: { required: true, min: 0.01 }
            },
            errorElement: 'span',
            errorPlacement: function (error, element) {
                error.addClass('error');
                error.insertAfter(element);
            },
            submitHandler: function (form) {
                const amount = parseFloat(document.getElementById("payAmount").value);
                const supp = window.suppliers.find(s => s.id === activeSupplierIdForPay);
                
                if (supp) {
                    supp.balance += amount; // settle liabilities
                    
                    // Add expense record
                    window.expenses.push({
                        id: window.expenses.length + 1,
                        type: "other",
                        val: amount,
                        desc: `سداد مستحقات شركة ${supp.name}`,
                        user: window.currentUser.name,
                        date: new Date().toTimeString().slice(0, 5)
                    });

                    window.saveState();
                    window.showToast(`تم دفع مبلغ ${amount} ج.م للمورد ${supp.name} وتسجيل التسوية`);
                    window.logActivity("تسوية مورد", `دفع مبلغ ${window.formatCurrency(amount)} تسوية لحساب شركة ${supp.name}`);
                    
                    document.getElementById("supplierPayModal").classList.remove("active");
                    form.reset();
                    
                    renderSupplierTable();
                }
            }
        });
    }
});

window.renderSupplierTable = renderSupplierTable;
function renderSupplierTable() {
    const isAr = isPurAr();
    const grid = document.getElementById("suppliersCardsGrid");
    const legacyTbody = document.getElementById("suppliersTableBody");
    const query = (document.getElementById("purSupplierSearchInput")?.value || "").trim().toLowerCase();

    const filteredSuppliers = (window.suppliers || []).filter((s) => {
        if (!query) return true;
        return `${s.name || ""} ${s.contact || ""} ${s.email || ""} ${s.address || ""}`.toLowerCase().includes(query);
    });

    updatePurchasesSummaryKpis();

    if (grid) {
        grid.innerHTML = "";
        if (filteredSuppliers.length === 0) {
            grid.innerHTML = `
                <div class="widget-card" style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: var(--text-muted);">
                    <i class="fas fa-truck" style="font-size: 2rem; margin-bottom: 0.5rem; color: var(--panel-border);"></i>
                    <div>${isAr ? "لا يوجد موردون مطابقون لعملية البحث." : "No matching suppliers found."}</div>
                </div>
            `;
        } else {
            filteredSuppliers.forEach((s) => {
                const isDebtor = Number(s.balance || 0) < 0;
                const firstChar = Array.from(s.name || "S")[0] || "S";
                const card = document.createElement("div");
                card.className = "pur-supplier-card";
                card.innerHTML = `
                    <div class="pur-card-head">
                        <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1;">
                            <div class="pur-card-avatar">${escapePurHtml(firstChar)}</div>
                            <div style="min-width: 0;">
                                <strong style="display: block; font-size: 0.92rem; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapePurHtml(s.name)}</strong>
                                <span style="font-size: 0.72rem; color: var(--text-muted);">${escapePurHtml(s.address || "-")}</span>
                            </div>
                        </div>
                        <span class="badge-custom ${isDebtor ? "danger" : "success"}" style="font-size: 0.68rem; flex-shrink: 0;">
                            ${isDebtor ? (isAr ? "مستحق له" : "Payable") : isAr ? "مسدد" : "Settled"}
                        </span>
                    </div>

                    <div class="pur-card-meta">
                        <div><i class="fas fa-phone-alt" style="margin-inline-end: 5px; color: var(--primary);"></i> <span style="font-family: var(--font-en); font-weight: 700; color: var(--text-main);">${escapePurHtml(s.contact || "-")}</span></div>
                        <div style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"><i class="fas fa-envelope" style="margin-inline-end: 5px; color: var(--primary);"></i> <span style="font-family: var(--font-en);">${escapePurHtml(s.email || "-")}</span></div>
                    </div>

                    <div class="pur-card-balance-box">
                        <span style="color: var(--text-muted); font-weight: 600;">${isAr ? "حالة الرصيد:" : "Balance:"}</span>
                        <strong style="font-family: var(--font-en); font-weight: 800; color: ${isDebtor ? "var(--danger)" : "var(--success)"};">
                            ${window.formatCurrency(s.balance)}
                        </strong>
                    </div>

                    <div class="pur-card-actions">
                        <button type="button" class="btn-primary" style="flex: 1; padding: 6px 8px; font-size: 0.74rem; background: var(--secondary); border-color: var(--secondary);" onclick="paySupplierModal(${s.id})">
                            <i class="fas fa-hand-holding-usd"></i> ${isAr ? "تسوية" : "Settle"}
                        </button>
                        <button type="button" class="btn-secondary" style="flex: 1; padding: 6px 8px; font-size: 0.74rem; color: var(--primary);" onclick="window.openInvoiceForSupplier(${s.id})">
                            <i class="fas fa-file-invoice"></i> ${isAr ? "+ فاتورة" : "+ Invoice"}
                        </button>
                        <button type="button" class="btn-secondary" style="padding: 6px 9px; font-size: 0.74rem; color: var(--warning-text);" onclick="showEditSupplierModal(${s.id})" title="${isAr ? "تعديل" : "Edit"}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button type="button" class="btn-secondary" style="padding: 6px 9px; font-size: 0.74rem; color: var(--danger);" onclick="deleteSupplier(${s.id})" title="${isAr ? "حذف" : "Delete"}">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                `;
                grid.appendChild(card);
            });
        }
    }

    if (legacyTbody) {
        legacyTbody.innerHTML = "";
    }
}

window.renderRecentInvoicesTable = renderRecentInvoicesTable;
function renderRecentInvoicesTable() {
    const tbody = document.getElementById("purchasesTableBody");
    if (!tbody) return;

    const isAr = isPurAr();
    const query = (document.getElementById("purInvoiceSearchInput")?.value || "").trim().toLowerCase();
    const filtered = (window.purchaseInvoices || []).filter((inv) => {
        const matchesPay = activeInvoicePayFilter === "all" || inv.paymentType === activeInvoicePayFilter;
        const hay = `${inv.id || ""} ${inv.supplierName || ""} ${inv.date || ""}`.toLowerCase();
        const matchesQuery = !query || hay.includes(query);
        return matchesPay && matchesQuery;
    });

    updatePurchasesSummaryKpis();
    tbody.innerHTML = "";

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">${isAr ? "لا توجد فواتير توريد مطابقة." : "No matching purchase invoices found."}</td></tr>`;
        return;
    }

    filtered.forEach((inv) => {
        const tr = document.createElement("tr");
        const isCash = inv.paymentType === "cash";
        tr.innerHTML = `
            <td><span style="font-family: monospace; font-weight: 700; color: var(--primary);">${escapePurHtml(inv.id)}</span></td>
            <td><strong>${escapePurHtml(inv.supplierName)}</strong></td>
            <td style="font-family: var(--font-en);">${escapePurHtml(inv.date)}</td>
            <td style="font-family: var(--font-en); font-weight: bold; white-space: nowrap;">${window.formatCurrency(inv.total)}</td>
            <td>
                <span class="badge-custom ${isCash ? "success" : "warning"}">
                    ${isCash ? (isAr ? "نقدي مسدد" : "Cash Paid") : isAr ? "أجل على الحساب" : "Credit"}
                </span>
            </td>
            <td>
                <button type="button" class="btn-secondary" style="padding: 4px 10px; font-size: 0.74rem; color: var(--primary);" onclick="showWalkthroughModal('${escapePurHtml(inv.id)}')">
                    <i class="fas fa-route"></i> ${isAr ? "تتبع" : "Track"}
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

window.tempPurchaseItems = [];

window.showPurchaseInvoiceModal = function() {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.inventory;
        if (perms && perms.add === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لتسجيل فواتير توريد!");
            return;
        }
    }
    window.tempPurchaseItems = [];
    
    if ($("#purchaseInvoiceForm").length) {
        const validator = $("#purchaseInvoiceForm").validate();
        validator.resetForm();
        $("#purchaseInvoiceForm").find('.error').removeClass('error');
    }

    // Populate select elements
    const sSelect = document.getElementById("piSupplier");
    sSelect.innerHTML = window.suppliers.map(s => `<option value="${s.id}">${s.name}</option>`).join("");
    
    const pSelect = document.getElementById("piProduct");
    pSelect.innerHTML = window.products.map(p => `<option value="${p.id}">${p.tradeName}</option>`).join("");
    
    // Initialize batch dropdown
    window.handlePurchaseProductChange();
    window.renderTempPurchaseItems();

    document.getElementById("purchaseInvoiceModal").classList.add("active");
    window.updatePurchaseInvoiceFormPreview();
};

window.handlePurchaseProductChange = function() {
    const pId = parseInt(document.getElementById("piProduct").value);
    const prod = window.products.find(p => p.id === pId);
    
    const dropdown = document.getElementById("piBatchSelectDropdown");
    if (dropdown) {
        dropdown.innerHTML = '<option value="new">-- تشغيلة جديدة (أدخل البيانات أدناه) --</option>';
        
        // 1. Add batches of this product that are already added in the current temporary invoice
        if (window.tempPurchaseItems) {
            const currentTempItems = window.tempPurchaseItems.filter(item => item.productId === pId);
            currentTempItems.forEach(item => {
                const optVal = item.batchNo;
                const exists = Array.from(dropdown.options).some(opt => opt.value === optVal);
                if (!exists) {
                    dropdown.innerHTML += `<option value="${optVal}">${optVal} (مضافة في هذه الفاتورة)</option>`;
                }
            });
        }

        // 2. Add existing database batches
        if (prod && prod.batches) {
            prod.batches.forEach(b => {
                const optVal = b.batchNo;
                const exists = Array.from(dropdown.options).some(opt => opt.value === optVal);
                if (!exists) {
                    dropdown.innerHTML += `<option value="${optVal}">${optVal} (تنتهي في ${b.expiryDate})</option>`;
                }
            });
        }
    }
    
    // Auto populate default cost price from prices array type = 'cost'
    if (prod && prod.prices && prod.prices[1]) {
        document.getElementById("piCost").value = prod.prices[1].val;
    } else {
        document.getElementById("piCost").value = 10;
    }
    
    // Reset fields
    document.getElementById("piBatchNo").value = "";
    document.getElementById("piBatchNo").disabled = false;
    document.getElementById("piExpiry").value = "";
    document.getElementById("piExpiry").disabled = false;
};

window.handlePurchaseBatchSelectChange = function(value) {
    const pId = parseInt(document.getElementById("piProduct").value);
    const prod = window.products.find(p => p.id === pId);
    if (!prod) return;

    if (value === "new") {
        document.getElementById("piBatchNo").value = "";
        document.getElementById("piBatchNo").disabled = false;
        document.getElementById("piBatchNo").required = true;
        document.getElementById("piExpiry").value = "";
        document.getElementById("piExpiry").disabled = false;
        document.getElementById("piExpiry").required = true;
    } else {
        // Find batch expiry either in temp items or database
        let expiryDate = "";
        const tempItem = window.tempPurchaseItems.find(item => item.productId === pId && item.batchNo === value);
        if (tempItem) {
            expiryDate = tempItem.expiry;
        } else {
            const dbBatch = prod.batches.find(b => b.batchNo === value);
            if (dbBatch) {
                expiryDate = dbBatch.expiryDate;
            }
        }

        document.getElementById("piBatchNo").value = value;
        document.getElementById("piBatchNo").disabled = true;
        document.getElementById("piBatchNo").required = false;
        document.getElementById("piExpiry").value = expiryDate;
        document.getElementById("piExpiry").disabled = true;
        document.getElementById("piExpiry").required = false;
    }
};

window.addPurchaseItemToTempList = function() {
    const pId = parseInt(document.getElementById("piProduct").value);
    const qty = parseInt(document.getElementById("piQty").value) || 0;
    const cost = parseFloat(document.getElementById("piCost").value) || 0;
    const selectedBatchVal = document.getElementById("piBatchSelectDropdown").value;
    const batchNo = document.getElementById("piBatchNo").value.trim();
    const expiry = document.getElementById("piExpiry").value;

    const product = window.products.find(p => p.id === pId);
    if (!product) {
        window.showToast("⚠️ الرجاء اختيار الدواء أولاً!");
        return;
    }

    if ($("#purchaseInvoiceForm").length) {
        const validator = $("#purchaseInvoiceForm").validate();
        const validQty = validator.element("#piQty");
        const validCost = validator.element("#piCost");
        const validBatch = validator.element("#piBatchNo");
        const validExpiry = validator.element("#piExpiry");
        if (!validQty || !validCost || !validBatch || !validExpiry) {
            return;
        }
    }
    
    const targetBatchNo = selectedBatchVal === "new" ? batchNo : selectedBatchVal;

    // Check if the item with same product and batch already exists in current temp list
    const existingIndex = window.tempPurchaseItems.findIndex(item => item.productId === pId && item.batchNo === targetBatchNo);
    
    if (existingIndex > -1) {
        // Merge quantities and update cost
        window.tempPurchaseItems[existingIndex].qty += qty;
        window.tempPurchaseItems[existingIndex].cost = cost; // update to latest cost
        window.showToast(`✅ تم دمج وتعديل كمية ${product.tradeName} بالتشغيلة ${targetBatchNo}`);
    } else {
        // Add new item
        window.tempPurchaseItems.push({
            productId: pId,
            productName: product.tradeName,
            qty: qty,
            cost: cost,
            batchNo: targetBatchNo,
            expiry: expiry || (selectedBatchVal !== "new" ? document.getElementById("piExpiry").value : ""),
            isNewBatch: selectedBatchVal === "new"
        });
        window.showToast(`✅ تم إضافة ${product.tradeName} لقائمة الفاتورة`);
    }

    window.renderTempPurchaseItems();
    window.updatePurchaseInvoiceFormPreview();

    // Reset fields for the next product
    document.getElementById("piQty").value = 10;
    document.getElementById("piBatchSelectDropdown").value = "new";
    window.handlePurchaseBatchSelectChange("new");
    window.handlePurchaseProductChange();
};

window.renderTempPurchaseItems = function() {
    const tbody = document.getElementById("tempPurchaseItemsTableBody");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    if (window.tempPurchaseItems.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 12px;">لم يتم إضافة أي أصناف بعد</td></tr>`;
        return;
    }

    window.tempPurchaseItems.forEach((item, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td style="padding: 6px 10px; border-bottom: 1px solid rgba(0,0,0,0.02);"><strong>${item.productName}</strong></td>
            <td style="padding: 6px 10px; border-bottom: 1px solid rgba(0,0,0,0.02); text-align: center;">${item.qty} علبة</td>
            <td style="padding: 6px 10px; border-bottom: 1px solid rgba(0,0,0,0.02); text-align: center; font-family: var(--font-en); font-weight: bold; white-space: nowrap;">${window.formatCurrency(item.cost)}</td>
            <td style="padding: 6px 10px; border-bottom: 1px solid rgba(0,0,0,0.02); text-align: center;">
                <span class="badge-custom info" style="font-size: 0.65rem; padding: 2px 6px;">${item.batchNo}</span>
            </td>
            <td style="padding: 6px 10px; border-bottom: 1px solid rgba(0,0,0,0.02); text-align: center;">
                <button type="button" class="qty-btn" onclick="window.deleteTempPurchaseItem(${index})" style="background: transparent; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; width: auto; height: auto; padding: 4px;">
                    <i class="fas fa-trash-alt" style="color: var(--danger); font-size: 0.85rem;"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
};

window.deleteTempPurchaseItem = function(index) {
    window.tempPurchaseItems.splice(index, 1);
    window.renderTempPurchaseItems();
    window.updatePurchaseInvoiceFormPreview();
};

window.showAddSupplierModal = function() {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.inventory;
        if (perms && perms.add === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لإضافة موردين!");
            return;
        }
    }
    if ($("#addSupplierForm").length) {
        const validator = $("#addSupplierForm").validate();
        validator.resetForm();
        $("#addSupplierForm").find('.error').removeClass('error');
    }
    document.getElementById("supplierModal").classList.add("active");
};

window.updatePurchaseInvoiceFormPreview = function() {
    const type = document.getElementById("piPaymentType").value;
    const total = window.tempPurchaseItems.reduce((sum, item) => sum + (item.qty * item.cost), 0);
    
    const div = document.getElementById("purchaseInvoiceFormPreview");
    if (div) {
        div.innerHTML = `
            <strong>ملخص الفاتورة الإجمالي:</strong><br>
            عدد الأصناف المضافة: <span style="font-weight: bold; color: var(--primary);">${window.tempPurchaseItems.length}</span> صنف<br>
            القيمة الإجمالية للتوريد: <span style="font-family: var(--font-en); font-weight: bold; color: var(--success);">${window.formatCurrency(total)}</span><br>
            طريقة الدفع والأثر المالي: <span style="color: ${type === 'cash' ? 'var(--danger)' : 'var(--warning-text)'}; font-weight: bold;">
                ${type === 'cash' ? 'سيتم خصم المبلغ فوراً من الخزينة بالدرج' : 'سيتم قيد القيمة كدين مستحق لشركة الأدوية'}
            </span>
        `;
    }
};

window.paySupplierModal = function(supplierId) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.inventory;
        if (perms && perms.edit === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لتسوية حسابات الموردين!");
            return;
        }
    }
    if ($("#supplierPayForm").length) {
        const validator = $("#supplierPayForm").validate();
        validator.resetForm();
        $("#supplierPayForm").find('.error').removeClass('error');
    }
    activeSupplierIdForPay = supplierId;
    const supp = window.suppliers.find(s => s.id === supplierId);
    document.getElementById("supplierPayTitle").innerHTML = `<i class="fas fa-truck-loading"></i> تسوية حساب المورد: ${supp.name}`;
    document.getElementById("supplierPayModal").classList.add("active");
};

window.showWalkthroughModal = function(invId) {
    const inv = window.purchaseInvoices.find(i => i.id === invId);
    if (!inv) return;
    
    document.getElementById("wtSupplier").innerText = inv.supplierName;
    document.getElementById("wtTotal").innerText = window.formatCurrency(inv.total);
    document.getElementById("wtInvoiceId").innerText = inv.id;
    
    const badge = document.getElementById("wtPaymentType");
    badge.innerText = inv.paymentType === "cash" ? "نقدي مسدد فوراً" : "أجل على الحساب";
    badge.className = "badge-custom " + (inv.paymentType === "cash" ? "success" : "warning");
    
    const financialTitle = document.getElementById("wtStepFinancialTitle");
    const financialDesc = document.getElementById("wtStepFinancialDesc");
    const financialNum = document.getElementById("wtStepFinancialNum");
    
    if (inv.paymentType === "cash") {
        financialTitle.innerText = "صندوق الدرج النقدي بالخزينة";
        financialDesc.innerHTML = `تم حسم مبلغ الفاتورة فوراً من رصيد الدرج.`;
        financialNum.style.background = "rgba(239, 68, 68, 0.1)";
        financialNum.style.color = "var(--danger)";
    } else {
        const suppMatch = (window.suppliers || []).find(s => s.name === inv.supplierName);
        const bal = suppMatch ? suppMatch.balance : 0;
        financialTitle.innerText = "الحساب المالي المستحق للمورد";
        financialDesc.innerHTML = `تم تقييد القيمة دين على الصيدلية للمورد. رصيد المورد الحالي: <strong>${window.formatCurrency(bal)}</strong>`;
        financialNum.style.background = "rgba(245, 158, 11, 0.1)";
        financialNum.style.color = "var(--warning-text)";
    }

    // Render medicines list inside the modal table
    const itemsTbody = document.getElementById("wtItemsTableBody");
    if (itemsTbody) {
        itemsTbody.innerHTML = "";
        const items = inv.items || [
            {
                productName: "أوجمنتين 1 جرام (افتراضي)",
                qty: inv.itemsCount || 1,
                cost: inv.total / (inv.itemsCount || 1),
                batchNo: "B-AUG26",
                expiry: "2026-02-10"
            }
        ];
        items.forEach(item => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td style="padding: 8px 12px; border-bottom: 1px solid var(--panel-border);"><strong>${item.productName}</strong></td>
                <td style="padding: 8px 12px; border-bottom: 1px solid var(--panel-border); text-align: center;">${item.qty}</td>
                <td style="padding: 8px 12px; border-bottom: 1px solid var(--panel-border); text-align: center; font-family: var(--font-en); font-weight: bold; white-space: nowrap;">${window.formatCurrency(item.cost)}</td>
                <td style="padding: 8px 12px; border-bottom: 1px solid var(--panel-border); text-align: center;">
                    <span class="badge-custom info" style="font-size: 0.7rem;">${item.batchNo}</span>
                    <br>
                    <span style="font-size: 0.65rem; color: var(--text-muted);">${item.expiry || '-'}</span>
                </td>
            `;
            itemsTbody.appendChild(tr);
        });
    }
    
    document.getElementById("invoiceWalkthroughModal").classList.add("active");
};

window.closeWalkthroughModal = function() {
    document.getElementById("invoiceWalkthroughModal").classList.remove("active");
};

window.closeModal = function(id) {
    document.getElementById(id).classList.remove("active");
};

window.showEditSupplierModal = function(id) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.inventory;
        if (perms && perms.edit === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لتعديل بيانات الموردين!");
            return;
        }
    }

    if ($("#editSupplierForm").length) {
        const validator = $("#editSupplierForm").validate();
        validator.resetForm();
        $("#editSupplierForm").find('.error').removeClass('error');
    }

    const supp = window.suppliers.find(s => s.id === id);
    if (!supp) return;

    document.getElementById("editSuppId").value = supp.id;
    document.getElementById("editSuppName").value = supp.name;
    document.getElementById("editSuppContact").value = supp.contact;
    document.getElementById("editSuppEmail").value = supp.email || "";
    document.getElementById("editSuppAddress").value = supp.address || "";

    document.getElementById("editSupplierModal").classList.add("active");
};

window.deleteSupplier = function(id) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.inventory;
        if (perms && perms.delete === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لحذف موردين!");
            return;
        }
    }

    const supp = window.suppliers.find(s => s.id === id);
    if (!supp) return;

    if (supp.balance !== 0) {
        const confirmDel = confirm(`تنبيه: حساب هذا المورد ليس صفراً (${window.formatCurrency(supp.balance)}). هل أنت متأكد من رغبتك في حذف المورد ${supp.name}؟`);
        if (!confirmDel) return;
    } else {
        const confirmDel = confirm(`هل أنت متأكد من رغبتك في حذف المورد ${supp.name} نهائياً؟`);
        if (!confirmDel) return;
    }

    window.suppliers = window.suppliers.filter(s => s.id !== id);
    window.saveState();
    window.showToast(`تم حذف المورد ${supp.name} بنجاح`);
    window.logActivity("حذف مورد", `حذف المورد: ${supp.name}`);

    renderSupplierTable();
    if (typeof window.updatePurchaseInvoiceFormPreview === 'function') {
        window.updatePurchaseInvoiceFormPreview();
    }
};
