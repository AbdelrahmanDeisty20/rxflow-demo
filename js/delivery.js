// ==========================================================================
// RxFlow PHARMACY - Delivery Screen Logic (delivery.js)
// ==========================================================================

let activeDelegateIdForSettle = null;
let tempDeliveryItems = [];

document.addEventListener("DOMContentLoaded", function() {
    // Check permission
    if (!window.checkPagePermission("delivery")) return;

    if (!window.delegates) window.delegates = [];
    if (!window.deliveryOrders) window.deliveryOrders = [];

    // Load initial states
    window.renderDelegates();
    window.renderDeliveryOrders();

    // Bind Add Delegate Form Submit
    const addDelegateForm = document.getElementById("addDelegateForm");
    if (addDelegateForm) {
        addDelegateForm.addEventListener("submit", function(e) {
            e.preventDefault();

            if (window.currentUser && window.currentUser.role !== "admin") {
                const perms = window.rolePermissions[window.currentUser.role]?.delivery;
                if (perms && perms.add === false) {
                    window.showToast("⚠️ حظر: ليس لديك صلاحية لإضافة طيارين!");
                    return;
                }
            }

            const name = document.getElementById("delName").value.trim();
            const phone = document.getElementById("delPhone").value.trim();
            const vehicle = document.getElementById("delVehicle").value;
            const deliveryFee = parseFloat(document.getElementById("delDeliveryFee").value) || 0;
            const commission = parseFloat(document.getElementById("delCommission").value) || 0;
            
            const newId = window.delegates.length + 1;
            window.delegates.push({
                id: newId,
                name: name,
                phone: phone,
                vehicle: vehicle,
                status: "متوفر",
                collectedCash: 0.00,
                deliveryFee: deliveryFee,
                commission: commission
            });
            
            window.saveState();
            window.showToast(`تم إضافة الطيار ${name} إلى دليل الدليفري بنجاح`);
            window.logActivity("تسجيل طيار", `إضافة الطيار الجديد: ${name} (وسيلة الانتقال: ${vehicle === 'motorcycle' ? 'دراجة نارية' : vehicle === 'bicycle' ? 'دراجة هوائية' : 'سيارة'})`);
            
            document.getElementById("delegateModal").classList.remove("active");
            addDelegateForm.reset();
            window.renderDelegates();
        });
    }

    // Bind Create Delivery Order Form Submit
    const createDeliveryOrderForm = document.getElementById("createDeliveryOrderForm");
    if (createDeliveryOrderForm) {
        createDeliveryOrderForm.addEventListener("submit", function(e) {
            e.preventDefault();

            if (window.currentUser && window.currentUser.role !== "admin") {
                const perms = window.rolePermissions[window.currentUser.role]?.delivery;
                if (perms && perms.add === false) {
                    window.showToast("⚠️ حظر: ليس لديك صلاحية لتسجيل طلبات الدليفري!");
                    return;
                }
            }

            if (tempDeliveryItems.length === 0) {
                window.showToast("⚠️ الرجاء إضافة صنف واحد على الأقل للطلب!");
                return;
            }

            const patient = document.getElementById("delOrdPatient").value.trim();
            const phone = document.getElementById("delOrdPhone").value.trim();
            const address = document.getElementById("delOrdAddress").value.trim();
            const amount = parseFloat(document.getElementById("delOrdAmount").value);
            const delIdVal = document.getElementById("delOrdDelegate").value;
            const delId = delIdVal ? parseInt(delIdVal) : null;
            
            const orderId = "DEL-" + Math.floor(100 + Math.random() * 900);
            
            // Deduct quantities from inventory
            tempDeliveryItems.forEach(item => {
                const product = window.products.find(p => p.id === item.productId);
                if (product) {
                    product.boxQty = Math.max(0, product.boxQty - item.qty);
                    let remainingToDeduct = item.qty;
                    if (product.batches) {
                        product.batches.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
                        for (let b of product.batches) {
                            if (remainingToDeduct <= 0) break;
                            if (b.qty >= remainingToDeduct) {
                                b.qty -= remainingToDeduct;
                                remainingToDeduct = 0;
                            } else {
                                remainingToDeduct -= b.qty;
                                b.qty = 0;
                            }
                        }
                    }
                }
            });

            window.deliveryOrders.push({
                id: orderId,
                patientName: patient,
                patientPhone: phone,
                address: address,
                amount: amount,
                delegateId: delId,
                status: delId ? "قيد التوصيل" : "جاهز للشحن",
                items: JSON.parse(JSON.stringify(tempDeliveryItems))
            });
            
            // Update delegate status if assigned
            if (delId) {
                const delegate = window.delegates.find(d => d.id === delId);
                if (delegate) delegate.status = "خارج للتوصيل";
            }
            
            window.saveState();
            window.showToast(`تم تسجيل طلب الدليفري بنجاح بالرمز ${orderId}`);
            window.logActivity("تسجيل طلب توصيل", `تسجيل طلب دليفري ${orderId} للمريض ${patient} بقيمة ${window.formatCurrency(amount)}`);
            
            document.getElementById("deliveryOrderModal").classList.remove("active");
            createDeliveryOrderForm.reset();
            tempDeliveryItems = [];
            
            window.renderDelegates();
            window.renderDeliveryOrders();
        });
    }
});

