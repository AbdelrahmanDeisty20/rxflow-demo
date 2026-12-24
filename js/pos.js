// ==========================================================================
// RxFlow PHARMACY - POS Terminal Screen Logic (pos.js)
// ==========================================================================
// RxFlow Helpers: Beep Sound, Missing Barcode Popup, Cash Change Calculator
// ==========================================================================
window.playBeep = function(type = 'success') {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        if (type === 'success') {
            osc.frequency.setValueAtTime(880, ctx.currentTime);
            gain.gain.setValueAtTime(0.05, ctx.currentTime);
            osc.start();
            osc.stop(ctx.currentTime + 0.08);
        } else if (type === 'error') {
            osc.frequency.setValueAtTime(220, ctx.currentTime);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            osc.start();
            osc.stop(ctx.currentTime + 0.25);
        }
    } catch (e) {
        console.warn('Audio Context not supported', e);
    }
};

window.showMissingBarcodePopup = function(barcode) {
    const old = document.getElementById("missingBarcodeModal");
    if (old) old.remove();

    const isAr = window.currentSystemLang === "ar";
    
    const modal = document.createElement("div");
    modal.id = "missingBarcodeModal";
    modal.className = "modal active";
    modal.style.display = "flex";
    modal.style.justifyContent = "center";
    modal.style.alignItems = "center";
    modal.style.position = "fixed";
    modal.style.inset = "0";
    modal.style.background = "rgba(0, 0, 0, 0.4)";
    modal.style.backdropFilter = "blur(4px)";
    modal.style.zIndex = "10000";

    modal.innerHTML = `
        <div class="modal-content" style="max-width: 420px; text-align: center; background: var(--bg-panel); border: 1px solid var(--panel-border); border-radius: 20px; padding: 2rem; position: relative; box-shadow: var(--shadow-lg); animation: premiumEntrance 0.3s ease;">
            <button class="modal-close" onclick="this.closest('.modal').remove()" style="position: absolute; top: 15px; left: 15px; background: transparent; border: none; font-size: 1.2rem; color: var(--text-muted); cursor: pointer;"><i class="fas fa-times"></i></button>
            <div style="background: rgba(239, 68, 68, 0.1); color: var(--danger); width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; margin: 0 auto 1rem auto; border: 1px solid rgba(239, 68, 68, 0.2);">
                <i class="fas fa-barcode"></i>
            </div>
            <h3 style="color: var(--text-main); margin-bottom: 0.5rem; font-weight: 800;">${isAr ? 'الباركود غير مسجل' : 'Barcode Not Registered'}</h3>
            <p style="color: var(--text-muted); font-size: 0.82rem; margin-bottom: 1.5rem; line-height: 1.5;">
                ${isAr ? `الرمز الممسوح <strong>${barcode}</strong> غير متصل بأي منتج حالياً. هل تريد تسجيل دواء جديد بهذا الباركود؟` : `The scanned code <strong>${barcode}</strong> is not connected to any product. Would you like to register a new product with this barcode?`}
            </p>
            <div style="display: flex; gap: 10px; justify-content: center;">
                <button class="btn-primary" style="background: var(--primary); padding: 8px 16px; font-size: 0.85rem;" onclick="window.redirectToNewProductWithBarcode('${barcode}')">
                    <i class="fas fa-plus"></i> ${isAr ? 'إضافة دواء جديد' : 'Add New Product'}
                </button>
                <button class="btn-primary" style="background: var(--secondary); padding: 8px 16px; font-size: 0.85rem;" onclick="this.closest('.modal').remove()">
                    ${isAr ? 'إلغاء' : 'Cancel'}
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
};

window.redirectToNewProductWithBarcode = function(barcode) {
    localStorage.setItem("pendingBarcodeToRegister", barcode);
    window.location.href = (window.__rxDemoUrl ? window.__rxDemoUrl("/inventory") : "/rxflow-demo/inventory");
};

function getReceiptQrAndBarcodeHtml(txId, total, dateStr) {
    const payload = `RxFlowInvoice:${txId};Total:${Number(total || 0).toFixed(2)};Date:${dateStr || ""}`;
    const qrHtml = typeof window.renderPosOfflineQrSvg === "function"
        ? window.renderPosOfflineQrSvg(payload, 82)
        : `<div style="padding:10px;border:1px solid var(--panel-border);font-size:0.7rem;">QR #${txId}</div>`;
    const barHtml = typeof window.renderPosBarcodeSvg === "function"
        ? window.renderPosBarcodeSvg(txId, 168, 26)
        : `<div style="font-family:var(--font-en);font-weight:700;">${txId}</div>`;

    return `
        <div style="text-align: center; margin-top: 15px; padding-top: 10px; border-top: 2px dashed var(--panel-border); display: flex; flex-direction: column; align-items: center; gap: 6px;">
            ${qrHtml}
            <span style="font-size: 0.65rem; color: var(--text-muted);">فاتورة مبسطة خاضعة لمتطلبات الفوترة الإلكترونية</span>
            <div style="border: 1px solid var(--panel-border); padding: 4px 8px; border-radius: 6px; background: #fff; margin-top: 2px;">
                ${barHtml}
                <div style="font-family: var(--font-en); font-size: 0.66rem; color: #0f172a; font-weight: 700; margin-top: 2px;">${txId}</div>
            </div>
            <span style="font-size: 0.7rem; color: var(--text-muted); font-weight: bold; margin-top: 2px;">شفاكم الله وعافاكم! شكراً لزيارتكم</span>
        </div>
    `;
}

window.calculatePOSChange = function() {
    const receivedInput = document.getElementById("posCashReceived");
    const changeDisplay = document.getElementById("posCashChange");
    if (!receivedInput || !changeDisplay) return;
    
    const received = parseFloat(receivedInput.value) || 0;
    
    const finalTotalText = document.getElementById("cartFinalTotal")?.innerText || "0.00";
    const finalTotal = parseFloat(finalTotalText.replace(/[^\d.]/g, '')) || 0;
    
    const change = received - finalTotal;
    
    if (change > 0 && received > 0) {
        changeDisplay.innerText = window.formatCurrency ? window.formatCurrency(change) : (change.toFixed(2) + " ج.م");
        changeDisplay.style.color = "var(--success)";
    } else if (change === 0 && received > 0) {
        changeDisplay.innerText = window.formatCurrency ? window.formatCurrency(0) : "0.00 ج.م";
        changeDisplay.style.color = "var(--text-muted)";
    } else {
        changeDisplay.innerText = window.formatCurrency ? window.formatCurrency(0) : "0.00 ج.م";
        changeDisplay.style.color = "var(--danger)";
    }
};

let activeFilterCategory = "all";
let activePOSSearch = "";
let activeIngredientFilter = "";
let activeIngredientFilterTradeName = "";

document.addEventListener("DOMContentLoaded", function() {
    // Check permission
    if (!window.checkPagePermission("pos")) return;

    // Check if we already have loaded items in cart (e.g. from prescription redirect)
    if (window.cart && window.cart.length > 0) {
        const transformedCart = window.cart.map(item => {
            const pId = item.product ? item.product.id : item.productId;
            const liveProd = window.products.find(p => p.id === pId);
            if (!liveProd) return null;
            return {
                ...item,
                product: liveProd,
                sellUnit: item.sellUnit === "strip" ? "strip" : "box"
            };
        }).filter(Boolean);
        
        window.cart = transformedCart;
        window.saveState();
    }

    // Load POS elements
    const posBranchSelect = document.getElementById("posBranchSelect");
    if (posBranchSelect) {
        posBranchSelect.innerHTML = window.branches.map(b => 
            `<option value="${b.id}">${window.currentSystemLang === 'ar' ? b.nameAr : b.nameEn}</option>`
        ).join("");
        if (window.currentBranch) {
            posBranchSelect.value = window.currentBranch;
        }
    }

    window.updatePOSDrawerCash();
    renderPOSProducts();
    renderPOSCart();
    window.handlePaymentMethodChange();
    if (typeof renderPOSRecentSales === 'function') renderPOSRecentSales();
    if (typeof renderSuspendedCartsDropdown === 'function') renderSuspendedCartsDropdown();

    // Barcode scanner auto-add to cart on Enter + text search typing
    const posSearchInput = document.getElementById("posSearchInput");
    if (posSearchInput) {
        posSearchInput.addEventListener("input", function() {
            window.searchPOSProducts(this.value);
        });
        posSearchInput.addEventListener("keydown", function(e) {
            if (e.key === "Enter") {
                e.preventDefault();
                const barcode = this.value.trim();
                if (barcode) {
                    const product = window.products.find(p => p.barcode === barcode);
                    if (product) {
                        const added = window.addToCart(product.id);
                        if (added !== false) {
                            window.playBeep('success'); // Play beep on successful scan!
                            this.value = "";
                            activePOSSearch = "";
                            renderPOSProducts();
                        }
                    } else {
                        window.playBeep('error'); // Play buzz on error!
                        window.showMissingBarcodePopup(barcode); // Show missing barcode modal!
                    }
                }
            }
        });
    }
});

window.updatePOSDrawerCash = function() {
    const el = document.getElementById("posDrawerCashBadge");
    if (!el) return;
    const isAr = (document.documentElement.lang || window.currentSystemLang || "ar") === "ar";
    const startShiftCash = 2500;
    const todayStr = new Date().toISOString().slice(0, 10);
    const todaySales = (window.salesHistory || [])
        .filter(s => !s.returned && (!s.date || String(s.date).startsWith(todayStr)))
        .reduce((acc, s) => acc + Number(s.customerPays || s.total || 0), 0);
    const todayExpenses = (window.expensesHistory || []).reduce((acc, e) => acc + Number(e.amount || 0), 0);
    const liveCash = Math.max(0, startShiftCash + todaySales - todayExpenses);
    el.innerText = window.formatCurrency ? window.formatCurrency(liveCash) : `${liveCash.toFixed(2)} ${isAr ? 'ج.م' : 'EGP'}`;
};

