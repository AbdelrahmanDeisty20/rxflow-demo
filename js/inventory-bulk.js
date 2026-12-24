// ==========================================================================
// RxFlow PHARMACY - Static Bulk Inventory Adder (Grid + Excel/CSV Import)
// Persists added demo products in localStorage & injects into Inventory & POS
// ==========================================================================
(function () {
    "use strict";

    const BULK_STORAGE_KEY = "rxStaticBulkInventoryProducts";
    let gridRows = [];
    let importPreviewRows = [];
    let rowSeq = 1;

    function isAr() {
        return (document.documentElement.lang || "ar") === "ar";
    }

    function escapeHtml(val) {
        return String(val ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function getCategoriesList() {
        if (Array.isArray(window.INV_BULK_CATEGORIES) && window.INV_BULK_CATEGORIES.length > 0) {
            return window.INV_BULK_CATEGORIES;
        }
        const ar = isAr();
        return [
            { id: 1, name: ar ? "أدوية" : "Medicines", raw: "Medicines" },
            { id: 2, name: ar ? "مستحضرات تجميل" : "Cosmetics", raw: "Cosmetics" },
            { id: 3, name: ar ? "مستلزمات طبية" : "Medical Supplies", raw: "Medical Supplies" }
        ];
    }

    function createEmptyRow(overrides) {
        const cats = getCategoriesList();
        return Object.assign(
            {
                uid: "row_" + rowSeq++,
                tradeName: "",
                activeIngredient: "",
                barcode: "",
                categoryId: Number(cats[0]?.id || 1),
                stock: 10,
                buyingPrice: "",
                sellingPrice: "",
                limitStock: 5
            },
            overrides || {}
        );
    }

    function computeMarginPct(cost, price) {
        const c = parseFloat(cost) || 0;
        const p = parseFloat(price) || 0;
        if (p <= 0) return null;
        return Math.round(((p - c) / p) * 100);
    }

    function updateGridSummaries() {
        const ar = isAr();
        const validRows = gridRows.filter(r => r.tradeName.trim() !== "" && parseFloat(r.sellingPrice) > 0);
        const totalCost = validRows.reduce((sum, r) => sum + ((parseFloat(r.buyingPrice) || 0) * Math.max(1, parseInt(r.stock, 10) || 0)), 0);
        const badgeCount = document.getElementById("bulkGridCountBadge");
        const readyEl = document.getElementById("bulkGridReadySummary");
        const valEl = document.getElementById("bulkGridValueSummary");
        const saveBtn = document.getElementById("bulkSaveGridBtn");
        const saveTxt = document.getElementById("bulkSaveGridBtnText");

        if (badgeCount) badgeCount.textContent = String(gridRows.length);
        if (readyEl) readyEl.textContent = `${validRows.length} ${ar ? "أصناف جاهزة" : "ready SKUs"}`;
        if (valEl) valEl.textContent = `${totalCost.toFixed(2)} ${ar ? "ج.م" : "EGP"}`;
        if (saveBtn) saveBtn.disabled = validRows.length === 0;
        if (saveTxt) {
            saveTxt.textContent = validRows.length > 0
                ? (ar ? `حفظ (${validRows.length} أصناف) في المخزون` : `Save (${validRows.length} SKUs) to Inventory`)
                : (ar ? "حفظ الكل في المخزون دفعة واحدة" : "Save All to Inventory");
        }
    }

    function renderBulkGridTable() {
        const tbody = document.getElementById("bulkGridTbody");
        if (!tbody) return;
        const ar = isAr();
        const cats = getCategoriesList();

        tbody.innerHTML = gridRows.map((row, idx) => {
            const margin = computeMarginPct(row.buyingPrice, row.sellingPrice);
            const marginText = margin === null ? "-" : `${margin}%`;
            const marginClass = margin === null ? "muted" : (margin >= 10 ? "positive" : "negative");
            const catOptions = cats.map(c =>
                `<option value="${c.id}" ${Number(row.categoryId) === Number(c.id) ? "selected" : ""}>${escapeHtml(c.name)}</option>`
            ).join("");

            return `
                <tr data-row-uid="${row.uid}">
                    <td style="text-align: center; font-weight: 700; color: var(--text-muted); font-family: var(--font-en);">${idx + 1}</td>
                    <td>
                        <input type="text" class="inv-bulk-cell-input" value="${escapeHtml(row.tradeName)}"
                            placeholder="${ar ? "مثال: بانادول كولد" : "e.g. Panadol"}"
                            oninput="window.updateBulkGridCell('${row.uid}', 'tradeName', this.value)">
                    </td>
                    <td>
                        <input type="text" class="inv-bulk-cell-input" value="${escapeHtml(row.activeIngredient)}"
                            placeholder="Paracetamol"
                            oninput="window.updateBulkGridCell('${row.uid}', 'activeIngredient', this.value)">
                    </td>
                    <td>
                        <input type="text" class="inv-bulk-cell-input inv-bulk-barcode-input" value="${escapeHtml(row.barcode)}"
                            placeholder="6221..." style="font-family: var(--font-en);"
                            oninput="window.updateBulkGridCell('${row.uid}', 'barcode', this.value)"
                            onkeydown="window.handleBulkBarcodeEnter(event, ${idx})">
                    </td>
                    <td>
                        <select class="inv-bulk-cell-input" onchange="window.updateBulkGridCell('${row.uid}', 'categoryId', Number(this.value))">
                            ${catOptions}
                        </select>
                    </td>
                    <td>
                        <input type="number" min="0" class="inv-bulk-cell-input" value="${escapeHtml(row.stock)}"
                            style="text-align: center; font-family: var(--font-en);"
                            oninput="window.updateBulkGridCell('${row.uid}', 'stock', this.value)">
                    </td>
                    <td>
                        <input type="number" min="0" step="0.01" class="inv-bulk-cell-input" value="${escapeHtml(row.buyingPrice)}"
                            placeholder="0" style="text-align: center; font-family: var(--font-en);"
                            oninput="window.updateBulkGridCell('${row.uid}', 'buyingPrice', this.value, this)">
                    </td>
                    <td>
                        <input type="number" min="0" step="0.01" class="inv-bulk-cell-input" value="${escapeHtml(row.sellingPrice)}"
                            placeholder="0" style="text-align: center; font-family: var(--font-en);"
                            oninput="window.updateBulkGridCell('${row.uid}', 'sellingPrice', this.value, this)">
                    </td>
                    <td style="text-align: center;">
                        <span class="inv-bulk-margin-pill ${marginClass}" id="bulkMargin_${row.uid}">${marginText}</span>
                    </td>
                    <td>
                        <input type="number" min="0" class="inv-bulk-cell-input" value="${escapeHtml(row.limitStock)}"
                            style="text-align: center; font-family: var(--font-en);"
                            oninput="window.updateBulkGridCell('${row.uid}', 'limitStock', this.value)">
                    </td>
                    <td style="text-align: center; white-space: nowrap;">
                        <button type="button" class="qty-btn" title="${ar ? "استنساخ الصف" : "Clone Row"}" onclick="window.duplicateBulkRow('${row.uid}')" style="color: var(--primary);">
                            <i class="fas fa-copy"></i>
                        </button>
                        <button type="button" class="qty-btn" title="${ar ? "حذف الصف" : "Remove Row"}" onclick="window.removeBulkRow('${row.uid}')" style="color: var(--danger);">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join("");

        updateGridSummaries();
    }

    window.openBulkInventoryModal = function () {
        if (gridRows.length === 0) {
            gridRows = [createEmptyRow(), createEmptyRow(), createEmptyRow()];
        }
        renderBulkGridTable();
        window.switchBulkAddTab("grid");
        const modal = document.getElementById("bulkAddProductsModal");
        if (modal) {
            modal.removeAttribute("aria-hidden");
            modal.classList.add("active");
        }
    };

    document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") {
            const modal = document.getElementById("bulkAddProductsModal");
            if (modal && modal.classList.contains("active")) {
                if (typeof window.closeModal === "function") window.closeModal("bulkAddProductsModal");
            }
        }
    });

    window.switchBulkAddTab = function (tab) {
        const isGrid = tab === "grid";
        const gPane = document.getElementById("bulkAddTab_grid");
        const iPane = document.getElementById("bulkAddTab_import");
        const gBtn = document.getElementById("bulkTabBtn_grid");
        const iBtn = document.getElementById("bulkTabBtn_import");
        if (gPane) gPane.style.display = isGrid ? "block" : "none";
        if (iPane) iPane.style.display = isGrid ? "none" : "block";
        if (gBtn) gBtn.classList.toggle("active", isGrid);
        if (iBtn) iBtn.classList.toggle("active", !isGrid);
    };

    window.addBulkProductRow = function () {
        gridRows.push(createEmptyRow());
        renderBulkGridTable();
    };

    window.addBulkProductRows = function (count) {
        const n = Math.max(1, Number(count) || 1);
        for (let i = 0; i < n; i++) gridRows.push(createEmptyRow());
        renderBulkGridTable();
    };

    window.duplicateBulkRow = function (uid) {
        const idx = gridRows.findIndex(r => r.uid === uid);
        if (idx === -1) return;
        const src = gridRows[idx];
        const copy = createEmptyRow({
            tradeName: src.tradeName ? `${src.tradeName} (Plus)` : "",
            activeIngredient: src.activeIngredient,
            barcode: "",
            categoryId: src.categoryId,
            stock: src.stock,
            buyingPrice: src.buyingPrice,
            sellingPrice: src.sellingPrice,
            limitStock: src.limitStock
        });
        gridRows.splice(idx + 1, 0, copy);
        renderBulkGridTable();
    };

    window.removeBulkRow = function (uid) {
        if (gridRows.length <= 1) {
            gridRows = [createEmptyRow()];
        } else {
            gridRows = gridRows.filter(r => r.uid !== uid);
        }
        renderBulkGridTable();
    };

    window.resetBulkGridRows = function () {
        gridRows = [createEmptyRow(), createEmptyRow(), createEmptyRow()];
        renderBulkGridTable();
    };

    window.updateBulkGridCell = function (uid, field, val) {
        const row = gridRows.find(r => r.uid === uid);
        if (!row) return;
        row[field] = val;

        if (field === "buyingPrice" || field === "sellingPrice") {
            const margin = computeMarginPct(row.buyingPrice, row.sellingPrice);
            const pill = document.getElementById("bulkMargin_" + uid);
            if (pill) {
                pill.textContent = margin === null ? "-" : `${margin}%`;
                pill.className = "inv-bulk-margin-pill " + (margin === null ? "muted" : (margin >= 10 ? "positive" : "negative"));
            }
        }
        updateGridSummaries();
    };

    window.handleBulkBarcodeEnter = function (ev, idx) {
        if (ev.key !== "Enter") return;
        ev.preventDefault();
        if (idx === gridRows.length - 1) {
            gridRows.push(createEmptyRow());
            renderBulkGridTable();
        }
        const nextRow = document.querySelectorAll("#bulkGridTbody tr")[idx + 1];
        const nextBarcode = nextRow ? nextRow.querySelector(".inv-bulk-barcode-input") : null;
        if (nextBarcode) nextBarcode.focus();
    };

    window.fillBulkGridDemoSample = function () {
        const ar = isAr();
        const cats = getCategoriesList();
        const cat1 = Number(cats[0]?.id || 1);
        const cat2 = Number(cats[1]?.id || cat1);
        const cat3 = Number(cats[2]?.id || cat1);
        gridRows = [
            createEmptyRow({
                tradeName: ar ? "بانادول كولد آند فلو أقراص" : "Panadol Cold & Flu",
                activeIngredient: "Paracetamol + Chlorpheniramine",
                barcode: "6221039400112",
                categoryId: cat1,
                stock: 24,
                buyingPrice: 32,
                sellingPrice: 45,
                limitStock: 6
            }),
            createEmptyRow({
                tradeName: ar ? "زيثروماكس 500 مجم 3 كبسولات" : "Zithromax 500mg Caps",
                activeIngredient: "Azithromycin",
                barcode: "6221039400297",
                categoryId: cat1,
                stock: 15,
                buyingPrice: 82,
                sellingPrice: 112,
                limitStock: 5
            }),
            createEmptyRow({
                tradeName: ar ? "لاروش بوزيه غسول إيفاكلار" : "La Roche Effaclar Gel",
                activeIngredient: "Salicylic Acid + Zinc",
                barcode: "3337872411083",
                categoryId: cat2,
                stock: 8,
                buyingPrice: 410,
                sellingPrice: 540,
                limitStock: 3
            }),
            createEmptyRow({
                tradeName: ar ? "ترمومتر ديجيتال طبي سريع" : "Digital Medical Thermometer",
                activeIngredient: "Infrared Sensor",
                barcode: "6223001458821",
                categoryId: cat3,
                stock: 12,
                buyingPrice: 95,
                sellingPrice: 145,
                limitStock: 4
            })
        ];
        renderBulkGridTable();
    };

    // ─── Tab 2: CSV / Excel Import & Smart Validation ─────────────────────────
    function splitCsvLine(line, delimiter) {
        const out = [];
        let cur = "";
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    cur += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (ch === delimiter && !inQuotes) {
                out.push(cur.trim());
                cur = "";
            } else {
                cur += ch;
            }
        }
        out.push(cur.trim());
        return out;
    }

    function matchCategoryFromInput(rawCat) {
        const cats = getCategoriesList();
        const norm = String(rawCat || "").trim().toLowerCase();
        if (!norm) return Number(cats[0]?.id || 1);
        const found = cats.find(c =>
            String(c.id) === norm ||
            String(c.name || "").toLowerCase().includes(norm) ||
            String(c.raw || "").toLowerCase().includes(norm) ||
            (norm.includes("تجميل") && String(c.raw).toLowerCase().includes("cosmet")) ||
            (norm.includes("مستلزم") && String(c.raw).toLowerCase().includes("suppl"))
        );
        return Number(found ? found.id : cats[0]?.id || 1);
    }

    function parseAndPreviewRawText(rawText) {
        const ar = isAr();
        const lines = String(rawText || "")
            .replace(/^\uFEFF/, "")
            .split(/\r?\n/)
            .map(l => l.trim())
            .filter(Boolean);

        if (lines.length === 0) {
            if (window.showToast) window.showToast(ar ? "⚠️ الملف أو النص فارغ" : "⚠️ Empty input");
            return;
        }

        const delimiter = lines[0].includes("\t") ? "\t" : (lines[0].includes(";") ? ";" : ",");
        const parsed = [];

        lines.forEach((line, idx) => {
            const cols = splitCsvLine(line, delimiter);
            const firstLower = (cols[0] || "").toLowerCase();
            if (idx === 0 && /(trade|name|اسم|الدواء|المنتج)/i.test(firstLower)) {
                return; // skip header row cleanly
            }

            const tradeName = (cols[0] || "").trim();
            const activeIngredient = (cols[1] || "").trim();
            const barcode = (cols[2] || "").trim();
            const catRaw = cols[3] || "";
            const stock = Math.max(0, parseInt(cols[4], 10) || 10);
            const buyingPrice = Math.max(0, parseFloat(cols[5]) || 0);
            const sellingPrice = Math.max(0, parseFloat(cols[6]) || 0);
            const limitStock = Math.max(0, parseInt(cols[7], 10) || 5);

            const issues = [];
            if (!tradeName) issues.push(ar ? "الاسم التجاري مطلوب" : "Missing Trade Name");
            if (sellingPrice <= 0) issues.push(ar ? "سعر البيع مطلوب" : "Price <= 0");
            if (buyingPrice > 0 && sellingPrice > 0 && sellingPrice < buyingPrice) {
                issues.push(ar ? "سعر البيع أقل من الشراء" : "Price < Cost");
            }

            parsed.push({
                uid: "imp_" + rowSeq++,
                selected: issues.length === 0,
                tradeName,
                activeIngredient,
                barcode,
                categoryId: matchCategoryFromInput(catRaw),
                stock,
                buyingPrice,
                sellingPrice,
                limitStock,
                issues
            });
        });

        importPreviewRows = parsed;
        renderImportPreviewTable();
    }

    function renderImportPreviewTable() {
        const ar = isAr();
        const section = document.getElementById("bulkImportPreviewSection");
        const tbody = document.getElementById("bulkImportPreviewTbody");
        const badgeCount = document.getElementById("bulkImportCountBadge");
        const validEl = document.getElementById("bulkImportValidCount");
        const errEl = document.getElementById("bulkImportErrorCount");
        const commitBtn = document.getElementById("bulkImportCommitBtn");
        const commitTxt = document.getElementById("bulkImportCommitBtnText");

        if (section) section.style.display = importPreviewRows.length > 0 ? "block" : "none";
        if (badgeCount) badgeCount.textContent = String(importPreviewRows.length);

        const validCount = importPreviewRows.filter(r => r.issues.length === 0 && r.selected).length;
        const issueCount = importPreviewRows.filter(r => r.issues.length > 0).length;

        if (validEl) validEl.textContent = `${validCount} ${ar ? "صالح للاستيراد" : "valid"}`;
        if (errEl) {
            errEl.textContent = `${issueCount} ${ar ? "مراجعة" : "issues"}`;
            errEl.style.display = issueCount > 0 ? "inline-flex" : "none";
        }
        if (commitBtn) commitBtn.disabled = validCount === 0;
        if (commitTxt) {
            commitTxt.textContent = validCount > 0
                ? (ar ? `اعتماد واستيراد (${validCount} أصناف) للمخزون` : `Import (${validCount} SKUs) to Inventory`)
                : (ar ? "اعتماد واستيراد الكل للمخزون" : "Import Selected to Inventory");
        }

        if (!tbody) return;
        tbody.innerHTML = importPreviewRows.map((row, idx) => {
            const hasErr = row.issues.length > 0;
            return `
                <tr class="${hasErr ? "inv-import-row-warn" : ""}">
                    <td style="text-align: center;">
                        <input type="checkbox" ${row.selected ? "checked" : ""} ${hasErr ? "disabled" : ""}
                            onchange="window.toggleSingleImportPreviewRow(${idx}, this.checked)">
                    </td>
                    <td><strong>${escapeHtml(row.tradeName || (ar ? "(بدون اسم)" : "(Missing)"))}</strong></td>
                    <td style="color: var(--text-muted); font-size: 0.75rem;">${escapeHtml(row.activeIngredient || "-")}</td>
                    <td style="font-family: var(--font-en); font-size: 0.76rem;">${escapeHtml(row.barcode || "-")}</td>
                    <td style="font-family: var(--font-en); font-weight: 700;">${row.stock}</td>
                    <td style="font-family: var(--font-en); white-space: nowrap;">${row.buyingPrice.toFixed(2)} / <strong style="color: var(--primary);">${row.sellingPrice.toFixed(2)}</strong></td>
                    <td>
                        ${hasErr
                            ? `<span class="badge-custom danger" style="font-size: 0.68rem;">${escapeHtml(row.issues.join(" · "))}</span>`
                            : `<span class="badge-custom success" style="font-size: 0.68rem;">✓ ${ar ? "صالح" : "Valid"}</span>`}
                    </td>
                </tr>
            `;
        }).join("");
    }

    window.toggleSingleImportPreviewRow = function (idx, checked) {
        if (!importPreviewRows[idx]) return;
        importPreviewRows[idx].selected = !!checked;
        renderImportPreviewTable();
    };

    window.toggleAllImportPreviewRows = function (checked) {
        importPreviewRows.forEach(r => {
            if (r.issues.length === 0) r.selected = !!checked;
        });
        renderImportPreviewTable();
    };

    window.toggleBulkPasteBox = function () {
        const box = document.getElementById("bulkExcelPasteBox");
        if (!box) return;
        box.style.display = box.style.display === "none" ? "block" : "none";
    };

    window.parseBulkExcelPaste = function () {
        const txt = document.getElementById("bulkExcelPasteInput")?.value || "";
        parseAndPreviewRawText(txt);
    };

    window.handleBulkCsvFile = function (input) {
        const file = input?.files && input.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
            parseAndPreviewRawText(ev.target?.result || "");
            input.value = "";
        };
        reader.readAsText(file, "UTF-8");
    };

    window.downloadBulkCsvTemplate = function () {
        const ar = isAr();
        const header = ar
            ? "الاسم التجاري,المادة الفعالة,الباركود,التصنيف,الكمية,سعر الشراء,سعر البيع,حد الطلب"
            : "Trade Name,Active Ingredient,Barcode,Category,Stock,Buying Price,Selling Price,Reorder Limit";
        const sample1 = ar
            ? "أوميجا 3 بلس كبسولات,Fish Oil + Wheat Germ Oil,6221039500120,أدوية,20,75,110,5"
            : "Omega 3 Plus Capsules,Fish Oil + Wheat Germ Oil,6221039500120,Medicines,20,75,110,5";
        const sample2 = ar
            ? "كريم بيبانثين مرطب 30جم,Dexpanthenol,4054839481201,مستحضرات تجميل,12,115,155,4"
            : "Bepanthen Moisturizing Cream 30g,Dexpanthenol,4054839481201,Cosmetics,12,115,155,4";

        const bom = "\uFEFF";
        const blob = new Blob([bom + [header, sample1, sample2].join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "rxflow_bulk_inventory_template.csv";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    };

    window.loadBulkCsvDemoSample = function () {
        const ar = isAr();
        const lines = ar ? [
            "نيوروتون أقراص,Vitamin B1+B6+B12,6221045123011,أدوية,30,42,58,8",
            "كونكور 5 مجم,Bisoprolol Fumarate,6221045123028,أدوية,25,68,94,6",
            "غسول سيرافي مرطب,Ceramides + Hyaluronic,3337875597180,مستحضرات تجميل,10,360,480,3",
            "جهاز قياس سكر كير سينس,Blood Glucose Meter,8809123456789,مستلزمات طبية,6,480,650,2",
            "دواء غير مكتمل (اختبار الفحص),Test Ingredient,62200001,أدوية,5,100,80,3"
        ] : [
            "Neuroton Tablets,Vitamin B1+B6+B12,6221045123011,Medicines,30,42,58,8",
            "Concor 5mg,Bisoprolol Fumarate,6221045123028,Medicines,25,68,94,6",
            "CeraVe Hydrating Cleanser,Ceramides + Hyaluronic,3337875597180,Cosmetics,10,360,480,3",
            "CareSens Glucometer Kit,Blood Glucose Meter,8809123456789,Medical Supplies,6,480,650,2",
            "Test Invalid Price Row,Test Ingredient,62200001,Medicines,5,100,80,3"
        ];
        parseAndPreviewRawText(lines.join("\n"));
    };

    window.sendImportPreviewToGrid = function () {
        const rowsToMove = importPreviewRows.map(r => createEmptyRow({
            tradeName: r.tradeName,
            activeIngredient: r.activeIngredient,
            barcode: r.barcode,
            categoryId: r.categoryId,
            stock: r.stock,
            buyingPrice: r.buyingPrice,
            sellingPrice: r.sellingPrice,
            limitStock: r.limitStock
        }));
        if (rowsToMove.length > 0) {
            gridRows = rowsToMove;
            renderBulkGridTable();
            window.switchBulkAddTab("grid");
        }
    };

    // ─── Shared Static Insertion into Inventory DOM, Inspector Map & Storage ──
    function getCategoryMeta(catId) {
        const cats = getCategoriesList();
        const found = cats.find(c => Number(c.id) === Number(catId)) || cats[0];
        const idNum = Number(found?.id || 1);
        return {
            id: idNum,
            label: found?.name || (isAr() ? "أدوية" : "Medicines"),
            cls: idNum === 1 ? "info" : (idNum === 2 ? "success" : "warning")
        };
    }

    function insertProductIntoInventoryDOM(prod, highlightNew) {
        window.inventoryProductsMap = window.inventoryProductsMap || {};
        window.inventoryProductsMap[prod.id] = prod;

        const tbody = document.getElementById("inventoryTableBody");
        if (!tbody) return;
        if (tbody.querySelector(`tr[data-id="${prod.id}"]`)) return;

        const ar = isAr();
        const isLow = Number(prod.stock) <= Number(prod.minStock);
        const fallbackSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%23ecfdf5'/%3E%3Cpath d='M42.6 21.4a8 8 0 0 0-11.3 0L21.4 31.3a8 8 0 0 0 11.3 11.3l9.9-9.9a8 8 0 0 0 0-11.3z' fill='none' stroke='%2300897b' stroke-width='3' stroke-linecap='round'/%3E%3Cline x1='26.3' y1='26.4' x2='37.7' y2='37.7' stroke='%2300897b' stroke-width='3'/%3E%3C/svg%3E";
        const boxesTxt = window.inventoryTranslations?.boxes || (ar ? "علبة" : "Boxes");
        const supplyTxt = window.inventoryTranslations?.supply || (ar ? "توريد" : "Supply");
        const egpTxt = ar ? "ج.م" : "EGP";

        const tr = document.createElement("tr");
        tr.setAttribute("data-id", String(prod.id));
        tr.setAttribute("data-bulk-added", "1");
        tr.setAttribute("data-category-id", String(prod.category_id));
        tr.setAttribute("data-search", `${prod.tradeName} ${prod.scientificName} ${prod.barcode}`.toLowerCase());
        if (highlightNew) tr.className = "inv-row-bulk-added";
        tr.onclick = function () {
            if (typeof window.inspectInventoryProduct === "function") {
                window.inspectInventoryProduct(prod.id);
            }
        };

        tr.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <img src="${fallbackSvg}" style="width: 36px; height: 36px; border-radius: 8px; object-fit: cover; border: 1px solid var(--panel-border); flex-shrink: 0;">
                    <div style="min-width: 0;">
                        <strong style="display: block; font-size: 0.86rem;">
                            ${escapeHtml(prod.tradeName)}
                            <span class="badge-custom success" style="font-size: 0.6rem; padding: 1px 6px; margin-inline-start: 4px;">${ar ? "جديد" : "NEW"}</span>
                        </strong>
                        <span style="font-size: 0.72rem; color: var(--text-muted);">${escapeHtml(prod.scientificName)}</span>
                    </div>
                </div>
            </td>
            <td><span class="badge-custom ${prod.categoryClass}">${escapeHtml(prod.categoryLabel)}</span></td>
            <td style="white-space: nowrap;"><strong style="color: var(--text-main); font-family: var(--font-en);">${Number(prod.sellingPrice).toFixed(2)} ${egpTxt}</strong></td>
            <td style="white-space: nowrap;">
                <span class="badge-custom ${isLow ? "warning" : "success"}" style="font-family: var(--font-en);">
                    ${Number(prod.stock)} ${escapeHtml(boxesTxt)}
                </span>
            </td>
            <td>
                <button type="button" class="inv-quick-supply-btn" onclick="event.stopPropagation(); if(window.showAddBatchModal) showAddBatchModal(${prod.id});">
                    <i class="fas fa-plus" style="color: var(--primary);"></i> ${escapeHtml(supplyTxt)}
                </button>
            </td>
        `;

        tbody.insertBefore(tr, tbody.firstChild);
    }

    function commitNormalizedProducts(items) {
        if (!items || items.length === 0) return;
        const ar = isAr();

        let saved = [];
        try { saved = JSON.parse(localStorage.getItem(BULK_STORAGE_KEY) || "[]"); } catch (e) { saved = []; }

        const createdIds = [];
        const baseTs = Date.now();
        items.forEach((raw, idx) => {
            const id = baseTs + idx + Math.floor(Math.random() * 100);
            const catMeta = getCategoryMeta(raw.categoryId);
            const sci = raw.activeIngredient || raw.tradeName;
            const prodObj = {
                id,
                tradeName: raw.tradeName.trim(),
                scientificName: sci,
                activeIngredient: sci,
                barcode: raw.barcode || `622${String(id).slice(-9)}`,
                category_id: catMeta.id,
                categoryLabel: catMeta.label,
                categoryClass: catMeta.cls,
                stock: Math.max(0, parseInt(raw.stock, 10) || 0),
                sellingPrice: Number(parseFloat(raw.sellingPrice) || 0),
                buyingPrice: Number(parseFloat(raw.buyingPrice) || 0),
                minStock: Math.max(0, parseInt(raw.limitStock, 10) || 5),
                batches: [
                    {
                        id: id * 10 + 1,
                        batchNo: "B-" + String(id).slice(-5),
                        expiryDate: "2028-06-30",
                        qty: Math.max(0, parseInt(raw.stock, 10) || 0)
                    }
                ]
            };

            saved.push(prodObj);
            insertProductIntoInventoryDOM(prodObj, true);
            createdIds.push(prodObj.id);
        });

        try {
            localStorage.setItem(BULK_STORAGE_KEY, JSON.stringify(saved));
            // Also keep shared POS demo storage in sync if active
            const existingPosProducts = JSON.parse(localStorage.getItem("products") || "null");
            if (Array.isArray(existingPosProducts)) {
                items.forEach((raw, idx) => {
                    const pid = createdIds[idx];
                    existingPosProducts.unshift({
                        id: pid,
                        tradeName: raw.tradeName.trim(),
                        scientificName: raw.activeIngredient || raw.tradeName,
                        activeIngredient: raw.activeIngredient || raw.tradeName,
                        barcode: raw.barcode || `622${String(pid).slice(-9)}`,
                        category: Number(raw.categoryId) === 2 ? "cosmetics" : (Number(raw.categoryId) === 3 ? "supplies" : "medicines"),
                        unitType: "box",
                        stripsPerBox: 2,
                        boxQty: Math.max(0, parseInt(raw.stock, 10) || 0),
                        minStock: Math.max(0, parseInt(raw.limitStock, 10) || 5),
                        prices: [{ val: Number(parseFloat(raw.sellingPrice) || 0) }],
                        batches: [{ id: pid * 10 + 1, batchNo: "B-" + String(pid).slice(-5), expiryDate: "2028-06-30", boxQty: Math.max(0, parseInt(raw.stock, 10) || 0) }]
                    });
                });
                localStorage.setItem("products", JSON.stringify(existingPosProducts));
            }
        } catch (e) {}

        // Update directory count badge (preserve server-rendered paginated total + bulk rows)
        syncDirectoryCountBadge();

        if (createdIds.length > 0 && typeof window.inspectInventoryProduct === "function") {
            window.inspectInventoryProduct(createdIds[0]);
        }

        if (typeof window.closeModal === "function") window.closeModal("bulkAddProductsModal");

        if (typeof window.showToast === "function") {
            window.showToast(
                ar
                    ? `✅ تمت إضافة (${items.length}) منتجات دفعة واحدة إلى المخزون بنجاح!`
                    : `✅ Successfully added (${items.length}) products to Inventory!`
            );
        }
    }

    window.submitBulkGridProducts = function () {
        const valid = gridRows.filter(r => r.tradeName.trim() !== "" && parseFloat(r.sellingPrice) > 0);
        if (valid.length === 0) {
            if (window.showToast) {
                window.showToast(isAr() ? "⚠️ أدخل اسماً تجارياً وسعر بيع لصنف واحد على الأقل" : "⚠️ Enter Trade Name & Selling Price for at least 1 product");
            }
            return;
        }
        commitNormalizedProducts(valid);
        gridRows = [createEmptyRow(), createEmptyRow(), createEmptyRow()];
        renderBulkGridTable();
    };

    window.commitBulkImportedProducts = function () {
        const selectedValid = importPreviewRows.filter(r => r.issues.length === 0 && r.selected);
        if (selectedValid.length === 0) return;
        commitNormalizedProducts(selectedValid);
        importPreviewRows = [];
        renderImportPreviewTable();
    };

    function syncDirectoryCountBadge() {
        const dirBadge = document.getElementById("invDirectoryCountBadge")
            || document.querySelector(".inv-directory-pane .card-header .badge-custom.info");
        if (!dirBadge) return;
        if (!dirBadge.dataset.baseTotal) {
            const parsed = parseInt(dirBadge.textContent, 10);
            dirBadge.dataset.baseTotal = String(
                Number.isFinite(parsed)
                    ? parsed
                    : document.querySelectorAll("#inventoryTableBody tr[data-id]:not([data-bulk-added='1'])").length
            );
        }
        const baseTotal = parseInt(dirBadge.dataset.baseTotal, 10) || 0;
        const bulkAddedCount = document.querySelectorAll("#inventoryTableBody tr[data-bulk-added='1']").length;
        dirBadge.textContent = `${baseTotal + bulkAddedCount} ${isAr() ? "صنف" : "items"}`;
    }

    document.addEventListener("DOMContentLoaded", function () {
        try {
            const saved = JSON.parse(localStorage.getItem(BULK_STORAGE_KEY) || "[]");
            if (Array.isArray(saved) && saved.length > 0) {
                saved.forEach(p => insertProductIntoInventoryDOM(p, false));
                syncDirectoryCountBadge();
            }
        } catch (e) {}
    });
})();