window.renderDelegates = function() {
    const tbody = document.getElementById("delegatesTableBody");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    if (!window.delegates) window.delegates = [];
    window.delegates.forEach(d => {
        const tr = document.createElement("tr");
        
        let vehicleIcon = '<i class="fas fa-motorcycle"></i>';
        if (d.vehicle === "bicycle") vehicleIcon = '<i class="fas fa-bicycle"></i>';
        if (d.vehicle === "car") vehicleIcon = '<i class="fas fa-car"></i>';
        
        let statusClass = "success";
        if (d.status === "خارج للتوصيل") statusClass = "warning";
        if (d.status === "غير نشط") statusClass = "danger";
        
        tr.innerHTML = `
            <td>
                <div style="font-weight: 700; color: var(--text-main);">${d.name}</div>
                <div style="font-size: 0.72rem; color: var(--text-muted); display: flex; align-items: center; gap: 4px; flex-wrap: wrap;">
                    ${vehicleIcon} <span>${d.phone}</span> | <span>التوصيل: ${window.formatCurrency(d.deliveryFee || 0)}</span> | <span>العمولة: ${window.formatCurrency(d.commission || 0)}</span>
                </div>
            </td>
            <td>
                <span class="badge-custom ${statusClass}">${d.status}</span>
            </td>
            <td style="font-family: var(--font-en); font-weight: bold; color: var(--success); white-space: nowrap;">${window.formatCurrency(d.collectedCash)}</td>
            <td>
                <div style="display: flex; gap: 6px;">
                    <button class="qty-btn" onclick="toggleDelegateStatus(${d.id})" title="تغيير حالة النشاط">
                        <i class="fas fa-toggle-on"></i>
                    </button>
                    <button class="qty-btn" onclick="showSettleDelegateModal(${d.id})" title="تصفية الحساب" ${d.collectedCash <= 0 ? 'disabled style="opacity:0.4; cursor:not-allowed;"' : ''}>
                        <i class="fas fa-wallet"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    
    // Update summary counts
    document.getElementById("activeDelegatesCount").innerText = window.delegates.filter(d => d.status !== "غير نشط").length;
    
    // Calculate total collected cash held by delegates
    const totalCash = window.delegates.reduce((acc, d) => acc + d.collectedCash, 0);
    document.getElementById("delegatesCollectedCash").innerText = window.formatCurrency(totalCash);
};

window.renderDeliveryOrders = function() {
    const tbody = document.getElementById("deliveryOrdersTableBody");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    if (!window.deliveryOrders) window.deliveryOrders = [];
    window.deliveryOrders.forEach(o => {
        const tr = document.createElement("tr");
        
        const delegate = window.delegates.find(d => d.id === o.delegateId);
        const delName = delegate ? delegate.name : '<span style="color: var(--text-muted); font-style: italic;">غير معين</span>';
        
        let statusClass = "info";
        if (o.status === "جاهز للشحن") statusClass = "secondary";
        if (o.status === "تم التسليم") statusClass = "success";
        if (o.status === "مرتجع") statusClass = "danger";
        
        let actionBtn = "";
        if (o.status === "جاهز للشحن") {
            actionBtn = `
                <div style="display: flex; gap: 4px;">
                    <button class="btn-primary" style="padding: 4px 8px; font-size: 0.72rem;" onclick="dispatchOrder('${o.id}')"><i class="fas fa-shipping-fast"></i> شحن</button>
                    <button class="btn-primary" style="padding: 4px 8px; font-size: 0.72rem; background: #8b5cf6;" onclick="window.openDeliveryPaymentModal('${o.id}')" title="تحصيل دفع إلكتروني"><i class="fas fa-qrcode"></i> تحصيل</button>
                </div>
            `;
        } else if (o.status === "قيد التوصيل") {
            actionBtn = `
                <div style="display: flex; gap: 4px; flex-wrap: wrap;">
                    <button class="btn-primary" style="padding: 4px 8px; font-size: 0.72rem; background: var(--success);" onclick="markOrderDelivered('${o.id}')"><i class="fas fa-check"></i> تسليم</button>
                    <button class="btn-primary" style="padding: 4px 8px; font-size: 0.72rem; background: #8b5cf6;" onclick="window.openDeliveryPaymentModal('${o.id}')" title="تحصيل دفع إلكتروني"><i class="fas fa-qrcode"></i> تحصيل</button>
                    <button class="btn-primary" style="padding: 4px 8px; font-size: 0.72rem; background: var(--danger);" onclick="markOrderReturned('${o.id}')"><i class="fas fa-undo"></i> مرتجع</button>
                </div>
            `;
        } else {
            actionBtn = `
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span style="font-size: 0.72rem; color: var(--text-muted);">مكتمل</span>
                </div>
            `;
        }
        
        const paymentBadge = o.paymentStatus === "مدفوع إلكترونياً" 
            ? '<span class="badge-custom success" style="font-size:0.65rem; padding: 2px 6px; margin-right: 6px;"><i class="fas fa-credit-card"></i> مدفوع إلكترونياً</span>' 
            : "";
            
        tr.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 4px;">
                    <a href="#" onclick="showDeliveryDetailsModal('${o.id}'); return false;" style="font-family: var(--font-en); font-size: 0.8rem; color: var(--primary); font-weight: bold; text-decoration: underline;">${o.id}</a>
                    ${paymentBadge}
                </div>
                <div style="font-weight: bold; font-size: 0.82rem; margin-top: 2px;">${o.patientName}</div>
            </td>
            <td style="font-size: 0.78rem; max-width: 180px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${o.address}">${o.address}</td>
            <td style="font-family: var(--font-en); font-weight: bold; color: var(--text-main); white-space: nowrap;">${window.formatCurrency(o.amount)}</td>
            <td style="font-size: 0.78rem;">${delName}</td>
            <td>
                <span class="badge-custom ${statusClass}">${o.status}</span>
            </td>
            <td>${actionBtn}</td>
        `;
        tbody.appendChild(tr);
    });
    
    // Update summary counts
    document.getElementById("transitOrdersCount").innerText = window.deliveryOrders.filter(o => o.status === "قيد التوصيل").length;
};