window.switchPOSStep = function() {};

window.togglePOSNumpad = function() {
    const grid = document.getElementById("posNumpadGrid");
    const btn = document.getElementById("posNumpadToggleBtn");
    if (!grid) return;
    const isOpen = grid.classList.toggle("is-open");
    if (btn) btn.classList.toggle("active", isOpen);
};

window.posNumpadPress = function(key) {
    const input = document.getElementById("posCashReceived");
    if (!input) return;
    let cur = String(input.value || "");
    if (key === "back") {
        cur = cur.slice(0, -1);
    } else if (key === ".") {
        if (!cur.includes(".")) {
            cur = cur === "" ? "0." : cur + ".";
        }
    } else {
        if (cur === "0") cur = key;
        else cur += key;
    }
    input.value = cur;
    window.calculatePOSChange();
};

window.addCashDenomination = function(amount) {
    const input = document.getElementById("posCashReceived");
    if (!input) return;
    const current = parseFloat(input.value) || 0;
    input.value = (current + Number(amount)).toFixed(2).replace(/\.00$/, "");
    window.calculatePOSChange();
};

window.setExactPOSCash = function() {
    const input = document.getElementById("posCashReceived");
    const finalText = document.getElementById("cartFinalTotal")?.innerText || "0";
    if (!input) return;
    const val = parseFloat(finalText.replace(/[^\d.]/g, "")) || 0;
    input.value = val.toFixed(2);
    window.calculatePOSChange();
};

window.toggleHeldCartsPanel = function() {
    const wrapper = document.getElementById("suspendedCartsWrapper");
    const select = document.getElementById("suspendedCartsSelect");
    const isAr = (document.documentElement.lang || window.currentSystemLang || "ar") === "ar";
    const suspended = JSON.parse(localStorage.getItem("suspendedCarts") || "[]");
    if (suspended.length === 0) {
        if (window.showToast) window.showToast(isAr ? "لا توجد فواتير معلقة حالياً." : "No held invoices currently.");
        return;
    }
    if (wrapper) {
        wrapper.style.display = wrapper.style.display === "none" ? "block" : "none";
        if (wrapper.style.display === "block" && select) select.focus();
    }
};

// ==========================================================================
// Expiry Lock, FEFO Valid-Only Batches & Box/Strip Fractional Unit Helpers
// ==========================================================================
function getLocalTodayYmd() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

window.getStripsPerBox = function(prod) {
    return Math.max(1, Number(prod?.stripsPerBox || (prod?.unitType === "box" ? 2 : 1)));
};

window.inspectProductBatches = function(prod) {
    const todayYmd = getLocalTodayYmd();
    const limitDate = new Date();
    limitDate.setDate(limitDate.getDate() + 90);
    const limitYmd = `${limitDate.getFullYear()}-${String(limitDate.getMonth() + 1).padStart(2, "0")}-${String(limitDate.getDate()).padStart(2, "0")}`;

    const batches = Array.isArray(prod?.batches) ? prod.batches : [];
    const expiredBatches = [];
    const validBatches = [];

    batches.forEach(b => {
        const q = Number(b.qty || 0);
        if (q <= 0) return;
        if (b.expiryDate && b.expiryDate < todayYmd) {
            expiredBatches.push(b);
        } else {
            validBatches.push(b);
        }
    });

    validBatches.sort((a, b) => String(a.expiryDate || "9999-12-31").localeCompare(String(b.expiryDate || "9999-12-31")));
    const validSum = validBatches.reduce((sum, b) => sum + Number(b.qty || 0), 0);
    const expiredSum = expiredBatches.reduce((sum, b) => sum + Number(b.qty || 0), 0);
    const sellableBoxes = batches.length > 0
        ? Math.round(validSum * 1000) / 1000
        : Math.max(0, Math.round(Number(prod?.boxQty || 0) * 1000) / 1000);

    const nearestValid = validBatches[0] || null;
    const isNearExpiry = Boolean(nearestValid && nearestValid.expiryDate && nearestValid.expiryDate <= limitYmd);
    const isAllExpired = expiredSum > 0 && sellableBoxes <= 0;

    return {
        todayYmd,
        validBatches,
        expiredBatches,
        nearestValid,
        sellableBoxes,
        quarantinedQty: Math.round(expiredSum * 1000) / 1000,
        isNearExpiry,
        isAllExpired
    };
};

function getItemUnitPrice(item, useInsurance) {
    const baseBox = useInsurance
        ? Number(item.product.prices?.[2]?.val ?? item.product.prices?.[0]?.val ?? 0)
        : Number(item.product.prices?.[0]?.val ?? 0);
    if (item.sellUnit === "strip") {
        const strips = window.getStripsPerBox(item.product);
        return Math.round((baseBox / strips) * 100) / 100;
    }
    return baseBox;
}

function getItemBoxEquivalent(item) {
    const qty = Number(item?.qty || 0);
    if (item?.sellUnit === "strip") {
        return qty / window.getStripsPerBox(item.product);
    }
    return qty;
}

function formatStockQtyText(boxesVal, prod, isAr) {
    const strips = window.getStripsPerBox(prod);
    const clean = Math.max(0, Math.round(Number(boxesVal || 0) * 1000) / 1000);
    if (clean <= 0) return isAr ? "نافذ (0)" : "Out: 0";
    if (strips <= 1) return isAr ? `${clean}` : `${clean}`;

    const wholeBoxes = Math.floor(clean + 1e-6);
    const remStrips = Math.round((clean - wholeBoxes) * strips);
    if (remStrips > 0 && remStrips < strips) {
        return isAr
            ? `${wholeBoxes} ع + ${remStrips} ش`
            : `${wholeBoxes}b + ${remStrips}s`;
    }
    return `${Math.round(clean)}`;
}

function deductProductFefoValidOnly(targetProd, boxesToDeduct) {
    if (!targetProd || boxesToDeduct <= 0) return;
    const todayYmd = getLocalTodayYmd();

    if (Array.isArray(targetProd.batches) && targetProd.batches.length > 0) {
        const validBatches = targetProd.batches
            .filter(b => !b.expiryDate || b.expiryDate >= todayYmd)
            .sort((a, b) => String(a.expiryDate || "9999").localeCompare(String(b.expiryDate || "9999")));

        let remaining = boxesToDeduct;
        for (let i = 0; i < validBatches.length; i++) {
            if (remaining <= 1e-6) break;
            const batch = validBatches[i];
            const bQty = Number(batch.qty || 0);
            if (bQty >= remaining) {
                batch.qty = Math.round((bQty - remaining) * 1000) / 1000;
                remaining = 0;
            } else {
                remaining = Math.round((remaining - bQty) * 1000) / 1000;
                batch.qty = 0;
            }
        }
        targetProd.batches = targetProd.batches.filter(b => Number(b.qty || 0) > 1e-4);
        targetProd.boxQty = Math.round(targetProd.batches.reduce((s, b) => s + Number(b.qty || 0), 0) * 1000) / 1000;
    } else {
        targetProd.boxQty = Math.max(0, Math.round((Number(targetProd.boxQty || 0) - boxesToDeduct) * 1000) / 1000);
    }
}

window.quarantineExpiredBatches = function(productId) {
    const prod = (window.products || []).find(p => p.id === productId);
    if (!prod) return;
    const isAr = (document.documentElement.lang || window.currentSystemLang || "ar") === "ar";
    const info = window.inspectProductBatches(prod);

    prod.batches = (prod.batches || []).filter(b => !b.expiryDate || b.expiryDate >= info.todayYmd);
    prod.boxQty = Math.round(prod.batches.reduce((s, b) => s + Number(b.qty || 0), 0) * 1000) / 1000;
    if (window.saveState) window.saveState();
    if (window.logActivity) {
        window.logActivity("حجر منتهي الصلاحية", `تم عزل ${info.quarantinedQty} عبوة منتهية الصلاحية من ${prod.tradeName}`);
    }
    const old = document.getElementById("expiredBatchBlockModal");
    if (old) old.remove();
    renderPOSProducts();
    if (window.showToast) {
        window.showToast(isAr
            ? `تم حجر وإزالة التشغيلات المنتهية من ${prod.tradeName} بنجاح`
            : `Quarantined expired batches for ${prod.tradeName}`);
    }
};

