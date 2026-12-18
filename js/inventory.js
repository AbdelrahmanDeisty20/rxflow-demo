// ==========================================================================
// RxFlow PHARMACY - Inventory Screen Logic (inventory.js)
// Server-rendered via Laravel Blade + AJAX mutations (no localStorage mock DB)
// ==========================================================================

let activeBatchProductId = null;
let activeInventoryCategory = "all";
let activeInspectProductId = null;

function getInventoryProduct(productId) {
    return (window.inventoryProductsMap && window.inventoryProductsMap[productId]) || null;
}

function getInventoryFallbackSvg() {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%23f0f9ff'/%3E%3Cpath d='M42.6 21.4a8 8 0 0 0-11.3 0L21.4 31.3a8 8 0 0 0 11.3 11.3l9.9-9.9a8 8 0 0 0 0-11.3z' fill='none' stroke='%230284c7' stroke-width='3' stroke-linecap='round'/%3E%3Cline x1='26.3' y1='26.4' x2='37.7' y2='37.7' stroke='%230284c7' stroke-width='3'/%3E%3C/svg%3E";
}

function escapeInvHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

window.switchInventorySubTab = function (subTabId, element) {
    document.querySelectorAll(".inv-sub-tab").forEach((p) => {
        p.style.display = "none";
    });

    const target = document.getElementById("invSubTab_" + subTabId);
    if (target) target.style.display = "block";

    const siblings = element.parentNode.querySelectorAll(".category-chip");
    siblings.forEach((s) => s.classList.remove("active"));
    element.classList.add("active");
};

window.filterInventoryCategory = function (catId, btnEl) {
    activeInventoryCategory = String(catId || "all");
    const container = document.getElementById("invCategoryFilterPills");
    if (container) {
        container.querySelectorAll(".inv-cat-pill").forEach((btn) => {
            btn.classList.remove("active");
        });
    }
    if (btnEl) {
        btnEl.classList.add("active");
    } else if (container) {
        const matchBtn = container.querySelector(`.inv-cat-pill[data-cat="${activeInventoryCategory}"]`);
        if (matchBtn) matchBtn.classList.add("active");
    }

    window.filterInventoryTable();
};

// Filter Blade-rendered inventory rows directly by category & search without wiping DOM
window.filterInventoryTable = function (query) {
    const tbody = document.getElementById("inventoryTableBody");
    if (!tbody) return;

    const invSearchInput = document.getElementById("inventorySearchInput");
    const globalSearchInput = document.getElementById("globalSearchInput");

    const rawQuery =
        typeof query === "string"
            ? query
            : invSearchInput
                ? invSearchInput.value
                : globalSearchInput?.value || "";

    if (typeof query === "string" && invSearchInput && document.activeElement !== invSearchInput) {
        invSearchInput.value = query;
    }

    const searchVal = rawQuery.trim().toLowerCase();
    const rows = tbody.querySelectorAll("tr[data-id]");
    let visibleCount = 0;
    let firstVisibleId = null;
    let activeStillVisible = false;

    rows.forEach((row) => {
        const text = (row.getAttribute("data-search") || "").toLowerCase();
        const rowCat = String(row.getAttribute("data-category-id") || "");
        const matchesSearch = !searchVal || text.includes(searchVal);
        const matchesCat = activeInventoryCategory === "all" || rowCat === activeInventoryCategory;
        const match = matchesSearch && matchesCat;

        row.style.display = match ? "" : "none";
        if (match) {
            visibleCount++;
            const rowId = Number(row.getAttribute("data-id"));
            if (firstVisibleId === null) firstVisibleId = rowId;
            if (activeInspectProductId === rowId) activeStillVisible = true;
        }
    });

    const noResultsRow = document.getElementById("inventoryNoResultsRow");
    if (noResultsRow) {
        noResultsRow.style.display = rows.length > 0 && visibleCount === 0 ? "" : "none";
    }

    if (!activeStillVisible && firstVisibleId !== null) {
        window.inspectInventoryProduct(firstVisibleId);
    }
};