window.toggleDelegateStatus = function(id) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.delivery;
        if (perms && perms.edit === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لتعديل حالة الطيارين!");
            return;
        }
    }
    const d = window.delegates.find(x => x.id === id);
    if (d) {
        if (d.status === "غير نشط") {
            d.status = "متوفر";
        } else {
            d.status = "غير نشط";
        }
        window.saveState();
        window.showToast(`تم تعديل حالة الطيار ${d.name}`);
        window.renderDelegates();
        window.renderDeliveryOrders();
    }
};

window.showAddDelegateModal = function() {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.delivery;
        if (perms && perms.add === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لإضافة طيارين!");
            return;
        }
    }
    document.getElementById("delegateModal").classList.add("active");
};

window.showCreateDeliveryOrderModal = function() {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.delivery;
        if (perms && perms.add === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لتسجيل طلبات الدليفري!");
            return;
        }
    }
    const select = document.getElementById("delOrdDelegate");
    if (select) {
        select.innerHTML = `<option value="">-- اختر طيار للتوصيل --</option>` + 
            window.delegates.filter(d => d.status !== "غير نشط").map(d => `<option value="${d.id}">${d.name} (${d.status})</option>`).join("");
    }
    
    // Reset temp items
    tempDeliveryItems = [];
    
    // Populate products dropdown
    const productSelect = document.getElementById("delOrdProductSelect");
    if (productSelect) {
        productSelect.innerHTML = window.products.map(p => `<option value="${p.id}">${p.tradeName} (${p.prices[0].val.toFixed(2)} ج.م)</option>`).join("");
    }
    
    // Reset inputs
    document.getElementById("delOrdProductQty").value = 1;
    document.getElementById("delOrdAmount").value = "0.00";
    
    window.renderTempDeliveryItems();
    
    document.getElementById("deliveryOrderModal").classList.add("active");
};