window.showExpiredBatchBlockModal = function(prod, batchInfo) {
    const old = document.getElementById("expiredBatchBlockModal");
    if (old) old.remove();

    const isAr = (document.documentElement.lang || window.currentSystemLang || "ar") === "ar";
    const sampleExpired = batchInfo?.expiredBatches?.[0] || {};
    const modal = document.createElement("div");
    modal.id = "expiredBatchBlockModal";
    modal.className = "modal active";
    modal.style.cssText = "display:flex;justify-content:center;align-items:center;position:fixed;inset:0;background:rgba(15,23,42,0.55);backdrop-filter:blur(4px);z-index:10050;";

    modal.innerHTML = `
        <div class="modal-content" style="max-width:450px;text-align:center;background:var(--bg-panel);border:2px solid var(--danger);border-radius:18px;padding:1.75rem;position:relative;">
            <button type="button" class="modal-close" onclick="this.closest('.modal').remove()"><i class="fas fa-times"></i></button>
            <div style="width:62px;height:62px;border-radius:50%;margin:0 auto 0.9rem;background:rgba(239,68,68,0.12);color:var(--danger);display:flex;align-items:center;justify-content:center;font-size:1.7rem;border:1px solid rgba(239,68,68,0.3);">
                <i class="fas fa-ban"></i>
            </div>
            <h3 style="color:var(--danger);margin:0 0 0.5rem;font-weight:800;">
                ${isAr ? "محظور: تشغيلة منتهية الصلاحية!" : "BLOCKED: Expired Batch Detected!"}
            </h3>
            <p style="color:var(--text-main);font-size:0.84rem;font-weight:700;margin:0 0 0.4rem;">${prod.tradeName}</p>
            <p style="color:var(--text-muted);font-size:0.78rem;line-height:1.55;margin:0 0 1rem;">
                ${isAr
                    ? `منع النظام بيع هذا الصنف تلقائياً لحماية المريض والامتثال للتفتيش الصيدلي.<br>تشغيلة: <strong style="color:var(--danger);font-family:var(--font-en);">${sampleExpired.batchNo || "-"}</strong> • انتهت في: <strong style="color:var(--danger);font-family:var(--font-en);">${sampleExpired.expiryDate || "-"}</strong>`
                    : `POS blocked dispensing to protect patient safety & compliance.<br>Batch: <strong style="color:var(--danger);font-family:var(--font-en);">${sampleExpired.batchNo || "-"}</strong> • Expired: <strong style="color:var(--danger);font-family:var(--font-en);">${sampleExpired.expiryDate || "-"}</strong>`
                }
            </p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                ${prod.activeIngredient ? `
                <button type="button" class="btn-primary" style="margin:0;padding:8px 14px;font-size:0.78rem;" onclick="this.closest('.modal').remove(); window.filterByActiveIngredient('${prod.activeIngredient}', '${prod.tradeName}');">
                    <i class="fas fa-exchange-alt"></i> ${isAr ? "عرض البدائل الآمنة" : "Safe Alternatives"}
                </button>` : ""}
                <button type="button" class="btn-primary" style="margin:0;padding:8px 14px;font-size:0.78rem;background:var(--danger);border-color:var(--danger);" onclick="window.quarantineExpiredBatches(${prod.id})">
                    <i class="fas fa-box-archive"></i> ${isAr ? "عزل للتوالف (Quarantine)" : "Quarantine Batch"}
                </button>
                <button type="button" class="pos-smart-action-btn" onclick="this.closest('.modal').remove(); if(window.logLostDemandQuick) window.logLostDemandQuick('${prod.tradeName.replace(/'/g, "")}', ${prod.id}, '${isAr ? "البديل متوقف لانتهاء الصلاحية" : "All batches expired"}');">
                    <i class="fas fa-clipboard-list"></i> ${isAr ? "إضافة للنواقص" : "Log Shortage"}
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
};

function renderPOSProducts() {
    const grid = document.getElementById("posProductsGrid");
    if (!grid) return;

    const prevScroll = grid.scrollTop;
    const isAr = (document.documentElement.lang || window.currentSystemLang || "ar") === "ar";
    grid.innerHTML = "";

    const filtered = window.products.filter(p => {
        let matchesActiveIngredient = true;
        if (activeIngredientFilter) {
            matchesActiveIngredient = p.activeIngredient === activeIngredientFilter;
        }

        const matchesCategory = activeFilterCategory === "all" || p.category === activeFilterCategory;
        const matchesSearch = p.tradeName.toLowerCase().includes(activePOSSearch.toLowerCase()) ||
                             p.barcode.includes(activePOSSearch) ||
                             p.scientificName.toLowerCase().includes(activePOSSearch.toLowerCase());
        return matchesCategory && matchesSearch && matchesActiveIngredient;
    });

    if (filtered.length === 0) {
        const cleanQuery = activePOSSearch.trim();
        const priorHits = cleanQuery && typeof window.getLostDemandCountForTerm === "function"
            ? window.getLostDemandCountForTerm(cleanQuery)
            : 0;
        const safeEscaped = cleanQuery.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        grid.innerHTML = `
            <div class="pos-empty-demand-banner">
                <div class="pos-empty-demand-icon"><i class="fas fa-search-minus"></i></div>
                <h4>${isAr ? (cleanQuery ? `«${cleanQuery}» غير متوفر في المخزن حالياً` : "لا توجد أصناف مطابقة") : (cleanQuery ? `"${cleanQuery}" is not in stock` : "No matching items")}</h4>
                <p>${isAr ? "سجّله في كشكول النواقص بضغطة واحدة لتوفير الطلب الحقيقي لعملائك بدلاً من نسيانه." : "Log this unmet customer request in 1 click so purchasing orders what clients ask for."}</p>
                ${priorHits > 0 ? `<span class="badge-custom warning" style="margin-bottom:8px;">${isAr ? `سأل عنه العملاء ${priorHits} مرات سابقاً` : `Requested ${priorHits} times previously`}</span>` : ""}
                <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
                    ${cleanQuery ? `
                    <button type="button" class="btn-primary" style="margin:0;padding:8px 14px;font-size:0.8rem;" onclick="window.logLostDemandQuick('${safeEscaped}', null, 'بحث كاشير POS'); renderPOSProducts();">
                        <i class="fas fa-clipboard-check"></i> ${isAr ? `تسجيل «${cleanQuery}» في كشكول النواقص` : `Log "${cleanQuery}" in Shortage List`}
                    </button>` : ""}
                    <button type="button" class="pos-smart-action-btn" onclick="if(window.openLostDemandModal) window.openLostDemandModal()">
                        <i class="fas fa-clipboard-list"></i> ${isAr ? "فتح كشكول النواقص" : "Open Shortage Log"}
                    </button>
                </div>
            </div>
        `;
        return;
    }

    filtered.forEach(p => {
        const info = window.inspectProductBatches(p);
        const strips = window.getStripsPerBox(p);
        const stripPrice = strips > 1 ? (Math.round((p.prices[0].val / strips) * 100) / 100).toFixed(2) : null;
        const isExpired = info.isAllExpired;
        const isOut = !isExpired && info.sellableBoxes <= 0;
        const isLow = !isExpired && !isOut && info.sellableBoxes <= Number(p.minStock || 2);
        const cartMatch = (window.cart || []).find(item => item.product && item.product.id === p.id);
        const inCartLabel = cartMatch ? `${cartMatch.qty}${cartMatch.sellUnit === "strip" ? (isAr ? "ش" : "s") : ""}` : "";

        const card = document.createElement("div");
        card.className = `pos-opt3-card ${isExpired ? "is-expired" : isOut ? "is-out" : isLow ? "is-low" : ""} ${cartMatch ? "in-cart" : ""}`;
        card.onclick = () => window.addToCart(p.id);

        const stockText = isExpired
            ? (isAr ? "منتهي" : "Expired")
            : isOut
            ? (isAr ? "نافذ (0)" : "Out: 0")
            : isLow
            ? (isAr ? `منخفض: ${formatStockQtyText(info.sellableBoxes, p, isAr)}` : `Low: ${formatStockQtyText(info.sellableBoxes, p, isAr)}`)
            : (isAr ? `متاح: ${formatStockQtyText(info.sellableBoxes, p, isAr)}` : `In: ${formatStockQtyText(info.sellableBoxes, p, isAr)}`);

        const statusBadge = isExpired
            ? `<span class="pos-opt3-quarantine-chip">${isAr ? "منتهي محظور" : "Expired"}</span>`
            : info.quarantinedQty > 0
            ? `<span class="pos-opt3-quarantine-chip" title="${isAr ? "تم عزل تشغيلات منتهية تلقائياً" : "Expired batch quarantined"}">${info.quarantinedQty} ${isAr ? "معزول" : "exp"}</span>`
            : info.isNearExpiry
            ? `<span class="pos-opt3-nearexp-chip" title="${info.nearestValid?.expiryDate || ""}">${isAr ? "قريب انتهاء" : "Near Exp"}</span>`
            : "";

        card.innerHTML = `
            <div style="min-width: 0;">
                <div class="pos-opt3-card-top">
                    <div class="pos-opt3-card-title" title="${p.tradeName}">${p.tradeName}</div>
                    ${inCartLabel ? `<span class="pos-opt3-incart-badge"><i class="fas fa-check"></i> ${inCartLabel}</span>` : statusBadge}
                </div>
                <div class="pos-opt3-card-sub" title="${p.scientificName}">${p.scientificName || ""}</div>
            </div>
            <div class="pos-opt3-card-foot">
                <div style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap; min-width: 0;">
                    <span class="pos-opt3-stock-pill">${stockText}</span>
                    ${p.activeIngredient ? `
                    <button type="button" class="product-card-alternatives-btn" onclick="event.stopPropagation(); window.filterByActiveIngredient('${p.activeIngredient}', '${p.tradeName}')" title="${isAr ? "عرض البدائل لهذا الدواء" : "Show Alternatives"}">
                        <i class="fas fa-exchange-alt"></i>
                    </button>` : ""}
                    ${(isOut || isExpired) ? `
                    <button type="button" class="pos-card-demand-btn" onclick="event.stopPropagation(); if(window.logLostDemandQuick) window.logLostDemandQuick('${p.tradeName.replace(/'/g, "")}', ${p.id}, '${isExpired ? "صلاحية منتهية" : "نفاد مخزون"}')" title="${isAr ? "تسجيل في كشكول النواقص" : "Log Shortage"}">
                        + ${isAr ? "نواقص" : "Log"}
                    </button>` : ""}
                </div>
                <div style="text-align:end; flex-shrink: 0;">
                    <div class="pos-opt3-price">${p.prices[0].val.toFixed(2)}</div>
                    ${stripPrice && !isExpired ? `<div class="pos-opt3-strip-hint">${isAr ? `شريط ${stripPrice}` : `strip ${stripPrice}`}</div>` : ""}
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
    grid.scrollTop = prevScroll;
}

window.filterPOSCategory = function(cat, element) {
    activeFilterCategory = cat;
    window.clearActiveIngredientFilter();
    const chips = element.parentNode.querySelectorAll(".category-chip");
    chips.forEach(c => c.classList.remove("active"));
    element.classList.add("active");
    renderPOSProducts();
};

window.searchPOSProducts = function(val) {
    activePOSSearch = val;
    renderPOSProducts();
};