window.inspectInventoryProduct = function (productId) {
    const prod = getInventoryProduct(productId);
    if (!prod) return;

    activeInspectProductId = Number(prod.id);

    // Highlight active row in left directory table
    const tbody = document.getElementById("inventoryTableBody");
    if (tbody) {
        tbody.querySelectorAll("tr[data-id]").forEach((row) => {
            if (Number(row.getAttribute("data-id")) === activeInspectProductId) {
                row.classList.add("inv-row-selected");
            } else {
                row.classList.remove("inv-row-selected");
            }
        });
    }

    const fallbackSvg = getInventoryFallbackSvg();
    const imgEl = document.getElementById("inspProdImg");
    if (imgEl) {
        imgEl.onerror = function () {
            this.onerror = null;
            this.src = fallbackSvg;
        };
        imgEl.src = prod.image || fallbackSvg;
    }

    const nameEl = document.getElementById("inspProdName");
    if (nameEl) nameEl.innerText = prod.tradeName || "-";

    const sciEl = document.getElementById("inspProdSci");
    if (sciEl) sciEl.innerText = prod.scientificName || prod.activeIngredient || "-";

    const catBadgeEl = document.getElementById("inspProdCatBadge");
    if (catBadgeEl) {
        catBadgeEl.className = `badge-custom ${prod.categoryClass || "info"}`;
        catBadgeEl.style.fontSize = "0.68rem";
        catBadgeEl.innerText = prod.categoryLabel || "";
    }

    const barcodeEl = document.getElementById("inspProdBarcode");
    if (barcodeEl) {
        barcodeEl.innerText = prod.barcode || window.inventoryTranslations?.no_barcode || "بدون باركود";
    }

    const sell = Number(prod.sellingPrice || 0);
    const cost = Number(prod.buyingPrice || 0);
    const margin = sell > 0 ? Math.round(((sell - cost) / sell) * 100) : 0;

    const sellEl = document.getElementById("inspProdSell");
    if (sellEl) sellEl.innerText = sell.toFixed(2);

    const costEl = document.getElementById("inspProdCost");
    if (costEl) costEl.innerText = cost.toFixed(2);

    const marginEl = document.getElementById("inspProdMargin");
    if (marginEl) {
        marginEl.innerText = `${margin}%`;
        marginEl.style.color = margin > 0 ? "var(--success)" : "var(--danger)";
    }

    const stock = Number(prod.stock || 0);
    const minStock = Number(prod.minStock || 0);
    const ratioEl = document.getElementById("inspStockRatio");
    if (ratioEl) ratioEl.innerText = `${stock} / ${minStock}`;

    const progressEl = document.getElementById("inspStockProgress");
    if (progressEl) {
        const targetCap = Math.max(1, minStock * 2);
        const pct = Math.min(100, Math.round((stock / targetCap) * 100));
        progressEl.style.width = `${pct}%`;
        if (stock <= minStock) {
            progressEl.style.background = "var(--danger)";
        } else if (stock <= minStock * 1.5) {
            progressEl.style.background = "var(--warning)";
        } else {
            progressEl.style.background = "var(--success)";
        }
    }

    const batches = prod.batches || [];
    const batchesCountEl = document.getElementById("inspBatchesCount");
    if (batchesCountEl) batchesCountEl.innerText = String(batches.length);

    const batchesListEl = document.getElementById("inspBatchesList");
    if (batchesListEl) {
        if (batches.length === 0) {
            batchesListEl.innerHTML = `<div style="text-align: center; padding: 0.9rem; font-size: 0.78rem; color: var(--text-muted); border: 1px dashed var(--panel-border); border-radius: 10px;">${escapeInvHtml(
                window.inventoryTranslations?.no_batches || "لا توجد تشغيلات مسجلة حالياً."
            )}</div>`;
        } else {
            const today = new Date();
            const threeMonthsFromNow = new Date();
            threeMonthsFromNow.setMonth(today.getMonth() + 3);
            const boxesLabel = window.inventoryTranslations?.boxes || "علب";

            batchesListEl.innerHTML = batches
                .map((b) => {
                    const expiryDate = new Date(b.expiryDate);
                    let badgeClass = "success";
                    let badgeText = window.inventoryTranslations?.valid || "صالح";

                    if (expiryDate <= today) {
                        badgeClass = "danger";
                        badgeText = window.inventoryTranslations?.expired || "منتهي الصلاحية";
                    } else if (expiryDate <= threeMonthsFromNow) {
                        badgeClass = "warning";
                        badgeText = window.inventoryTranslations?.near_expiry || "أوشك على الانتهاء";
                    }

                    return `
                        <div class="inv-batch-lot-card">
                            <div class="inv-batch-lot-meta">
                                <strong>${escapeInvHtml(b.batchNo)}</strong>
                                <span><i class="far fa-calendar-alt"></i> ${escapeInvHtml(b.expiryDate)}</span>
                            </div>
                            <div class="inv-batch-lot-right">
                                <span style="font-family: var(--font-en); font-weight: 800; font-size: 0.8rem; color: var(--text-main);">${Number(
                                    b.qty || 0
                                )} ${escapeInvHtml(boxesLabel)}</span>
                                <span class="badge-custom ${badgeClass}" style="font-size: 0.66rem; padding: 2px 7px;">${escapeInvHtml(
                        badgeText
                    )}</span>
                            </div>
                        </div>
                    `;
                })
                .join("");
        }
    }

    const supplyBtn = document.getElementById("inspSupplyBtn");
    if (supplyBtn) supplyBtn.onclick = () => window.showAddBatchModal(prod.id);

    const editBtn = document.getElementById("inspEditBtn");
    if (editBtn) editBtn.onclick = () => window.showEditProductModal(prod.id);

    const detailsBtn = document.getElementById("inspDetailsBtn");
    if (detailsBtn) detailsBtn.onclick = () => window.showProductDetails(prod.id);

    const deleteBtn = document.getElementById("inspDeleteBtn");
    if (deleteBtn) {
        deleteBtn.onclick = () => {
            if (typeof window.deleteProduct === "function") {
                window.deleteProduct(prod.id);
            }
        };
    }
};