window.dispatchOrder = function(orderId) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.delivery;
        if (perms && perms.edit === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لشحن طلبات الدليفري!");
            return;
        }
    }
    const order = window.deliveryOrders.find(o => o.id === orderId);
    if (order) {
        // Find first available delegate
        const delegate = window.delegates.find(d => d.status === "متوفر");
        if (!delegate) {
            window.showToast("عذراً، لا يوجد طيار متاح حالياً. قم بإضافة طيار جديد أو انتظر عودة أحدهم.");
            return;
        }
        
        order.delegateId = delegate.id;
        order.status = "قيد التوصيل";
        delegate.status = "خارج للتوصيل";
        
        window.saveState();
        window.showToast(`تم شحن الطلب ${orderId} مع الطيار ${delegate.name}`);
        window.logActivity("شحن طلب توصيل", `إرسال شحنة الطلب رقم ${orderId} مع المندوب ${delegate.name}`);
        
        window.renderDelegates();
        window.renderDeliveryOrders();
    }
};

window.markOrderDelivered = function(orderId) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.delivery;
        if (perms && perms.edit === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لتسليم طلبات الدليفري!");
            return;
        }
    }
    const order = window.deliveryOrders.find(o => o.id === orderId);
    if (order) {
        order.status = "تم التسليم";
        
        const delegate = window.delegates.find(d => d.id === order.delegateId);
        if (delegate) {
            delegate.collectedCash += order.amount;
            
            const otherOrders = window.deliveryOrders.some(o => o.delegateId === delegate.id && o.status === "قيد التوصيل");
            if (!otherOrders) {
                delegate.status = "متوفر";
            }
        }
        
        window.saveState();
        window.showToast(`تم تسليم الطلب ${orderId} بنجاح وقيد قيمته بعهدة الطيار`);
        window.logActivity("تسليم دليفري", `توصيل الطلب ${orderId} بنجاح وقيد القيمة ${window.formatCurrency(order.amount)} بعهدة الطيار ${delegate ? delegate.name : ''}`);
        
        window.renderDelegates();
        window.renderDeliveryOrders();
    }
};

window.markOrderReturned = function(orderId) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.delivery;
        if (perms && perms.delete === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لإلغاء وإرجاع طلبات الدليفري!");
            return;
        }
    }
    const order = window.deliveryOrders.find(o => o.id === orderId);
    if (order) {
        order.status = "مرتجع";
        
        // Return items back to stock
        if (order.items) {
            order.items.forEach(item => {
                const product = window.products.find(p => p.id === item.productId || p.tradeName === item.name);
                if (product) {
                    product.boxQty += item.qty;
                    if (product.batches && product.batches.length > 0) {
                        product.batches[0].qty += item.qty;
                    } else {
                        if (!product.batches) product.batches = [];
                        product.batches.push({
                            id: Math.floor(1000 + Math.random() * 9000),
                            batchNo: "B-RET-DEL",
                            expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
                            qty: item.qty
                        });
                    }
                }
            });
        }
        
        const delegate = window.delegates.find(d => d.id === order.delegateId);
        if (delegate) {
            const otherOrders = window.deliveryOrders.some(o => o.delegateId === delegate.id && o.status === "قيد التوصيل");
            if (!otherOrders) {
                delegate.status = "متوفر";
            }
        }
        
        window.saveState();
        window.showToast(`تم إلغاء الطلب ${orderId} وإرجاع الأصناف للمخزن`);
        window.logActivity("مرتجع دليفري", `إلغاء الطلب ${orderId} وإعادة الأصناف للمخزون`);
        
        window.renderDelegates();
        window.renderDeliveryOrders();
    }
};

window.showSettleDelegateModal = function(id) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.delivery;
        if (perms && perms.edit === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لتسوية حسابات الدليفري!");
            return;
        }
    }
    const d = window.delegates.find(x => x.id === id);
    if (d && d.collectedCash > 0) {
        activeDelegateIdForSettle = id;
        document.getElementById("settleDelegateCashVal").innerText = window.formatCurrency(d.collectedCash);
        document.getElementById("settleDelegateModal").classList.add("active");
    }
};