window.addToCart = function(productId) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.pos;
        if (perms && perms.add === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لإضافة مبيعات في الـ POS!");
            return false;
        }
    }
    const prod = window.products.find(p => p.id === productId);
    if (!prod) return false;

    const info = window.inspectProductBatches(prod);
    if (info.isAllExpired) {
        window.playBeep("error");
        window.showExpiredBatchBlockModal(prod, info);
        return false;
    }

    if (info.sellableBoxes <= 0) {
        const isAr = (document.documentElement.lang || window.currentSystemLang || "ar") === "ar";
        window.showToast(isAr ? "عذراً، هذا الصنف نفذ بالكامل من المخزن!" : "Sorry, this product is out of stock!");
        return false;
    }

    const cartItem = window.cart.find(item => item.product.id === productId);
    const stepBoxes = cartItem && cartItem.sellUnit === "strip" ? 1 / window.getStripsPerBox(prod) : 1;
    const currentBoxes = cartItem ? getItemBoxEquivalent(cartItem) : 0;

    if (currentBoxes + stepBoxes > info.sellableBoxes + 1e-6) {
        window.showToast("الكمية المطلوبة تتجاوز الرصيد الصالح المتاح بالمخزن!");
        return false;
    }

    if (cartItem) {
        cartItem.qty++;
    } else {
        window.cart.push({ product: prod, qty: 1, sellUnit: "box" });
    }

    window.saveState();
    window.showToast(`تمت إضافة ${prod.tradeName} إلى سلة الصرف`);
    renderPOSCart();
    return true;
};

window.setCartItemUnit = function(productId, unit) {
    const item = window.cart.find(i => i.product && i.product.id === productId);
    if (!item) return;
    const strips = window.getStripsPerBox(item.product);
    if (unit === "strip" && strips <= 1) return;

    const newUnit = unit === "strip" ? "strip" : "box";
    if (item.sellUnit === newUnit) return;

    const info = window.inspectProductBatches(item.product);
    const neededBoxes = newUnit === "strip" ? item.qty / strips : item.qty;
    if (neededBoxes > info.sellableBoxes + 1e-6) {
        item.qty = Math.max(1, Math.floor(info.sellableBoxes));
    }
    item.sellUnit = newUnit;
    window.saveState();
    renderPOSCart();
};

function renderPOSCart() {
    const container = document.getElementById("posCartItems");
    if (!container) return;

    const isAr = (document.documentElement.lang || window.currentSystemLang || "ar") === "ar";
    const totalCount = (window.cart || []).reduce((sum, i) => sum + Number(i.qty || 0), 0);
    const countBadge = document.getElementById("posTicketItemCount");
    if (countBadge) countBadge.innerText = totalCount;

    container.innerHTML = "";

    if (!window.cart || window.cart.length === 0) {
        container.innerHTML = `<div style="text-align: center; color: var(--text-muted); font-size: 0.8rem; padding: 1.5rem 0.5rem;">${isAr ? 'سلة البيع فارغة حالياً — اضغط على أي دواء أو امسح الباركود.' : 'Ticket is empty — tap any medicine or scan barcode.'}</div>`;
        recalculateCart();
        checkCartSafety();
        renderPOSProducts();
        return;
    }

    const useInsurance = Boolean(window.currentInsuranceSelection);
    window.cart.forEach(item => {
        const strips = window.getStripsPerBox(item.product);
        const unitMode = item.sellUnit === "strip" && strips > 1 ? "strip" : "box";
        item.sellUnit = unitMode;
        const unitPrice = getItemUnitPrice(item, useInsurance);
        const rowTotal = (unitPrice * item.qty).toFixed(2);
        const unitLabel = unitMode === "strip" ? (isAr ? "شريط" : "Strip") : (isAr ? "علبة" : "Box");

        const div = document.createElement("div");
        div.className = "pos-opt3-ticket-row";
        div.innerHTML = `
            <div class="pos-opt3-row-info">
                <div class="pos-opt3-row-name" title="${item.product.tradeName}">${item.product.tradeName}</div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;">
                    <span class="pos-opt3-row-unit">${unitPrice.toFixed(2)} × ${item.qty} ${strips > 1 ? unitLabel : ""}</span>
                    ${strips > 1 ? `
                    <span class="pos-unit-switch">
                        <button type="button" class="${unitMode === "box" ? "active" : ""}" onclick="window.setCartItemUnit(${item.product.id}, 'box')">${isAr ? "علبة" : "Box"}</button>
                        <button type="button" class="${unitMode === "strip" ? "active" : ""}" onclick="window.setCartItemUnit(${item.product.id}, 'strip')">${isAr ? "شريط" : "Strip"}</button>
                    </span>` : ""}
                </div>
                ${item.dosage ? `<div class="pos-opt3-row-dosage" title="${item.dosage}"><i class="fas fa-prescription"></i> ${item.dosage}</div>` : ""}
            </div>
            <div class="cart-item-qty-selector" style="gap: 4px;">
                <button type="button" class="cart-item-qty-btn" onclick="updateCartQty(${item.product.id}, -1)">-</button>
                <span class="cart-item-qty-value">${item.qty}</span>
                <button type="button" class="cart-item-qty-btn" onclick="updateCartQty(${item.product.id}, 1)">+</button>
            </div>
            <div class="pos-opt3-row-total">${rowTotal}</div>
            <button type="button" class="cart-item-remove-btn" onclick="removeFromCart(${item.product.id})" title="${isAr ? 'حذف' : 'Remove'}"><i class="fas fa-trash-alt"></i></button>
        `;
        container.appendChild(div);
    });

    recalculateCart();
    checkCartSafety();
    renderPOSProducts();
}

window.updateCartQty = function(productId, delta) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.pos;
        if (perms && perms.edit === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لتعديل كمية السلة في الـ POS!");
            return;
        }
    }
    const item = window.cart.find(i => i.product.id === productId);
    if (!item) return;
    
    const newQty = item.qty + delta;
    if (newQty <= 0) {
        removeFromCart(productId);
    } else {
        const info = window.inspectProductBatches(item.product);
        const strips = window.getStripsPerBox(item.product);
        const neededBoxes = item.sellUnit === "strip" ? newQty / strips : newQty;
        if (neededBoxes > info.sellableBoxes + 1e-6) {
            window.showToast("الكمية المطلوبة تجاوزت الرصيد الصالح المتاح بالمخزن!");
            return;
        }
        item.qty = newQty;
    }
    window.saveState();
    renderPOSCart();
};

window.removeFromCart = function(productId) {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.pos;
        if (perms && perms.delete === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لحذف أصناف من سلة الـ POS!");
            return;
        }
    }
    window.cart = window.cart.filter(i => i.product.id !== productId);
    window.saveState();
    renderPOSCart();
};

window.clearPOSCart = function() {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.pos;
        if (perms && perms.delete === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لتفريغ سلة الـ POS!");
            return;
        }
    }
    window.cart = [];
    window.saveState();
    
    // Reset cash calculator inputs
    const receivedInput = document.getElementById("posCashReceived");
    if (receivedInput) receivedInput.value = "";
    const changeDisplay = document.getElementById("posCashChange");
    if (changeDisplay) {
        changeDisplay.innerText = "0.00 ج.م";
        changeDisplay.style.color = "var(--text-muted)";
    }
    
    renderPOSCart();
};

window.toggleInsurancePOS = function() {
    const isChecked = document.getElementById("posInsuranceToggle").checked;
    const details = document.getElementById("insuranceDetailsBlock");
    const insPaidRow = document.getElementById("insurancePaidRow");
    
    if (isChecked) {
        details.style.display = "block";
        insPaidRow.style.display = "flex";
        window.currentInsuranceSelection = window.insuranceCo[0];
        // Populate select box
        const select = document.getElementById("posInsuranceCompany");
        select.innerHTML = window.insuranceCo.map(c => `<option value="${c.id}">${c.name} (${Math.round(c.rate * 100)}%)</option>`).join("");
    } else {
        details.style.display = "none";
        insPaidRow.style.display = "none";
        window.currentInsuranceSelection = null;
    }
    
    recalculateCart();
};

window.toggleDeliveryPOS = function() {
    const isChecked = document.getElementById("posDeliveryToggle").checked;
    const block = document.getElementById("posDeliveryDetailsBlock");
    if (block) {
        block.style.display = isChecked ? "flex" : "none";
    }
    if (isChecked) {
        window.populatePosDelegatesDropdown();
    }
};

window.populatePosDelegatesDropdown = function() {
    const select = document.getElementById("posDelDelegateSelect");
    if (!select) return;
    
    select.innerHTML = '<option value="">-- اختر المندوب (اختياري) --</option>';
    if (window.delegates && window.delegates.length > 0) {
        window.delegates.forEach(d => {
            const option = document.createElement("option");
            option.value = d.id;
            let statusText = d.status === 'active' ? 'نشط' : d.status === 'busy' ? 'مشغول' : d.status;
            option.innerText = `${d.name} (${statusText}) - عمولة: ${d.commission || 0}%`;
            select.appendChild(option);
        });
    }
};

window.recalculateCart = function() {
    let subtotal = 0;
    
    window.cart.forEach(item => {
        const price = getItemUnitPrice(item, Boolean(window.currentInsuranceSelection));
        subtotal += price * item.qty;
    });
    
    const discount = parseFloat(document.getElementById("cartDiscountInput").value) || 0;
    
    let insurancePaid = 0;
    let finalTotal = subtotal - discount;
    
    if (window.currentInsuranceSelection) {
        const selectedId = parseInt(document.getElementById("posInsuranceCompany").value);
        const comp = window.insuranceCo.find(c => c.id === selectedId);
        if (comp) {
            insurancePaid = (subtotal - discount) * comp.rate;
            finalTotal = (subtotal - discount) - insurancePaid;
        }
    }
    
    if (finalTotal < 0) finalTotal = 0;
    
    const subtotalEl = document.getElementById("cartSubtotal");
    if (subtotalEl) subtotalEl.innerText = window.formatCurrency(subtotal);
    
    const insPaidEl = document.getElementById("cartInsurancePaid");
    if (insPaidEl) insPaidEl.innerText = "-" + window.formatCurrency(insurancePaid);
    
    const finalEl = document.getElementById("cartFinalTotal");
    if (finalEl) finalEl.innerText = window.formatCurrency(finalTotal);

    const btnTotalEl = document.getElementById("cartCheckoutBtnTotal");
    if (btnTotalEl) btnTotalEl.innerText = window.formatCurrency(finalTotal);
    
    // Update cash change calculator
    window.calculatePOSChange();
};