// Filter Blade-rendered batches rows by expiry status
window.filterBatchesTable = function () {
    const tbody = document.getElementById("batchesTableBody");
    if (!tbody) return;

    const filterNearExpiryOnly =
        document.getElementById("filterNearExpiryOnly")?.checked || false;

    tbody.querySelectorAll("tr[data-near-expiry]").forEach((row) => {
        if (!filterNearExpiryOnly) {
            row.style.display = "";
            return;
        }
        const isNear = row.getAttribute("data-near-expiry") === "1";
        const isExpired = row.getAttribute("data-expired") === "1";
        row.style.display = isNear || isExpired ? "" : "none";
    });
};

window.showAddProductModal = function () {
    const randBarcode = "628" + Math.floor(10000000 + Math.random() * 90000000);
    const barcodeInput = document.getElementById("prodBarcode");
    if (barcodeInput) barcodeInput.value = randBarcode;

    document.getElementById("productModal")?.classList.add("active");
};

window.showAddBatchModal = function (productId) {
    activeBatchProductId = productId;
    const prod = getInventoryProduct(productId);
    if (!prod) return;

    document.getElementById("batchModalTitle").innerHTML =
        `<i class="fas fa-history"></i> ` +
        (window.inventoryTranslations?.supply_new_batch_for || "توريد شحنة جديدة للدواء:") +
        ` ${prod.tradeName}`;

    const productIdInput = document.getElementById("batchModalProductId");
    if (productIdInput) {
        productIdInput.value = productId;
    }

    const dropdown = document.getElementById("batchSelectDropdown");
    if (dropdown) {
        dropdown.innerHTML =
            '<option value="new">-- ' +
            (window.inventoryTranslations?.new_batch_manual_entry || "تشغيلة جديدة (أدخل البيانات أدناه)") +
            " --</option>";
        (prod.batches || []).forEach((b) => {
            dropdown.innerHTML += `<option value="${b.batchNo}">${b.batchNo} (تنتهي في ${b.expiryDate})</option>`;
        });
    }

    document.getElementById("batchNoInput").value = "";
    document.getElementById("batchNoInput").readOnly = false;
    document.getElementById("batchExpiryInput").value = "";
    document.getElementById("batchExpiryInput").readOnly = false;
    document.getElementById("batchQty").value = "";

    const remainingQtyInput = document.getElementById("batchRemainingQty");
    if (remainingQtyInput) {
        remainingQtyInput.value = "";
    }

    document.getElementById("batchModal")?.classList.add("active");
};

window.handleBatchSelectChange = function (value) {
    const prod = getInventoryProduct(activeBatchProductId);
    if (!prod) return;

    if (value === "new") {
        document.getElementById("batchNoInput").value = "";
        document.getElementById("batchNoInput").readOnly = false;
        document.getElementById("batchNoInput").required = true;
        document.getElementById("batchExpiryInput").value = "";
        document.getElementById("batchExpiryInput").readOnly = false;
        document.getElementById("batchExpiryInput").required = true;
    } else {
        const batch = (prod.batches || []).find((b) => b.batchNo === value);
        if (batch) {
            document.getElementById("batchNoInput").value = batch.batchNo;
            document.getElementById("batchNoInput").readOnly = true;
            document.getElementById("batchNoInput").required = false;
            document.getElementById("batchExpiryInput").value = batch.expiryDate;
            document.getElementById("batchExpiryInput").readOnly = true;
            document.getElementById("batchExpiryInput").required = false;
        }
    }
};

window.showEditProductModal = function (productId) {
    const prod = getInventoryProduct(productId);
    if (!prod) return;

    document.getElementById("editProdId").value = prod.id;
    document.getElementById("editProdTradeName").value = prod.tradeName;
    document.getElementById("editProdSciName").value = prod.scientificName;
    document.getElementById("editProdBarcode").value = prod.barcode || "";
    document.getElementById("editProdCategory").value = prod.category_id;
    document.getElementById("editProdMinStock").value = prod.minStock;
    document.getElementById("editProdSellPrice").value = prod.sellingPrice;
    document.getElementById("editProdCostPrice").value = prod.buyingPrice;

    const editFileField = document.getElementById("editProdImgFile");
    if (editFileField) editFileField.value = "";

    if (prod.rawImage && prod.rawImage.startsWith("data:")) {
        document.getElementById("editProdImgUrl").value = "";
        if (typeof window.toggleEditImageSource === "function") {
            window.toggleEditImageSource("upload");
        }
    } else {
        document.getElementById("editProdImgUrl").value = prod.rawImage || "";
        if (typeof window.toggleEditImageSource === "function") {
            window.toggleEditImageSource("url");
        }
    }

    document.getElementById("editProductModal")?.classList.add("active");
};