window.confirmDelegateSettlement = function() {
    const d = window.delegates.find(x => x.id === activeDelegateIdForSettle);
    if (d) {
        const amount = d.collectedCash;
        
        // Find all delivered orders for this delegate to compile items
        const settledOrders = window.deliveryOrders.filter(o => o.delegateId === d.id && o.status === "تم التسليم");
        let items = [];
        let nonPosAmount = 0;
        
        settledOrders.forEach(o => {
            if (!o.fromPOS) {
                nonPosAmount += o.amount;
                if (o.items) {
                    o.items.forEach(itm => {
                        items.push({
                            name: itm.name,
                            qty: itm.qty,
                            price: itm.price
                        });
                    });
                }
            }
            o.status = "تمت التسوية"; // Mark as settled
        });
        
        d.collectedCash = 0;
        
        if (nonPosAmount > 0) {
            const txId = "TX-DEL-" + Math.floor(1000 + Math.random() * 9000);
            window.salesHistory.push({
                id: txId,
                date: new Date().toISOString().slice(0, 19).replace("T", " "),
                total: nonPosAmount,
                customerPays: nonPosAmount,
                insurancePaid: 0,
                insuranceName: "",
                itemsCount: items.length || 1,
                items: items.length > 0 ? items : [{ name: "طلب دليفري", qty: 1, price: amount }],
                user: window.currentUser ? window.currentUser.name : "د. أحمد كمال"
            });
        }
        
        window.saveState();
        window.showToast(`تمت تسوية عهدة ${d.name} بقيمة ${window.formatCurrency(amount)} وترحيلها لدرج النقدية`);
        window.logActivity("تصفية طيار", `تصفية عهدة الطيار ${d.name} بقيمة ${window.formatCurrency(amount)} ونقل المبلغ لدرج الوردية`);
        
        document.getElementById("settleDelegateModal").classList.remove("active");
        
        window.renderDelegates();
        window.renderDeliveryOrders();
    }
};