window.checkoutPOSCart = function() {
    if (window.currentUser && window.currentUser.role !== "admin") {
        const perms = window.rolePermissions[window.currentUser.role]?.pos;
        if (perms && perms.add === false) {
            window.showToast("⚠️ حظر: ليس لديك صلاحية لتأكيد وصرف فواتير الـ POS!");
            return;
        }
    }
    if (window.cart.length === 0) {
        window.showToast("خطأ: لا توجد منتجات بصندوق السلة لإتمام الدفع!");
        return;
    }

    const isDelivery = document.getElementById("posDeliveryToggle").checked;
    let delPatient = "";
    let delPhone = "";
    let delAddress = "";
    if (isDelivery) {
        delPatient = document.getElementById("posDelPatient").value.trim();
        delPhone = document.getElementById("posDelPhone").value.trim();
        delAddress = document.getElementById("posDelAddress").value.trim();
        if (!delPatient || !delAddress) {
            window.showToast("⚠️ خطأ: يرجى إدخال اسم المستلم وعنوان التوصيل!");
            return;
        }
    }

    const isInsurance = document.getElementById("posInsuranceToggle").checked;
    let insuranceName = "";
    let rate = 0;
    
    if (isInsurance) {
        const id = parseInt(document.getElementById("posInsuranceCompany").value);
        const comp = window.insuranceCo.find(c => c.id === id);
        insuranceName = comp.name;
        rate = comp.rate;
    }
    
    const txId = "TX-" + Math.floor(1000 + Math.random() * 9000);
    const branchSelect = document.getElementById("posBranchSelect");
    const branchVal = branchSelect ? branchSelect.value : "main";
    const branchLabel = branchSelect ? branchSelect.options[branchSelect.selectedIndex].text : "فرع القاهرة (الرئيسي)";
    const activeBranchObj = window.branches.find(b => b.id === branchVal) || window.branches[0];
    const activeBranchAddress = window.currentSystemLang === 'ar' ? activeBranchObj.addressAr : activeBranchObj.addressEn;
    const activeBranchPhone = activeBranchObj.phone;

    for (const item of window.cart) {
        const liveProd = window.products.find(p => p.id === item.product.id) || item.product;
        const info = window.inspectProductBatches(liveProd);
        if (info.isAllExpired || getItemBoxEquivalent(item) > info.sellableBoxes + 1e-6) {
            window.playBeep("error");
            window.showExpiredBatchBlockModal(liveProd, info);
            return;
        }
    }

    let subtotal = 0;
    window.cart.forEach(item => {
        const price = getItemUnitPrice(item, isInsurance);
        subtotal += price * item.qty;
        
        // Deduct from main stock & valid non-expired batches only (FEFO)
        const targetProd = window.products.find(p => p.id === item.product.id);
        deductProductFefoValidOnly(targetProd, getItemBoxEquivalent(item));

        // Auto-complete prescription status if linked
        if (item.rxId) {
            const rx = window.prescriptions.find(r => r.id === item.rxId);
            if (rx) {
                rx.status = "Filled";
                rx.invoiceId = txId;
            }
        }
    });
    
    const discount = parseFloat(document.getElementById("cartDiscountInput").value) || 0;
    const netTotal = subtotal - discount;
    const insPaid = isInsurance ? netTotal * rate : 0;
    const finalTotal = netTotal - insPaid;
    
    const payMethod = document.getElementById("posPaymentMethod")?.value || "cash";
    if (payMethod === "digital") {
        const payUrl = `https://pay.rxflow.com/pay/${txId}`;
        document.getElementById("digitalPayAmount").innerText = window.formatCurrency(finalTotal);
        document.getElementById("digitalPayLink").value = payUrl;
        const qrEl = document.getElementById("digitalPayQR");
        if (qrEl) {
            if (typeof window.renderPosOfflineQrSvg === "function") {
                qrEl.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(window.renderPosOfflineQrSvg(payUrl, 150));
            } else {
                qrEl.alt = payUrl;
            }
        }
        
        window.pendingDigitalTransaction = {
            txId,
            isDelivery,
            delPatient,
            delPhone,
            delAddress,
            isInsurance,
            insuranceName,
            rate,
            subtotal,
            discount,
            netTotal,
            insPaid,
            finalTotal,
            branch: branchVal,
            branchLabel: branchLabel,
            cart: JSON.parse(JSON.stringify(window.cart))
        };
        
        document.getElementById("digitalPaymentModal").classList.add("active");
        return;
    }
    
    let creditPatientName = "";
    if (payMethod === "credit") {
        const patientId = document.getElementById("posPatientSelect").value;
        if (!patientId) {
            window.showToast("⚠️ يجب اختيار حساب مريض لتسجيل الفاتورة كـ بيع آجل!");
            return;
        }
        
        const patient = window.patients.find(p => p.id === patientId);
        if (!patient) {
            window.showToast("⚠️ الحساب المختار غير موجود!");
            return;
        }
        
        if (patient.debt + finalTotal > patient.creditLimit) {
            window.showToast(`⚠️ خطأ: قيمة الفاتورة تتخطى الحد الائتماني للمريض (الرصيد الحالي: ${window.formatCurrency(patient.debt)} + المطلوب: ${window.formatCurrency(finalTotal)} > الحد: ${window.formatCurrency(patient.creditLimit)})!`);
            return;
        }
        
        // Update patient
        patient.debt += finalTotal;
        patient.lastActivity = new Date().toISOString().replace("T", " ").substring(0, 16);
        patient.history.push({
            date: patient.lastActivity,
            type: "credit_purchase",
            amount: finalTotal,
            method: "credit",
            notes: `فاتورة مبيعات رقم #${txId}`
        });
        creditPatientName = patient.name;
    }
    
    const ocrPatient = (window.cart.find(item => item.rxPatient) || {}).rxPatient || "";
    const saleRecord = {
        id: txId,
        date: new Date().toISOString().slice(0, 19).replace("T", " "),
        total: subtotal,
        customerPays: finalTotal,
        insurancePaid: insPaid,
        insuranceName: insuranceName,
        paymentMethod: payMethod,
        patientName: creditPatientName || (isDelivery ? delPatient : "") || ocrPatient,
        itemsCount: window.cart.length,
        branch: branchVal,
        branchLabel: branchLabel,
        user: window.currentUser ? window.currentUser.name : "د. أحمد كمال",
        items: window.cart.map(item => {
            const unitSuffix = item.sellUnit === "strip" ? " (شريط)" : "";
            return {
                productId: item.product.id,
                name: `${item.product.tradeName}${unitSuffix}`,
                barcode: item.product.barcode || "",
                dosage: item.dosage || "",
                sellUnit: item.sellUnit || "box",
                qty: item.qty,
                price: getItemUnitPrice(item, isInsurance)
            };
        })
    };
    window.lastCompletedSale = saleRecord;
    
    window.salesHistory.push(saleRecord);
    
    if (isDelivery) {
        const selectedDelId = document.getElementById("posDelDelegateSelect").value;
        const delegateId = selectedDelId ? parseInt(selectedDelId) : null;
        let deliveryStatus = "جاهز للشحن";
        if (delegateId) {
            deliveryStatus = "قيد التوصيل";
            const delegate = window.delegates.find(d => d.id === delegateId);
            if (delegate) delegate.status = "خارج للتوصيل";
        }

        if (!window.deliveryOrders) window.deliveryOrders = [];
        window.deliveryOrders.push({
            id: "DEL-" + txId.split("-")[1],
            patientName: delPatient,
            patientPhone: delPhone || "غير مسجل",
            address: delAddress,
            amount: finalTotal,
            delegateId: delegateId,
            status: deliveryStatus,
            paymentStatus: payMethod === "credit" ? "آجل على الحساب" : "غير مدفوع",
            fromPOS: true,
            items: window.cart.map(item => ({
                productId: item.product.id,
                name: item.product.tradeName,
                qty: item.qty,
                price: isInsurance ? item.product.prices[2].val : item.product.prices[0].val
            }))
        });
        window.saveState();
        
        // Clear fields
        document.getElementById("posDeliveryToggle").checked = false;
        document.getElementById("posDeliveryDetailsBlock").style.display = "none";
        document.getElementById("posDelPatient").value = "";
        document.getElementById("posDelPhone").value = "";
        document.getElementById("posDelAddress").value = "";
        document.getElementById("posDelDelegateSelect").value = "";
    }
    
    // Auto-update dashboard metrics
    if (payMethod === "credit") {
        window.showToast(`✅ تم إتمام الفاتورة رقم ${txId} وتسجيلها كمديونية على حساب: ${creditPatientName}`);
        window.logActivity("صرف POS آجل", `صرف فاتورة آجل رقم ${txId} للمريض ${creditPatientName} بقيمة ${window.formatCurrency(finalTotal)}`);
    } else {
        window.showToast(`تم إتمام وإصدار عملية الصرف بنجاح بالرقم: ${txId}`);
        window.logActivity("صرف POS", `صرف فاتورة رقم ${txId} بقيمة ${window.formatCurrency(finalTotal)}`);
    }
    
    // Render printable Receipt Modal
    const receiptContent = document.getElementById("receiptContent");
    const payMethodLabel = payMethod === "cash" ? "نقدي (Cash)" : payMethod === "card" ? "شبكة/فيزا" : payMethod === "credit" ? `آجل على الحساب (${creditPatientName})` : "دفع إلكتروني";
    receiptContent.innerHTML = `
        <div style="text-align: center; padding-bottom: 12px; border-bottom: 2px dashed var(--panel-border); margin-bottom: 12px;">
            <div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: var(--primary-glow); color: var(--primary); font-size: 1.3rem; margin-bottom: 8px;">
                <i class="fas fa-prescription-bottle-alt"></i>
            </div>
            <h3 style="margin: 0; font-size: 1.15rem; color: var(--text-main); font-weight: 800; font-family: var(--font-ar);">صيدلية RxFlow الطبية - ${branchLabel}</h3>
            <span style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 2px;">العنوان: ${activeBranchAddress} | هاتف: ${activeBranchPhone}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 0.75rem; color: var(--text-main); margin-bottom: 12px; direction: rtl; text-align: right;">
            <div><strong>رقم الفاتورة:</strong> <span style="font-family: var(--font-en); font-weight: bold; color: var(--primary);">${txId}</span></div>
            <div><strong>طريقة الدفع:</strong> <span style="font-weight: 700;">${payMethodLabel}</span></div>
            <div><strong>التاريخ:</strong> <span style="font-family: var(--font-en); color: var(--text-muted);">${saleRecord.date}</span></div>
            <div><strong>الصيدلي:</strong> <span style="color: var(--text-muted);">${window.currentUser.name}</span></div>
            ${isInsurance ? `<div style="grid-column: span 2; border-top: 1px dashed var(--panel-border); padding-top: 4px; margin-top: 4px;"><strong>الجهة الضامنة:</strong> <span style="font-weight: bold; color: var(--primary);">${insuranceName}</span></div>` : ""}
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
                ${saleRecord.items.map(item => `
                    <tr style="border-bottom: 1px solid rgba(0,0,0,0.02);">
                        <td style="padding: 6px 0; font-weight: bold; color: var(--text-main);">${item.name}</td>
                        <td style="padding: 6px 0; text-align: center; font-family: var(--font-en); font-weight: 700;">${item.qty}</td>
                        <td style="padding: 6px 0; text-align: left; font-family: var(--font-en); font-weight: 700; color: var(--text-main); white-space: nowrap;">${window.formatCurrency(item.price * item.qty)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
        <div style="border-top: 1px dashed var(--panel-border); padding-top: 8px; font-size: 0.78rem; direction: rtl; text-align: right; display: flex; flex-direction: column; gap: 4px;">
            <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--text-muted);">المجموع الفرعي:</span>
                <span style="font-family: var(--font-en); font-weight: bold;">${window.formatCurrency(subtotal)}</span>
            </div>
            ${discount > 0 ? `
            <div style="display: flex; justify-content: space-between; color: var(--danger);">
                <span>الخصم الممنوح:</span>
                <span style="font-family: var(--font-en); font-weight: bold;">-${window.formatCurrency(discount)}</span>
            </div>` : ""}
            ${isInsurance ? `
            <div style="display: flex; justify-content: space-between; color: var(--primary);">
                <span>مساهمة شركة التأمين:</span>
                <span style="font-family: var(--font-en); font-weight: bold;">-${window.formatCurrency(insPaid)}</span>
            </div>` : ""}
            <div style="display: flex; justify-content: space-between; font-size: 0.95rem; font-weight: 800; border-top: 2px solid var(--panel-border); padding-top: 6px; margin-top: 2px; color: var(--primary);">
                <span>${payMethod === 'credit' ? 'المستحق على الحساب' : 'صافي المطلوب سداده'}:</span>
                <span style="font-family: var(--font-en);">${window.formatCurrency(finalTotal)}</span>
            </div>
        </div>
        ${getReceiptQrAndBarcodeHtml(txId, finalTotal, saleRecord.date)}
    `;
    
    // Open receipt modal
    document.getElementById("receiptModal").classList.add("active");
    
    // Reset Cart
    window.cart = [];
    window.saveState();
    
    document.getElementById("cartDiscountInput").value = 0;
    document.getElementById("posInsuranceToggle").checked = false;
    document.getElementById("insuranceDetailsBlock").style.display = "none";
    document.getElementById("insurancePaidRow").style.display = "none";
    window.currentInsuranceSelection = null;
    
    document.getElementById("posPaymentMethod").value = "cash";
    document.getElementById("posPatientSelectBlock").style.display = "none";
    const cashInput = document.getElementById("posCashReceived");
    if (cashInput) cashInput.value = "";
    window.handlePaymentMethodChange();
    
    // Refresh tables
    window.updatePOSDrawerCash();
    renderPOSProducts();
    renderPOSCart();
    if (typeof renderPOSRecentSales === 'function') renderPOSRecentSales();
};

window.printReceipt = function() {
    window.print();
};

window.holdPOSCart = function() {
    if (window.cart.length === 0) {
        window.showToast("خطأ: السلة فارغة ولا يمكن تعليقها!");
        return;
    }

    const note = prompt("أدخل اسماً أو علامة لتمييز هذه الفاتورة المعلقة (مثال: عميل الروشتة، أبو أحمد):");
    if (note === null) return; // cancelled

    const refName = note.trim() || "فاتورة غير مسماة";
    const newSuspended = {
        id: "SC-" + Date.now(),
        refName: refName,
        time: new Date().toTimeString().slice(0, 5),
        cart: window.cart,
        discount: parseFloat(document.getElementById("cartDiscountInput").value) || 0,
        insuranceChecked: document.getElementById("posInsuranceToggle").checked,
        insuranceCompanyId: document.getElementById("posInsuranceCompany") ? document.getElementById("posInsuranceCompany").value : null
    };

    let suspended = JSON.parse(localStorage.getItem("suspendedCarts")) || [];
    suspended.push(newSuspended);
    localStorage.setItem("suspendedCarts", JSON.stringify(suspended));

    // Clear cart
    window.cart = [];
    window.saveState();

    // Reset inputs
    document.getElementById("cartDiscountInput").value = 0;
    document.getElementById("posInsuranceToggle").checked = false;
    document.getElementById("insuranceDetailsBlock").style.display = "none";
    document.getElementById("insurancePaidRow").style.display = "none";
    window.currentInsuranceSelection = null;

    window.showToast(`تم تعليق الفاتورة بنجاح باسم: ${refName}`);
    window.logActivity("تعليق فاتورة", `تم تعليق فاتورة POS باسم ${refName}`);

    renderPOSCart();
    renderSuspendedCartsDropdown();
};

window.resumePOSCart = function(suspendedId) {
    if (!suspendedId) return;

    let suspended = JSON.parse(localStorage.getItem("suspendedCarts")) || [];
    const foundIdx = suspended.findIndex(s => s.id === suspendedId);
    if (foundIdx === -1) return;

    const restored = suspended[foundIdx];

    if (window.cart.length > 0) {
        const confirmRestore = confirm("تحذير: السلة الحالية بها منتجات. هل تريد استبدالها بالفاتورة المسترجعة؟");
        if (!confirmRestore) {
            document.getElementById("suspendedCartsSelect").value = "";
            return;
        }
    }

    // Restore state
    window.cart = restored.cart;
    window.saveState();

    document.getElementById("cartDiscountInput").value = restored.discount;
    document.getElementById("posInsuranceToggle").checked = restored.insuranceChecked;

    if (restored.insuranceChecked) {
        document.getElementById("insuranceDetailsBlock").style.display = "block";
        document.getElementById("insurancePaidRow").style.display = "flex";
        
        const select = document.getElementById("posInsuranceCompany");
        select.innerHTML = window.insuranceCo.map(c => `<option value="${c.id}">${c.name} (${Math.round(c.rate * 100)}%)</option>`).join("");
        if (restored.insuranceCompanyId) {
            select.value = restored.insuranceCompanyId;
        }
        const selectedId = parseInt(select.value);
        window.currentInsuranceSelection = window.insuranceCo.find(c => c.id === selectedId);
    } else {
        document.getElementById("insuranceDetailsBlock").style.display = "none";
        document.getElementById("insurancePaidRow").style.display = "none";
        window.currentInsuranceSelection = null;
    }

    // Remove from suspended
    suspended.splice(foundIdx, 1);
    localStorage.setItem("suspendedCarts", JSON.stringify(suspended));

    window.showToast(`تم استرجاع الفاتورة المعلقة: ${restored.refName}`);
    window.logActivity("استرجاع فاتورة", `تم استرجاع فاتورة معلقة باسم ${restored.refName}`);

    renderPOSCart();
    renderSuspendedCartsDropdown();
};

function renderSuspendedCartsDropdown() {
    const wrapper = document.getElementById("suspendedCartsWrapper");
    const select = document.getElementById("suspendedCartsSelect");
    const countBadge = document.getElementById("posHeldCountBadge");
    const suspended = JSON.parse(localStorage.getItem("suspendedCarts")) || [];
    if (countBadge) countBadge.innerText = suspended.length;

    if (!wrapper || !select) return;

    if (suspended.length === 0) {
        wrapper.style.display = "none";
        return;
    }

    wrapper.style.display = "block";
    select.innerHTML = '<option value="">-- اختر فاتورة لاسترجاعها --</option>';
    suspended.forEach(s => {
        select.innerHTML += `<option value="${s.id}">${s.refName} (${s.time} - ${s.cart.length} أصناف)</option>`;
    });
}

// Active Ingredient Filters
window.filterByActiveIngredient = function(ingredient, tradeName) {
    activeIngredientFilter = ingredient;
    activeIngredientFilterTradeName = tradeName;
    
    const filterBar = document.getElementById("activeIngredientFilterBar");
    const filterName = document.getElementById("activeIngredientFilterName");
    const filterVal = document.getElementById("activeIngredientFilterVal");
    
    if (filterBar && filterName && filterVal) {
        filterName.innerText = tradeName;
        filterVal.innerText = ingredient;
        filterBar.style.display = "flex";
    }
    
    renderPOSProducts();
};

window.clearActiveIngredientFilter = function() {
    activeIngredientFilter = "";
    activeIngredientFilterTradeName = "";
    
    const filterBar = document.getElementById("activeIngredientFilterBar");
    if (filterBar) {
        filterBar.style.display = "none";
    }
    
    renderPOSProducts();
};

// Drug Safety Warning & Contraindications Checker
function checkCartSafety() {
    const alertsContainer = document.getElementById("posCartAlerts");
    if (!alertsContainer) return;
    
    alertsContainer.innerHTML = "";
    
    if (window.cart.length <= 1) {
        alertsContainer.style.display = "none";
        return;
    }
    
    const activeIngredientCounts = {};
    window.cart.forEach(item => {
        const ingredient = item.product.activeIngredient;
        if (ingredient) {
            if (!activeIngredientCounts[ingredient]) {
                activeIngredientCounts[ingredient] = [];
            }
            activeIngredientCounts[ingredient].push(item.product.tradeName);
        }
    });
    
    const warnings = [];
    
    // 1. Active Ingredient Duplication
    for (const [ingredient, tradeNames] of Object.entries(activeIngredientCounts)) {
        if (tradeNames.length > 1) {
            warnings.push({
                type: "danger",
                text: `<strong>تكرار مادة فعالة (${ingredient}):</strong> السلة تحتوي على (${tradeNames.join(" و ")}) وكلاهما يحتويان على نفس المادة. خطر الجرعة الزائدة!`
            });
        }
    }
    
    // 2. Drug-Drug Interactions
    const cartIngredients = window.cart.map(item => item.product.activeIngredient);
    const interactionRules = [
        {
            ingredients: ["Diclofenac", "Ibuprofen"],
            type: "danger",
            text: "<strong>تداخل دوائي خطير (Diclofenac + Ibuprofen):</strong> كلاهما مضادات التهاب غير ستيرويدية (NSAIDs). استخدامهما معاً يزيد من خطر قرحة المعدة والنزيف الكلوي."
        },
        {
            ingredients: ["Diclofenac", "Metformin"],
            type: "warning",
            text: "<strong>تفاعل دوائي متوسط (Diclofenac + Metformin):</strong> Cataflam قد يقلل وظائف الكلى مما يزيد من تراكم Metformin وخطر الحماض اللبني (Lactic Acidosis)."
        }
    ];
    
    interactionRules.forEach(rule => {
        const hasAll = rule.ingredients.every(ing => cartIngredients.includes(ing));
        if (hasAll) {
            warnings.push({
                type: rule.type,
                text: rule.text
            });
        }
    });
    
    if (warnings.length === 0) {
        alertsContainer.style.display = "none";
        return;
    }
    
    alertsContainer.style.display = "flex";
    warnings.forEach(w => {
        const alertDiv = document.createElement("div");
        alertDiv.className = `badge-custom ${w.type}`;
        alertDiv.style.display = "flex";
        alertDiv.style.alignItems = "center";
        alertDiv.style.gap = "8px";
        alertDiv.style.padding = "10px";
        alertDiv.style.borderRadius = "10px";
        alertDiv.style.fontSize = "0.78rem";
        alertDiv.style.lineHeight = "1.4";
        alertDiv.style.width = "100%";
        alertDiv.style.boxSizing = "border-box";
        alertDiv.style.textAlign = "right";
        
        let iconHtml = '<i class="fas fa-exclamation-triangle"></i>';
        if (w.type === 'danger') {
            alertDiv.style.background = "var(--danger-bg)";
            alertDiv.style.border = "1px solid var(--danger-border)";
            alertDiv.style.color = "var(--danger)";
        } else if (w.type === 'warning') {
            alertDiv.style.background = "var(--warning-bg)";
            alertDiv.style.border = "1px solid var(--warning-border)";
            alertDiv.style.color = "var(--warning-text)";
            iconHtml = '<i class="fas fa-exclamation-circle"></i>';
        }
        
        alertDiv.innerHTML = `${iconHtml} <span>${w.text}</span>`;
        alertsContainer.appendChild(alertDiv);
    });
}

// Global Keyboard Shortcuts
document.addEventListener("keydown", function(e) {
    // F2: Focus and select search input
    if (e.key === "F2") {
        const searchInput = document.getElementById("posSearchInput");
        if (searchInput) {
            e.preventDefault();
            searchInput.focus();
            searchInput.select();
        }
    }
    
    // F8: Hold / Suspend cart
    if (e.key === "F8") {
        e.preventDefault();
        window.holdPOSCart();
    }
    
    // F9: Checkout / Confirm sale
    if (e.key === "F9") {
        e.preventDefault();
        window.checkoutPOSCart();
    }
    
    // Escape: Clear search or close receipt modal
    if (e.key === "Escape") {
        const receiptModal = document.getElementById("receiptModal");
        if (receiptModal && receiptModal.classList.contains("active")) {
            e.preventDefault();
            window.closeModal("receiptModal");
        } else {
            const searchInput = document.getElementById("posSearchInput");
            if (searchInput && document.activeElement === searchInput) {
                e.preventDefault();
                searchInput.value = "";
                window.searchPOSProducts("");
                searchInput.blur();
            }
        }
    }
});

// Digital Payment flow functions
window.confirmDigitalPayment = function() {
    if (!window.pendingDigitalTransaction) return;
    
    const t = window.pendingDigitalTransaction;
    const txId = t.txId;
    const isDelivery = t.isDelivery;
    const isInsurance = t.isInsurance;
    const insuranceName = t.insuranceName;
    const finalTotal = t.finalTotal;
    const insPaid = t.insPaid;
    const subtotal = t.subtotal;
    const branchVal = t.branch || "main";
    const branchLabel = t.branchLabel || "فرع القاهرة (الرئيسي)";
    
    // Deduct stock (valid non-expired FEFO batches only)
    t.cart.forEach(item => {
        const targetProd = window.products.find(p => p.id === item.product.id);
        deductProductFefoValidOnly(targetProd, getItemBoxEquivalent(item));
        if (item.rxId) {
            const rx = window.prescriptions.find(r => r.id === item.rxId);
            if (rx) {
                rx.status = "Filled";
                rx.invoiceId = txId;
            }
        }
    });

    const ocrDigitalPatient = (t.cart.find(item => item.rxPatient) || {}).rxPatient || "";
    const saleRecord = {
        id: txId,
        date: new Date().toISOString().slice(0, 19).replace("T", " "),
        total: subtotal,
        customerPays: finalTotal,
        insurancePaid: insPaid,
        insuranceName: insuranceName,
        paymentMethod: "digital",
        patientName: (isDelivery ? delPatient : "") || ocrDigitalPatient,
        itemsCount: t.cart.length,
        branch: branchVal,
        branchLabel: branchLabel,
        user: window.currentUser ? window.currentUser.name : "د. أحمد كمال",
        items: t.cart.map(item => {
            const unitSuffix = item.sellUnit === "strip" ? " (شريط)" : "";
            return {
                productId: item.product.id,
                name: `${item.product.tradeName}${unitSuffix}`,
                barcode: item.product.barcode || "",
                dosage: item.dosage || "",
                sellUnit: item.sellUnit || "box",
                qty: item.qty,
                price: getItemUnitPrice(item, isInsurance)
            };
        })
    };
    window.lastCompletedSale = saleRecord;
    
    window.salesHistory.push(saleRecord);

    if (isDelivery) {
        const selectedDelId = document.getElementById("posDelDelegateSelect").value;
        const delegateId = selectedDelId ? parseInt(selectedDelId) : null;
        let deliveryStatus = "جاهز للشحن";
        if (delegateId) {
            deliveryStatus = "قيد التوصيل";
            const delegate = window.delegates.find(d => d.id === delegateId);
            if (delegate) delegate.status = "خارج للتوصيل";
        }

        if (!window.deliveryOrders) window.deliveryOrders = [];
        window.deliveryOrders.push({
            id: "DEL-" + txId.split("-")[1],
            patientName: t.delPatient,
            patientPhone: t.delPhone || "غير مسجل",
            address: t.delAddress,
            amount: finalTotal,
            delegateId: delegateId,
            status: deliveryStatus,
            paymentStatus: "مدفوع إلكترونياً",
            fromPOS: true,
            items: t.cart.map(item => ({
                productId: item.product.id,
                name: item.product.tradeName,
                qty: item.qty,
                price: isInsurance ? item.product.prices[2].val : item.product.prices[0].val
            }))
        });

        // Clear fields
        document.getElementById("posDeliveryToggle").checked = false;
        document.getElementById("posDeliveryDetailsBlock").style.display = "none";
        document.getElementById("posDelPatient").value = "";
        document.getElementById("posDelPhone").value = "";
        document.getElementById("posDelAddress").value = "";
        document.getElementById("posDelDelegateSelect").value = "";
    }

    window.saveState();
    window.showToast(`📱 تم استلام الدفعة الرقمية بنجاح وصرف فاتورة رقم: ${txId}`);
    window.logActivity("دفع إلكتروني", `استلام دفعة رقمية للفاتورة ${txId} بقيمة ${window.formatCurrency(finalTotal)}`);

    // Render receipt
    const receiptContent = document.getElementById("receiptContent");
    const payMethodLabel = "دفع إلكتروني (رابط/QR)";
    receiptContent.innerHTML = `
        <div style="text-align: center; padding-bottom: 12px; border-bottom: 2px dashed var(--panel-border); margin-bottom: 12px;">
            <div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: var(--primary-glow); color: var(--primary); font-size: 1.3rem; margin-bottom: 8px;">
                <i class="fas fa-prescription-bottle-alt"></i>
            </div>
            <h3 style="margin: 0; font-size: 1.15rem; color: var(--text-main); font-weight: 800; font-family: var(--font-ar);">صيدلية RxFlow الطبية</h3>
            <span style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 2px;">${window.branches.find(b => b.id === branchVal)?.addressAr || 'فرع القاهرة - شارع التحرير'} | هاتف: ${window.branches.find(b => b.id === branchVal)?.phone || '02-23456789'}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 0.75rem; color: var(--text-main); margin-bottom: 12px; direction: rtl; text-align: right;">
            <div><strong>رقم الفاتورة:</strong> <span style="font-family: var(--font-en); font-weight: bold; color: var(--primary);">${txId}</span></div>
            <div><strong>طريقة الدفع:</strong> <span style="font-weight: 700;">${payMethodLabel}</span></div>
            <div><strong>التاريخ:</strong> <span style="font-family: var(--font-en); color: var(--text-muted);">${saleRecord.date}</span></div>
            <div><strong>الصيدلي:</strong> <span style="color: var(--text-muted);">${window.currentUser.name}</span></div>
            ${isInsurance ? `<div style="grid-column: span 2; border-top: 1px dashed var(--panel-border); padding-top: 4px; margin-top: 4px;"><strong>الجهة الضامنة:</strong> <span style="font-weight: bold; color: var(--primary);">${insuranceName}</span></div>` : ""}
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
                ${saleRecord.items.map(item => `
                    <tr style="border-bottom: 1px solid rgba(0,0,0,0.02);">
                        <td style="padding: 6px 0; font-weight: bold; color: var(--text-main);">${item.name}</td>
                        <td style="padding: 6px 0; text-align: center; font-family: var(--font-en); font-weight: 700;">${item.qty}</td>
                        <td style="padding: 6px 0; text-align: left; font-family: var(--font-en); font-weight: 700; color: var(--text-main); white-space: nowrap;">${window.formatCurrency(item.price * item.qty)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
        <div style="border-top: 1px dashed var(--panel-border); padding-top: 8px; font-size: 0.78rem; direction: rtl; text-align: right; display: flex; flex-direction: column; gap: 4px;">
            <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--text-muted);">المجموع الفرعي:</span>
                <span style="font-family: var(--font-en); font-weight: bold;">${window.formatCurrency(subtotal)}</span>
            </div>
            ${t.discount > 0 ? `
            <div style="display: flex; justify-content: space-between; color: var(--danger);">
                <span>الخصم الممنوح:</span>
                <span style="font-family: var(--font-en); font-weight: bold;">-${window.formatCurrency(t.discount)}</span>
            </div>` : ""}
            ${isInsurance ? `
            <div style="display: flex; justify-content: space-between; color: var(--primary);">
                <span>مساهمة شركة التأمين:</span>
                <span style="font-family: var(--font-en); font-weight: bold;">-${window.formatCurrency(insPaid)}</span>
            </div>` : ""}
            <div style="display: flex; justify-content: space-between; font-size: 0.95rem; font-weight: 800; border-top: 2px solid var(--panel-border); padding-top: 6px; margin-top: 2px; color: var(--primary);">
                <span>صافي المدفوع إلكترونياً:</span>
                <span style="font-family: var(--font-en);">${window.formatCurrency(finalTotal)}</span>
            </div>
        </div>
        ${getReceiptQrAndBarcodeHtml(txId, finalTotal, saleRecord.date)}
    `;

    document.getElementById("digitalPaymentModal").classList.remove("active");
    document.getElementById("receiptModal").classList.add("active");

    window.cart = [];
    window.saveState();
    window.renderPOSCart();
    if (typeof renderPOSRecentSales === 'function') renderPOSRecentSales();
    
    document.getElementById("posPaymentMethod").value = "cash";
    window.handlePaymentMethodChange();
    window.updatePOSDrawerCash();
    window.pendingDigitalTransaction = null;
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

window.handlePaymentMethodChange = function() {
    const payMethod = document.getElementById("posPaymentMethod").value;
    const patientBlock = document.getElementById("posPatientSelectBlock");
    const patientSelect = document.getElementById("posPatientSelect");
    const changeCalculator = document.getElementById("posChangeCalculator");
    
    // Update active states of the visual payment method cards
    const cards = document.querySelectorAll(".pay-method-card");
    cards.forEach(c => {
        if (c.getAttribute("data-method") === payMethod) {
            c.classList.add("active");
        } else {
            c.classList.remove("active");
        }
    });
    
    if (payMethod === "cash") {
        if (changeCalculator) changeCalculator.style.display = "flex";
    } else {
        if (changeCalculator) changeCalculator.style.display = "none";
    }
    
    if (payMethod === "credit") {
        patientBlock.style.display = "block";
        patientSelect.innerHTML = "";
        
        if (!window.patients || window.patients.length === 0) {
            patientSelect.innerHTML = `<option value="">-- لا يوجد حسابات مرضى مسجلة --</option>`;
        } else {
            patientSelect.innerHTML = `<option value="">-- اختر حساب مريض --</option>` + 
                window.patients.map(p => `<option value="${p.id}">${p.name} (مديونية: ${p.debt.toFixed(2)} ج.م / حد: ${p.creditLimit} ج.م)</option>`).join("");
        }
    } else {
        patientBlock.style.display = "none";
    }
};

window.selectPOSPaymentMethod = function(method) {
    const select = document.getElementById("posPaymentMethod");
    if (select) {
        select.value = method;
        select.dispatchEvent(new Event("change"));
    }
};

window.renderPOSRecentSales = function() {
    const tbody = document.getElementById("posRecentSalesTableBody");
    const countBadge = document.getElementById("posRecentSalesCount");
    if (!tbody) return;

    tbody.innerHTML = "";
    
    // Filter sales based on user role
    const isAdmin = window.currentUser && (window.currentUser.role === 'admin' || window.currentUser.role === 'super_admin');
    const filteredSales = isAdmin 
        ? (window.salesHistory || []) 
        : (window.salesHistory || []).filter(s => s.user === window.currentUser?.name);

    if (countBadge) {
        countBadge.innerText = `${filteredSales.length} فاتورة`;
    }

    if (filteredSales.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">لا توجد مبيعات مسجلة للوردية الحالية.</td></tr>`;
        return;
    }

    // Sort descending
    const displaySales = [...filteredSales].reverse();

    displaySales.forEach(sale => {
        const tr = document.createElement("tr");
        tr.style.borderBottom = "1px solid var(--panel-border)";
        const isReturned = sale.returned === true;
        
        const itemsPreview = sale.items && sale.items.length > 0
            ? sale.items.map(itm => `${itm.name} (x${itm.qty})`).join("، ")
            : "طلب مبيعات";

        tr.innerHTML = `
            <td style="padding: 10px; white-space: nowrap;"><strong style="font-family: var(--font-en); font-weight: bold; color: var(--primary);">${sale.id}</strong></td>
            <td style="padding: 10px; font-family: var(--font-en); color: var(--text-muted); font-size: 0.78rem; white-space: nowrap;">${sale.date}</td>
            <td style="padding: 10px; white-space: nowrap;"><strong>${sale.user || 'د. أحمد كمال'}</strong></td>
            <td style="padding: 10px; white-space: nowrap;"><span style="font-size: 0.75rem; font-weight: 600;">${
                sale.insuranceName 
                    ? `تأمين (${sale.insuranceName})` 
                    : sale.paymentMethod === 'card' 
                    ? '💳 فيزا/شبكة' 
                    : sale.paymentMethod === 'digital' 
                    ? '📱 دفع رقمي' 
                    : sale.paymentMethod === 'credit' 
                    ? '📓 آجل' 
                    : '💵 نقدي'
            }</span></td>
            <td style="padding: 10px; font-family: var(--font-en); font-weight: bold; color: ${isReturned ? 'var(--text-muted)' : 'var(--success)'}; text-decoration: ${isReturned ? 'line-through' : 'none'}; white-space: nowrap;">
                ${window.formatCurrency(sale.customerPays)}
            </td>
            <td style="padding: 10px; text-align: center; white-space: nowrap;">
                <button class="btn-primary" style="padding: 4px 8px; font-size: 0.72rem; display: inline-flex; align-items: center; gap: 4px;" onclick="window.viewPOSReceipt('${sale.id}')">
                    <i class="fas fa-print"></i> عرض
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
};

window.viewPOSReceipt = function(saleId) {
    const sale = (window.salesHistory || []).find(s => s.id === saleId);
    if (!sale) return;
    
    const receiptContent = document.getElementById("receiptContent");
    if (!receiptContent) return;
    
    const isInsurance = !!sale.insuranceName;
    
    const payMethodLabel = sale.insuranceName 
        ? `تأمين (${sale.insuranceName})` 
        : sale.paymentMethod === 'card' 
        ? 'شبكة/فيزا' 
        : sale.paymentMethod === 'digital' 
        ? 'دفع إلكتروني' 
        : sale.paymentMethod === 'credit' 
        ? 'آجل على الحساب' 
        : 'نقدي (Cash)';

    window.lastCompletedSale = sale;
    receiptContent.innerHTML = `
        <div style="text-align: center; padding-bottom: 12px; border-bottom: 2px dashed var(--panel-border); margin-bottom: 12px;">
            <div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: var(--primary-glow); color: var(--primary); font-size: 1.3rem; margin-bottom: 8px;">
                <i class="fas fa-prescription-bottle-alt"></i>
            </div>
            <h3 style="margin: 0; font-size: 1.15rem; color: var(--text-main); font-weight: 800; font-family: var(--font-ar);">صيدلية RxFlow الطبية</h3>
            <span style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 2px;">${(window.branches.find(b => b.id === (sale.branch || 'main')) || window.branches[0]).addressAr} | هاتف: ${(window.branches.find(b => b.id === (sale.branch || 'main')) || window.branches[0]).phone}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 0.75rem; color: var(--text-main); margin-bottom: 12px; direction: rtl; text-align: right;">
            <div><strong>رقم الفاتورة:</strong> <span style="font-family: var(--font-en); font-weight: bold; color: var(--primary);">${sale.id}</span></div>
            <div><strong>طريقة الدفع:</strong> <span style="font-weight: 700;">${payMethodLabel}</span></div>
            <div><strong>التاريخ:</strong> <span style="font-family: var(--font-en); color: var(--text-muted);">${sale.date}</span></div>
            <div><strong>الصيدلي:</strong> <span style="color: var(--text-muted);">${sale.user || 'د. أحمد كمال'}</span></div>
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
        ${getReceiptQrAndBarcodeHtml(sale.id, sale.customerPays, sale.date)}
    `;
    
    document.getElementById("receiptModal").classList.add("active");
};