window.showProductDetails = function (productId) {
    const prod = getInventoryProduct(productId);
    if (!prod) return;

    document.getElementById("detProdImg").src = prod.image;
    document.getElementById("detProdTradeName").innerText = prod.tradeName;
    document.getElementById("detProdSciName").innerText = prod.scientificName;

    const catBadge = document.getElementById("detProdCategoryBadge");
    if (catBadge) {
        catBadge.className = `badge-custom ${prod.categoryClass}`;
        catBadge.innerText = prod.categoryLabel;
    }

    document.getElementById("detProdBarcode").innerText =
        prod.barcode || window.inventoryTranslations?.no_barcode || "لا يوجد باركود";
    document.getElementById("detProdActiveIng").innerText =
        prod.activeIngredient || prod.scientificName.split(" + ")[0];
    document.getElementById("detProdSellPrice").innerText =
        Number(prod.sellingPrice).toFixed(2) + " ج.م";
    document.getElementById("detProdCostPrice").innerText =
        Number(prod.buyingPrice).toFixed(2) + " ج.م";

    const isLow = prod.stock <= prod.minStock;
    const qtyText = isLow
        ? `⚠️ ${prod.stock} ${window.inventoryTranslations?.boxes || "علب"} (${window.inventoryTranslations?.low_stock_alert || "منخفض"})`
        : `${prod.stock} ${window.inventoryTranslations?.boxes || "علب"}`;
    const qtyEl = document.getElementById("detProdQty");
    qtyEl.innerText = qtyText;
    qtyEl.style.color = isLow ? "var(--danger)" : "var(--success)";

    document.getElementById("detProdMinStock").innerText =
        prod.minStock + " " + (window.inventoryTranslations?.boxes || "علب");

    const batchesTbody = document.getElementById("detProdBatchesTableBody");
    if (batchesTbody) {
        batchesTbody.innerHTML = "";
        if (!prod.batches || prod.batches.length === 0) {
            batchesTbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); font-style: italic;">${window.inventoryTranslations?.no_batches || "لا توجد تشغيلات مسجلة حالياً!"}</td></tr>`;
        } else {
            const today = new Date();
            const threeMonthsFromNow = new Date();
            threeMonthsFromNow.setMonth(today.getMonth() + 3);

            prod.batches.forEach((b) => {
                const tr = document.createElement("tr");
                const expiryDate = new Date(b.expiryDate);

                let expiryStatus = `<span class="badge-custom success">${window.inventoryTranslations?.valid || "صالح"}</span>`;
                if (expiryDate <= today) {
                    expiryStatus = `<span class="badge-custom danger">${window.inventoryTranslations?.expired || "منتهي الصلاحية"}</span>`;
                } else if (expiryDate <= threeMonthsFromNow) {
                    expiryStatus = `<span class="badge-custom warning">${window.inventoryTranslations?.near_expiry || "أوشك على الانتهاء"}</span>`;
                }

                tr.innerHTML = `
                    <td><strong style="font-family: monospace;">${b.batchNo}</strong></td>
                    <td style="font-family: var(--font-en);">${b.expiryDate}</td>
                    <td style="font-family: var(--font-en); font-weight: bold;">${b.qty} ${window.inventoryTranslations?.boxes || "علب"}</td>
                    <td>${expiryStatus}</td>
                `;
                batchesTbody.appendChild(tr);
            });
        }
    }

    document.getElementById("productDetailsModal")?.classList.add("active");
};

window.sendQuickPurchaseOrder = function (tradeName) {
    window.showToast(
        "📝 " +
            (window.inventoryTranslations?.quick_purchase_order_sent ||
                "تم إرسال طلب شراء سريع للدواء إلى قائمة المشتريات والموردين بنجاح!") +
            ` (${tradeName})`
    );
};

document.addEventListener("DOMContentLoaded", function () {
    const firstRow = document.querySelector("#inventoryTableBody tr[data-id]");
    if (firstRow) {
        window.inspectInventoryProduct(Number(firstRow.getAttribute("data-id")));
    } else if (window.inventoryProductsMap) {
        const keys = Object.keys(window.inventoryProductsMap);
        if (keys.length > 0) {
            window.inspectInventoryProduct(Number(keys[0]));
        }
    }
});