window.showDeliveryDetailsModal = function(orderId) {
    const order = window.deliveryOrders.find(o => o.id === orderId);
    if (!order) return;
    
    const delegate = window.delegates.find(d => d.id === order.delegateId);
    const delName = delegate ? delegate.name : '<span style="color: var(--text-muted); font-style: italic;">غير معين بعد</span>';
    
    document.getElementById("detOrderId").innerText = order.id;
    document.getElementById("detPatientName").innerText = order.patientName;
    document.getElementById("detPatientPhone").innerText = order.patientPhone || "غير مسجل";
    document.getElementById("detAddress").innerText = order.address;
    document.getElementById("detDelegateName").innerHTML = delName;
    document.getElementById("detTotalAmount").innerText = window.formatCurrency(order.amount);
    
    let statusClass = "info";
    if (order.status === "جاهز للشحن") statusClass = "secondary";
    if (order.status === "تم التسليم") statusClass = "success";
    if (order.status === "مرتجع") statusClass = "danger";
    
    const statusBadge = document.getElementById("detStatusBadge");
    statusBadge.className = `badge-custom ${statusClass}`;
    statusBadge.innerText = order.status;
    
    const tbody = document.getElementById("detItemsTableBody");
    tbody.innerHTML = "";
    
    if (order.items && order.items.length > 0) {
        order.items.forEach(item => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${item.name}</strong></td>
                <td style="text-align: center; font-family: var(--font-en);">${item.qty}</td>
                <td style="text-align: left; font-family: var(--font-en); white-space: nowrap;">${window.formatCurrency(item.price)}</td>
                <td style="text-align: left; font-family: var(--font-en); font-weight: bold; color: var(--success); white-space: nowrap;">${window.formatCurrency(item.price * item.qty)}</td>
            `;
            tbody.appendChild(tr);
        });
    } else {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 1rem;">
                    لا توجد تفاصيل أصناف محفوظة لهذا الطلب.
                </td>
            </tr>
        `;
    }
    
    document.getElementById("deliveryDetailsModal").classList.add("active");
};

window.closeModal = function(id) {
    document.getElementById(id).classList.remove("active");
};

window.addDeliveryItemTemp = function() {
    const pSelect = document.getElementById("delOrdProductSelect");
    const qtyInput = document.getElementById("delOrdProductQty");
    if (!pSelect || !qtyInput) return;

    const pId = parseInt(pSelect.value);
    const qty = parseInt(qtyInput.value);

    if (isNaN(pId) || isNaN(qty) || qty <= 0) {
        window.showToast("⚠️ الرجاء إدخال كمية صحيحة!");
        return;
    }

    const product = window.products.find(p => p.id === pId);
    if (!product) return;

    // Check if stock is sufficient
    if (product.boxQty < qty) {
        alert(`⚠️ تنبيه: الكمية المتاحة في المخزن غير كافية! المتوفر حالياً: ${product.boxQty} علب.`);
        return;
    }

    // Check if product is already in temp list
    const existing = tempDeliveryItems.find(item => item.productId === pId);
    if (existing) {
        if (product.boxQty < (existing.qty + qty)) {
            alert(`⚠️ تنبيه: الكمية الإجمالية تتجاوز المتوفر في المخزن!`);
            return;
        }
        existing.qty += qty;
    } else {
        tempDeliveryItems.push({
            productId: product.id,
            name: product.tradeName,
            qty: qty,
            price: product.prices[0].val
        });
    }

    // Reset qty input to 1
    qtyInput.value = 1;

    window.renderTempDeliveryItems();
};

window.removeDeliveryItemTemp = function(index) {
    tempDeliveryItems.splice(index, 1);
    window.renderTempDeliveryItems();
};

window.renderTempDeliveryItems = function() {
    const container = document.getElementById("delOrdItemsTempContainer");
    if (!container) return;

    if (tempDeliveryItems.length === 0) {
        container.innerHTML = `<div style="text-align: center; color: var(--text-muted); font-style: italic; padding: 6px;">لا توجد أصناف مضافة بعد.</div>`;
        document.getElementById("delOrdAmount").value = "0.00";
        return;
    }

    let html = "";
    let total = 0;

    tempDeliveryItems.forEach((item, index) => {
        const itemTotal = item.qty * item.price;
        total += itemTotal;
        html += `
            <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(99, 102, 241, 0.05); padding: 6px 10px; border-radius: 6px; border: 1px solid var(--panel-border); margin-bottom: 4px;">
                <div>
                    <strong>${item.name}</strong> 
                    <span style="color: var(--text-muted); margin-right: 8px;">(${item.qty} علب × ${item.price.toFixed(2)} ج.م)</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <strong style="color: var(--success);">${itemTotal.toFixed(2)} ج.م</strong>
                    <button type="button" class="qty-btn" style="background: transparent; border: none; padding: 2px 4px; cursor: pointer; color: var(--danger);" onclick="window.removeDeliveryItemTemp(${index})">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    document.getElementById("delOrdAmount").value = total.toFixed(2);
};

// Digital Payment Simulator for Delivery Orders
window.activeDeliveryPaymentOrderId = null;

window.openDeliveryPaymentModal = function(orderId) {
    const o = window.deliveryOrders.find(x => x.id === orderId);
    if (!o) return;
    
    window.activeDeliveryPaymentOrderId = orderId;
    
    document.getElementById("digitalPayAmount").innerText = window.formatCurrency(o.amount);
    document.getElementById("digitalPayLink").value = `https://pay.rxflow.com/pay/${o.id}`;
    document.getElementById("digitalPayQR").src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://pay.rxflow.com/pay/${o.id}`;
    
    document.getElementById("digitalPaymentModal").classList.add("active");
};

window.confirmDigitalDeliveryPayment = function() {
    if (!window.activeDeliveryPaymentOrderId) return;
    
    const o = window.deliveryOrders.find(x => x.id === window.activeDeliveryPaymentOrderId);
    if (o) {
        o.paymentStatus = "مدفوع إلكترونياً";
        
        window.saveState();
        window.showToast(`📱 تم تحصيل مبلغ الطلب ${o.id} إلكترونياً بنجاح!`);
        window.logActivity("دفع دليفري إلكتروني", `تحصيل قيمة الطلب رقم ${o.id} إلكترونياً بقيمة ${window.formatCurrency(o.amount)}`);
        
        document.getElementById("digitalPaymentModal").classList.remove("active");
        window.renderDeliveryOrders();
    }
    window.activeDeliveryPaymentOrderId = null;
};

window.copyPaymentLink = function() {
    const linkInput = document.getElementById("digitalPayLink");
    if (linkInput) {
        linkInput.select();
        linkInput.setSelectionRange(0, 99999);
        navigator.clipboard.writeText(linkInput.value).then(() => {
            window.showToast("📋 تم نسخ رابط الدفع بنجاح لمشاركته!");
        });
    }
};

