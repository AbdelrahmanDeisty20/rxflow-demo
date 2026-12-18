// ==========================================================================
// RxFlow PHARMACY - POS Smart Client Tools (Static Demo / Server-Ready)
// Features: AI Prescription OCR -> POS, Camera Barcode Scanner, Offline QR/Barcode,
//           Thermal Dosage Sticker Labels (60x40mm)
// ==========================================================================
(function () {
    "use strict";

    function isPosSmartAr() {
        return (document.documentElement.lang || window.currentSystemLang || "ar") === "ar";
    }

    function escapeHtml(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    // ----------------------------------------------------------------------
    // 1. Offline Deterministic Vector QR & Barcode Generators (Zero External Calls)
    // ----------------------------------------------------------------------
    function hashSeed(text) {
        let h1 = 0xdeadbeef;
        let h2 = 0x41c6ce57;
        for (let i = 0; i < text.length; i++) {
            const ch = text.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return (h2 >>> 0) * 4294967296 + (h1 >>> 0);
    }

    window.renderPosOfflineQrSvg = function (payload, sizePx = 82) {
        const text = String(payload || "RxFlow-Invoice");
        const size = 21;
        const seedBase = hashSeed(text);
        let rects = "";

        const inFinder = (r, c) =>
            (r < 7 && c < 7) ||
            (r < 7 && c >= size - 7) ||
            (r >= size - 7 && c < 7);

        const finderBox = (rx, ry) => `
            <rect x="${rx}" y="${ry}" width="7" height="7" fill="#0f172a"/>
            <rect x="${rx + 1}" y="${ry + 1}" width="5" height="5" fill="#ffffff"/>
            <rect x="${rx + 2}" y="${ry + 2}" width="3" height="3" fill="#0f172a"/>
        `;

        rects += finderBox(0, 0) + finderBox(size - 7, 0) + finderBox(0, size - 7);

        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (inFinder(r, c)) continue;
                if ((r === 6 || c === 6) && (r + c) % 2 === 0) {
                    rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#0f172a"/>`;
                    continue;
                }
                const cellSeed = hashSeed(`${text}:${r}:${c}:${seedBase}`);
                if (cellSeed % 11 < 5) {
                    rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#0f172a"/>`;
                }
            }
        }

        return `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${size + 2} ${size + 2}"
                 width="${sizePx}" height="${sizePx}"
                 style="background:#fff;border:1px solid var(--panel-border);border-radius:6px;display:inline-block;"
                 aria-label="Offline Invoice QR">
                <rect x="-1" y="-1" width="${size + 2}" height="${size + 2}" fill="#ffffff"/>
                ${rects}
            </svg>
        `;
    };

    window.renderPosBarcodeSvg = function (code, widthPx = 156, heightPx = 30) {
        const cleanCode = String(code || "62810000001").trim();
        const innerStart = 8;
        const innerEnd = widthPx - 8;
        const usableW = Math.max(40, innerEnd - innerStart);
        const slots = Math.max(12, cleanCode.length * 4);
        const step = usableW / slots;

        let bars = `<rect x="2" y="2" width="1.6" height="${heightPx - 4}" fill="#0f172a"/>`;
        bars += `<rect x="5" y="2" width="1" height="${heightPx - 4}" fill="#0f172a"/>`;

        for (let s = 0; s < slots; s++) {
            const ch = cleanCode.charCodeAt(s % cleanCode.length);
            const pattern = hashSeed(`${cleanCode}:${s}:${ch}`);
            if (s % 2 === 0 || (pattern % 5 < 3)) {
                const barW = Math.max(1, step * (0.45 + ((pattern % 4) * 0.14)));
                const xPos = innerStart + s * step;
                if (xPos + barW <= innerEnd) {
                    bars += `<rect x="${xPos.toFixed(1)}" y="2" width="${barW.toFixed(1)}" height="${heightPx - 4}" fill="#0f172a"/>`;
                }
            }
        }
        bars += `<rect x="${(widthPx - 6).toFixed(1)}" y="2" width="1" height="${heightPx - 4}" fill="#0f172a"/>`;
        bars += `<rect x="${(widthPx - 3.6).toFixed(1)}" y="2" width="1.6" height="${heightPx - 4}" fill="#0f172a"/>`;

        return `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${widthPx} ${heightPx}"
                 width="${widthPx}" height="${heightPx}"
                 style="background:#fff;border-radius:4px;display:block;margin:0 auto;"
                 aria-label="Barcode ${escapeHtml(cleanCode)}">
                <rect x="0" y="0" width="${widthPx}" height="${heightPx}" fill="#ffffff"/>
                ${bars}
            </svg>
        `;
    };

    // ----------------------------------------------------------------------
    // 2. Smart Clinical Default Dosage Helper
    // ----------------------------------------------------------------------
    window.getDefaultDosageForProduct = function (product, isAr) {
        const name = `${product?.tradeName || ""} ${product?.scientificName || ""} ${product?.activeIngredient || ""}`.toLowerCase();
        if (name.includes("amoxicillin") || name.includes("أوجمنتين")) {
            return isAr ? "قرص واحد كل 12 ساعة بعد الأكل (7 أيام)" : "1 tablet every 12h after meal (7 days)";
        }
        if (name.includes("diclofenac") || name.includes("كتافلام") || name.includes("ibuprofen") || name.includes("بروفين")) {
            return isAr ? "قرص بعد الأكل عند اللزوم (حتى 3 مرات يومياً)" : "1 tablet after meal PRN (up to 3x/day)";
        }
        if (name.includes("metformin") || name.includes("سيدوفاج")) {
            return isAr ? "قرص مع وجبتي الغداء والعشاء يومياً" : "1 tablet with lunch & dinner daily";
        }
        if (name.includes("chlorpheniramine") || name.includes("كونجستال")) {
            return isAr ? "قرص كل 8 ساعات (قد يسبب نعاساً)" : "1 tablet every 8h (may cause drowsiness)";
        }
        if (name.includes("paracetamol") || name.includes("بنادول")) {
            return isAr ? "قرص إلى قرصين كل 6 ساعات عند اللزوم" : "1-2 tablets every 6h as needed";
        }
        if (name.includes("serum") || name.includes("hyaluronic") || name.includes("سيروم")) {
            return isAr ? "نقطتان صباحاً ومساءً على بشرة نظيفة" : "2 drops morning & evening on clean skin";
        }
        if (name.includes("gauze") || name.includes("شاش")) {
            return isAr ? "للغيار الطبي المعقم موضعياً حسب الحاجة" : "Topical sterile dressing as directed";
        }
        return isAr ? "حسب إرشادات الطبيب أو الصيدلي" : "Use as directed by physician";
    };

    // ----------------------------------------------------------------------
    // 3. FEATURE #1: AI Prescription OCR Scanner -> POS
    // ----------------------------------------------------------------------
    const RX_OCR_SAMPLES = {
        internal: {
            patientAr: "أ. سارة أحمد",
            patientEn: "Sarah Ahmed",
            doctorAr: "د. طارق المنشاوي — استشاري الباطنة",
            doctorEn: "Dr. Tarek El-Menshawy — Internal Med",
            clinicAr: "عيادات الشفاء التخصصية",
            clinicEn: "Al-Shifa Specialty Clinics",
            date: "2026-12-17",
            lines: [
                { productId: 3, handText: "Augmentin 1gm Tab", dosageAr: "قرص كل 12 ساعة لمدة 7 أيام بعد الأكل", dosageEn: "1 tab q12h x 7d after meal", qty: 1, confidence: 98 },
                { productId: 1, handText: "Panadol Extra Tab", dosageAr: "قرصان عند اللزوم أو ارتفاع الحرارة", dosageEn: "2 tabs PRN for pain/fever", qty: 1, confidence: 96 },
                { productId: 6, handText: "Cataflam 50mg Tab", dosageAr: "قرص بعد الغداء عند الألم الشديد", dosageEn: "1 tab after lunch PRN", qty: 1, confidence: 94 }
            ]
        },
        chronic: {
            patientAr: "أ. محمود حسن",
            patientEn: "Mahmoud Hassan",
            doctorAr: "د. هاني عزمي — قلب وسكر",
            doctorEn: "Dr. Hany Azmy — Cardiology & Diabetes",
            clinicAr: "مركز النيل الطبي",
            clinicEn: "Nile Medical Center",
            date: "2026-12-17",
            lines: [
                { productId: 8, handText: "Cidophage 850mg", dosageAr: "قرص مع الغداء والعشاء يومياً", dosageEn: "1 tab with lunch & dinner daily", qty: 2, confidence: 99 },
                { productId: 2, handText: "Congestal Tablets", dosageAr: "قرص كل 8 ساعات لمدة 5 أيام", dosageEn: "1 tab every 8h x 5 days", qty: 1, confidence: 93 }
            ]
        },
        derma: {
            patientAr: "أ. ليلى عادل",
            patientEn: "Laila Adel",
            doctorAr: "د. رانيا فؤاد — الجلدية والتجميل",
            doctorEn: "Dr. Rania Fouad — Dermatology",
            clinicAr: "عيادة ديرما كير",
            clinicEn: "DermaCare Clinic",
            date: "2026-12-17",
            lines: [
                { productId: 4, handText: "Vichy Mineral 89", dosageAr: "يوضع صباحاً قبل واقي الشمس", dosageEn: "Apply every morning before SPF", qty: 1, confidence: 97 },
                { productId: 5, handText: "Sterile Gauze 10cm", dosageAr: "للغيار والتعقيم اليومي", dosageEn: "Daily sterile dressing use", qty: 2, confidence: 95 }
            ]
        }
    };

    let activeSampleKey = "internal";
    let scannedRxRows = [];
    let scanTimerId = null;

    function buildPrescriptionSampleSvg(sampleKey, isAr) {
        const sample = RX_OCR_SAMPLES[sampleKey] || RX_OCR_SAMPLES.internal;
        const doctor = isAr ? sample.doctorAr : sample.doctorEn;
        const clinic = isAr ? sample.clinicAr : sample.clinicEn;
        const patient = isAr ? sample.patientAr : sample.patientEn;

        const linesSvg = sample.lines.map((ln, idx) => {
            const y = 104 + idx * 44;
            const dos = isAr ? ln.dosageAr : ln.dosageEn;
            return `
                <rect x="20" y="${y - 16}" width="280" height="36" rx="6" fill="rgba(14,165,233,0.08)" stroke="#0ea5e9" stroke-dasharray="3 2" stroke-width="0.9"/>
                <text x="30" y="${y}" text-anchor="start" unicode-bidi="plaintext" font-size="11.5" font-weight="800" fill="#0f172a" font-family="Outfit, sans-serif">${idx + 1}. ${escapeHtml(ln.handText)}  (×${ln.qty})</text>
                <text x="30" y="${y + 14}" text-anchor="start" unicode-bidi="plaintext" font-size="8.5" font-weight="600" fill="#0284c7" font-family="Cairo, sans-serif">Sig: ${escapeHtml(dos)}</text>
            `;
        }).join("");

        return `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260" direction="ltr" style="width:100%;height:auto;max-height:250px;display:block;direction:ltr;">
                <rect x="6" y="6" width="308" height="248" rx="10" fill="#fffdf7" stroke="#cbd5e1" stroke-width="1.2"/>
                <rect x="6" y="6" width="308" height="44" rx="10" fill="#0f172a"/>
                <text x="160" y="25" font-size="11" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="Cairo, sans-serif">${escapeHtml(clinic)}</text>
                <text x="160" y="41" font-size="8.5" fill="#7dd3fc" text-anchor="middle" font-family="Cairo, sans-serif">${escapeHtml(doctor)}</text>
                <text x="20" y="69" text-anchor="start" unicode-bidi="plaintext" font-size="9.5" font-weight="700" fill="#334155" font-family="Cairo, sans-serif">${isAr ? "المريض:" : "Patient:"} ${escapeHtml(patient)}</text>
                <text x="300" y="69" font-size="8.5" fill="#64748b" text-anchor="end" font-family="Outfit, sans-serif">${sample.date}</text>
                <text x="20" y="88" text-anchor="start" font-size="16" font-weight="900" fill="#0284c7" font-family="Georgia, serif">℞</text>
                ${linesSvg}
                <line x1="200" y1="234" x2="298" y2="234" stroke="#94a3b8" stroke-dasharray="2 2"/>
                <text x="249" y="246" font-size="8" fill="#64748b" text-anchor="middle" font-family="Outfit, sans-serif">Digital Rx Stamp • Verified</text>
            </svg>
        `;
    }

    function hydrateScannedRowsFromSample(sampleKey) {
        const isAr = isPosSmartAr();
        const sample = RX_OCR_SAMPLES[sampleKey] || RX_OCR_SAMPLES.internal;
        const products = window.products || [];
        const patientEl = document.getElementById("posRxOcrPatientInput");
        if (patientEl) patientEl.value = isAr ? sample.patientAr : sample.patientEn;

        scannedRxRows = sample.lines.map((line, idx) => {
            const matched = products.find(p => p.id === line.productId) || products[idx] || products[0];
            return {
                rowKey: `ocr_${idx}_${Date.now()}`,
                checked: true,
                handText: line.handText,
                product: matched,
                qty: line.qty,
                dosage: isAr ? line.dosageAr : line.dosageEn,
                confidence: line.confidence
            };
        });
    }

    function triggerScanAnimationAndRender() {
        const stage = document.getElementById("posRxPreviewStage");
        const listEl = document.getElementById("posRxOcrResultsList");
        const isAr = isPosSmartAr();

        if (scanTimerId) clearTimeout(scanTimerId);
        if (stage) stage.classList.add("is-scanning");
        if (listEl) {
            listEl.innerHTML = `
                <div class="pos-ocr-loading-box">
                    <i class="fas fa-circle-notch fa-spin"></i>
                    <span>${isAr ? "جاري قراءة الروشتة ومطابقة التشغيلات والأرصدة..." : "Extracting medicines & verifying stock availability..."}</span>
                </div>
            `;
        }

        scanTimerId = setTimeout(() => {
            if (stage) stage.classList.remove("is-scanning");
            renderPosRxScannedRows();
        }, 750);
    }

    function renderPosRxScannedRows() {
        const listEl = document.getElementById("posRxOcrResultsList");
        const countEl = document.getElementById("posRxSelectedCount");
        const totalEl = document.getElementById("posRxEstimatedTotal");
        const summaryEl = document.getElementById("posRxDetectedSummary");
        if (!listEl) return;

        const isAr = isPosSmartAr();
        const products = window.products || [];

        if (summaryEl) {
            summaryEl.innerText = isAr
                ? `الأصناف المستخرجة (${scannedRxRows.length})`
                : `Extracted Medications (${scannedRxRows.length})`;
        }

        let selectedCount = 0;
        let estTotal = 0;

        listEl.innerHTML = scannedRxRows.map((row, index) => {
            const prod = row.product;
            if (!prod) return "";
            const price = Number(prod.prices?.[0]?.val || 0);
            const batchInfo = typeof window.inspectProductBatches === "function" ? window.inspectProductBatches(prod) : null;
            const stock = batchInfo ? batchInfo.sellableBoxes : Number(prod.boxQty || 0);
            const alternatives = products.filter(p => {
                if (p.activeIngredient !== prod.activeIngredient || p.id === prod.id) return false;
                const pInfo = typeof window.inspectProductBatches === "function" ? window.inspectProductBatches(p) : null;
                return pInfo ? pInfo.sellableBoxes > 0 : Number(p.boxQty || 0) > 0;
            });
            const lowOrOut = stock <= Number(prod.minStock || 2);

            if (row.checked) {
                selectedCount += row.qty;
                estTotal += price * row.qty;
            }

            const altButtonsHtml = alternatives.length > 0
                ? alternatives.map(alt => `
                    <button type="button" class="pos-ocr-alt-chip" onclick="window.swapPosRxScannedAlternative(${index}, ${alt.id})">
                        <i class="fas fa-exchange-alt"></i> ${escapeHtml(alt.tradeName)} (${Number(alt.prices[0].val).toFixed(2)})
                    </button>
                `).join("")
                : "";

            return `
                <div class="pos-ocr-item-card ${row.checked ? "is-checked" : ""}">
                    <div class="pos-ocr-item-top">
                        <label class="pos-ocr-item-check">
                            <input type="checkbox" ${row.checked ? "checked" : ""} onchange="window.togglePosRxScannedItem(${index}, this.checked)">
                            <div>
                                <div class="pos-ocr-item-title">${escapeHtml(prod.tradeName)}</div>
                                <div class="pos-ocr-item-sub">OCR: <em>${escapeHtml(row.handText)}</em> • <span style="color:var(--success);font-weight:700;">${row.confidence}%</span></div>
                            </div>
                        </label>
                        <div class="pos-ocr-item-stock">
                            <span class="badge-custom ${stock === 0 ? "danger" : lowOrOut ? "warning" : "success"}" style="font-size:0.68rem;padding:2px 7px;">
                                ${stock > 0 ? (isAr ? `متاح: ${stock}` : `Stock: ${stock}`) : (isAr ? "نفذ" : "Out")}
                            </span>
                            <strong style="font-family:var(--font-en);font-size:0.8rem;color:var(--primary);">${price.toFixed(2)}</strong>
                        </div>
                    </div>

                    <div class="pos-ocr-item-controls">
                        <input type="text" class="form-control pos-ocr-dosage-input"
                               value="${escapeHtml(row.dosage)}"
                               oninput="window.updatePosRxScannedDosage(${index}, this.value)"
                               placeholder="${isAr ? "تعليمات الجرعة..." : "Dosage note..."}">
                        <div class="cart-item-qty-selector" style="gap:4px;flex-shrink:0;">
                            <button type="button" class="cart-item-qty-btn" onclick="window.changePosRxScannedQty(${index}, -1)">-</button>
                            <span class="cart-item-qty-value">${row.qty}</span>
                            <button type="button" class="cart-item-qty-btn" onclick="window.changePosRxScannedQty(${index}, 1)">+</button>
                        </div>
                    </div>
                    ${altButtonsHtml ? `<div class="pos-ocr-alts-row"><span>${isAr ? "بدائل المادة الفعالة:" : "Same-ingredient alt:"}</span>${altButtonsHtml}</div>` : ""}
                </div>
            `;
        }).join("");

        if (countEl) countEl.innerText = selectedCount;
        if (totalEl) {
            totalEl.innerText = window.formatCurrency ? window.formatCurrency(estTotal) : `${estTotal.toFixed(2)} ${isAr ? "ج.م" : "EGP"}`;
        }
    }

    window.openPosRxScannerModal = function () {
        const modal = document.getElementById("rxOcrScannerModal");
        if (!modal) return;
        modal.classList.add("active");
        window.runPosRxSampleScan(activeSampleKey || "internal");
    };

    window.closePosRxScannerModal = function () {
        const modal = document.getElementById("rxOcrScannerModal");
        if (modal) modal.classList.remove("active");
        if (scanTimerId) clearTimeout(scanTimerId);
    };

    window.runPosRxSampleScan = function (sampleKey) {
        activeSampleKey = sampleKey;
        document.querySelectorAll(".pos-ocr-sample-btn").forEach(btn => btn.classList.remove("active"));
        const activeBtn = document.getElementById(`rxSampleBtn_${sampleKey}`);
        if (activeBtn) activeBtn.classList.add("active");

        const visualEl = document.getElementById("posRxPreviewVisual");
        if (visualEl) visualEl.innerHTML = buildPrescriptionSampleSvg(sampleKey, isPosSmartAr());

        hydrateScannedRowsFromSample(sampleKey);
        triggerScanAnimationAndRender();
    };

    window.handlePosRxFileUpload = function (input) {
        const file = input?.files?.[0];
        if (!file) return;
        const visualEl = document.getElementById("posRxPreviewVisual");
        const reader = new FileReader();
        reader.onload = function (e) {
            if (visualEl) {
                visualEl.innerHTML = `<img src="${e.target.result}" alt="Prescription Preview" style="width:100%;max-height:245px;object-fit:contain;border-radius:8px;display:block;margin:0 auto;">`;
            }
            hydrateScannedRowsFromSample("internal");
            triggerScanAnimationAndRender();
        };
        reader.readAsDataURL(file);
    };

    window.rescanActivePosRx = function () {
        triggerScanAnimationAndRender();
    };

    window.togglePosRxScannedItem = function (idx, checked) {
        if (scannedRxRows[idx]) {
            scannedRxRows[idx].checked = Boolean(checked);
            renderPosRxScannedRows();
        }
    };

    window.changePosRxScannedQty = function (idx, delta) {
        const row = scannedRxRows[idx];
        if (!row) return;
        const next = row.qty + delta;
        const maxStock = Math.max(1, Number(row.product?.boxQty || 1));
        if (next < 1) return;
        if (next > maxStock) {
            if (window.showToast) window.showToast(isPosSmartAr() ? "الكمية المطلوبة أكبر من الرصيد المتاح" : "Quantity exceeds available stock");
            return;
        }
        row.qty = next;
        renderPosRxScannedRows();
    };

    window.updatePosRxScannedDosage = function (idx, value) {
        if (scannedRxRows[idx]) {
            scannedRxRows[idx].dosage = value;
        }
    };

    window.swapPosRxScannedAlternative = function (idx, altProductId) {
        const alt = (window.products || []).find(p => p.id === altProductId);
        if (!alt || !scannedRxRows[idx]) return;
        scannedRxRows[idx].product = alt;
        scannedRxRows[idx].qty = Math.min(scannedRxRows[idx].qty, Math.max(1, Number(alt.boxQty || 1)));
        renderPosRxScannedRows();
    };

    window.sendScannedRxToPOS = function () {
        const isAr = isPosSmartAr();
        const getValidBoxes = (p) => {
            if (!p) return 0;
            if (typeof window.inspectProductBatches === "function") return window.inspectProductBatches(p).sellableBoxes;
            return Number(p.boxQty || 0);
        };
        const chosen = scannedRxRows.filter(r => r.checked && r.product && getValidBoxes(r.product) > 0);
        if (chosen.length === 0) {
            if (window.showToast) window.showToast(isAr ? "يرجى تحديد صنف واحد متاح وصالح على الأقل" : "Please select at least one valid in-stock item");
            return;
        }

        const patientName = document.getElementById("posRxOcrPatientInput")?.value.trim() || (isAr ? "عميل روشتة" : "Rx Patient");
        window.lastOcrPatientName = patientName;
        if (!Array.isArray(window.cart)) window.cart = [];

        let addedCount = 0;
        chosen.forEach(row => {
            const prod = row.product;
            const maxBoxes = Math.max(1, Math.floor(getValidBoxes(prod)));
            const existing = window.cart.find(item => item.product && item.product.id === prod.id);
            const targetQty = Math.min(maxBoxes, (existing ? existing.qty : 0) + row.qty);
            if (existing) {
                existing.qty = targetQty;
                existing.sellUnit = existing.sellUnit || "box";
                existing.dosage = row.dosage;
                existing.rxPatient = patientName;
            } else {
                window.cart.push({
                    product: prod,
                    qty: Math.min(row.qty, maxBoxes),
                    sellUnit: "box",
                    dosage: row.dosage,
                    rxPatient: patientName
                });
            }
            addedCount++;
        });

        if (window.saveState) window.saveState();
        if (window.renderPOSCart) window.renderPOSCart();
        if (window.playBeep) window.playBeep("success");
        window.closePosRxScannerModal();
        if (window.showToast) {
            window.showToast(isAr
                ? `تم استخراج وإضافة ${addedCount} أصناف مع الجرعات لـ ${patientName} في سلة POS`
                : `Added ${addedCount} Rx medications & dosages for ${patientName} to POS ticket`);
        }
    };

    // ----------------------------------------------------------------------
    // 4. FEATURE #2A: Camera Barcode Scanner Modal
    // ----------------------------------------------------------------------
    let camStream = null;
    let camDetectInterval = null;
    let lastDetectedCode = "";
    let lastDetectedAt = 0;

    function stopPosLiveCameraStream() {
        if (camDetectInterval) {
            clearInterval(camDetectInterval);
            camDetectInterval = null;
        }
        if (camStream) {
            camStream.getTracks().forEach(t => t.stop());
            camStream = null;
        }
        const video = document.getElementById("posCamVideo");
        const fallback = document.getElementById("posCamFallbackBg");
        if (video) {
            video.srcObject = null;
            video.style.display = "none";
        }
        if (fallback) fallback.style.display = "flex";
    }

    function renderQuickDemoBarcodePills() {
        const container = document.getElementById("posCamQuickBarcodes");
        if (!container) return;
        const isAr = isPosSmartAr();
        const products = (window.products || []).slice(0, 4);
        let html = products.map(p => `
            <button type="button" class="pos-cam-demo-pill" onclick="window.processScannedCamBarcode('${escapeHtml(p.barcode)}')">
                <i class="fas fa-barcode"></i>
                <span>${escapeHtml(p.tradeName)}</span>
                <code>${escapeHtml(p.barcode)}</code>
            </button>
        `).join("");
        html += `
            <button type="button" class="pos-cam-demo-pill unknown" onclick="window.processScannedCamBarcode('999888777666')">
                <i class="fas fa-exclamation-triangle"></i>
                <span>${isAr ? "باركود غير مسجل" : "Unregistered Barcode"}</span>
                <code>999888777666</code>
            </button>
        `;
        container.innerHTML = html;
    }

    window.openPosCamScannerModal = function () {
        const modal = document.getElementById("camBarcodeScannerModal");
        if (!modal) return;
        modal.classList.add("active");
        renderQuickDemoBarcodePills();
        window.startPosLiveCamera();
    };

    window.closePosCamScannerModal = function () {
        stopPosLiveCameraStream();
        const modal = document.getElementById("camBarcodeScannerModal");
        if (modal) modal.classList.remove("active");
    };

    window.togglePosLiveCamera = function () {
        if (camStream) {
            stopPosLiveCameraStream();
        } else {
            window.startPosLiveCamera();
        }
    };

    window.startPosLiveCamera = async function () {
        const isAr = isPosSmartAr();
        const statusEl = document.getElementById("posCamStatusText");
        const hudEl = document.getElementById("posCamHudBadge");
        const video = document.getElementById("posCamVideo");
        const fallback = document.getElementById("posCamFallbackBg");

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            if (statusEl) statusEl.innerText = isAr
                ? "الكاميرا غير متاحة في هذا المتصفح — استخدم أزرار المسح الفوري بالأسفل"
                : "Webcam unavailable here — use instant demo scan buttons below";
            return;
        }

        try {
            camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            if (video && fallback) {
                video.srcObject = camStream;
                video.style.display = "block";
                fallback.style.display = "none";
            }
            if (hudEl) {
                hudEl.querySelector("span:last-child").innerText = isAr
                    ? "الكاميرا نشطة — وجّه الباركود داخل الإطار"
                    : "Camera live — align barcode inside frame";
            }

            if ("BarcodeDetector" in window) {
                const detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "code_128", "qr_code"] });
                camDetectInterval = setInterval(async () => {
                    if (!video || video.readyState < 2) return;
                    try {
                        const codes = await detector.detect(video);
                        if (codes && codes.length > 0 && codes[0].rawValue) {
                            const raw = codes[0].rawValue.trim();
                            const now = Date.now();
                            if (raw !== lastDetectedCode || now - lastDetectedAt > 2000) {
                                lastDetectedCode = raw;
                                lastDetectedAt = now;
                                window.processScannedCamBarcode(raw);
                            }
                        }
                    } catch (_) {}
                }, 450);
            }
        } catch (err) {
            if (statusEl) statusEl.innerText = isAr
                ? "وضع العرض التجريبي (لا توجد كاميرا متصلة) — اضغط أي باركود بالأسفل للمحاكاة الفورية"
                : "Interactive Demo Mode (No webcam detected) — click any barcode below to scan";
        }
    };

    window.processScannedCamBarcode = function (rawCode) {
        const isAr = isPosSmartAr();
        const code = String(rawCode || "").trim();
        if (!code) return;

        const product = (window.products || []).find(p => String(p.barcode) === code);
        const hudEl = document.getElementById("posCamHudBadge");

        if (product) {
            const ok = window.addToCart ? window.addToCart(product.id) : false;
            if (ok === false) {
                window.closePosCamScannerModal();
                return;
            }
            if (window.playBeep) window.playBeep("success");
            if (hudEl) {
                hudEl.querySelector("span:last-child").innerText = isAr
                    ? `تم التقاط: ${product.tradeName} (${code})`
                    : `Captured: ${product.tradeName} (${code})`;
            }
            const input = document.getElementById("posCamManualCode");
            if (input) input.value = "";
        } else {
            if (window.playBeep) window.playBeep("error");
            window.closePosCamScannerModal();
            if (window.showMissingBarcodePopup) window.showMissingBarcodePopup(code);
        }
    };

    // ----------------------------------------------------------------------
    // 5. FEATURE #2B: Thermal Patient Dosage Sticker Labels (60x40mm)
    // ----------------------------------------------------------------------
    let activeLabelItems = [];

    function buildLabelItemsFromSource(source) {
        const isAr = isPosSmartAr();
        const products = window.products || [];
        const items = [];

        const getFirstValidBatch = (prod) => {
            if (typeof window.inspectProductBatches === "function") {
                return window.inspectProductBatches(prod)?.nearestValid || null;
            }
            return Array.isArray(prod?.batches) && prod.batches.length
                ? [...prod.batches].sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate))[0]
                : null;
        };

        if (source === "sale" && window.lastCompletedSale && Array.isArray(window.lastCompletedSale.items)) {
            window.lastCompletedSale.items.forEach((saleItem, idx) => {
                const matched = products.find(p => p.id === saleItem.productId || p.tradeName === saleItem.name);
                const validBatch = getFirstValidBatch(matched);
                const unitLbl = saleItem.sellUnit === "strip" ? (isAr ? "شريط" : "Strip") : "";
                items.push({
                    id: idx,
                    checked: true,
                    name: saleItem.name,
                    scientific: matched?.scientificName || "",
                    qty: saleItem.qty || 1,
                    unitLbl: unitLbl,
                    barcode: saleItem.barcode || matched?.barcode || "62810000001",
                    expiry: saleItem.expiry || validBatch?.expiryDate || "2027-06-30",
                    batchNo: validBatch?.batchNo || "FEFO-01",
                    dosage: saleItem.dosage || window.getDefaultDosageForProduct(matched || saleItem, isAr)
                });
            });
        } else if (Array.isArray(window.cart)) {
            window.cart.forEach((cartItem, idx) => {
                const prod = cartItem.product;
                if (!prod) return;
                const validBatch = getFirstValidBatch(prod);
                const unitLbl = cartItem.sellUnit === "strip" ? (isAr ? "شريط" : "Strip") : "";
                items.push({
                    id: idx,
                    checked: true,
                    name: unitLbl ? `${prod.tradeName} (${unitLbl})` : prod.tradeName,
                    scientific: prod.scientificName || "",
                    qty: cartItem.qty || 1,
                    unitLbl: unitLbl,
                    barcode: prod.barcode || "62810000001",
                    expiry: validBatch?.expiryDate || "2027-06-30",
                    batchNo: validBatch?.batchNo || "FEFO-01",
                    dosage: cartItem.dosage || window.getDefaultDosageForProduct(prod, isAr)
                });
            });
        }

        return items;
    }

    function renderDosageLabelsGrid() {
        const grid = document.getElementById("dosagePrintZone");
        if (!grid) return;

        const isAr = isPosSmartAr();
        const patientName = document.getElementById("dosageLabelPatientInput")?.value.trim() || (isAr ? "عميل صيدلية RxFlow" : "RxFlow Patient");
        const branchSelect = document.getElementById("posBranchSelect");
        const branchVal = branchSelect ? branchSelect.value : "main";
        const activeBranch = (window.branches || []).find(b => b.id === branchVal) || (window.branches || [])[0] || { phone: "02-23456789" };
        const todayStr = new Date().toISOString().slice(0, 10);

        if (activeLabelItems.length === 0) {
            grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:1.5rem;">${isAr ? "لا توجد أدوية حالياً لطباعة ملصقاتها." : "No dispensed items available for dosage labels."}</div>`;
            return;
        }

        grid.innerHTML = activeLabelItems.map((item, idx) => `
            <div class="rx-dosage-sticker ${item.checked ? "is-selected" : "is-excluded no-print"}" data-sticker-idx="${idx}">
                <div class="rx-sticker-head">
                    <div>
                        <strong>RxFlow PHARMACY</strong>
                        <span>${escapeHtml(activeBranch.phone || "02-23456789")}</span>
                    </div>
                    <label class="no-print rx-sticker-check">
                        <input type="checkbox" ${item.checked ? "checked" : ""} onchange="window.toggleSingleDosageLabel(${idx}, this.checked)">
                    </label>
                    <span class="rx-sticker-date">${todayStr}</span>
                </div>

                <div class="rx-sticker-patient">
                    <span>${isAr ? "المريض:" : "Patient:"}</span>
                    <strong class="rx-sticker-patient-name">${escapeHtml(patientName)}</strong>
                    <span class="rx-sticker-qty">×${item.qty}${item.unitLbl ? ` ${escapeHtml(item.unitLbl)}` : ""}</span>
                </div>

                <div class="rx-sticker-med">${escapeHtml(item.name)}</div>
                <div class="rx-sticker-meta">
                    <span>Exp: ${escapeHtml(item.expiry)}</span>
                    <span>•</span>
                    <span>Batch: ${escapeHtml(item.batchNo)}</span>
                </div>

                <div class="rx-sticker-dosage-box">
                    <div class="rx-sticker-times">
                        <span><i class="fas fa-sun"></i></span>
                        <span><i class="fas fa-cloud-sun"></i></span>
                        <span><i class="fas fa-moon"></i></span>
                    </div>
                    <input type="text" class="rx-sticker-dosage-edit no-print" value="${escapeHtml(item.dosage)}"
                           oninput="window.updateSingleStickerDosage(${idx}, this.value)">
                    <div class="rx-sticker-dosage-print">${escapeHtml(item.dosage)}</div>
                </div>

                <div class="rx-sticker-barcode">
                    ${window.renderPosBarcodeSvg(item.barcode, 175, 24)}
                    <span>${escapeHtml(item.barcode)}</span>
                </div>
            </div>
        `).join("");
    }

    window.openDosageLabelsModal = function (source = "auto") {
        const isAr = isPosSmartAr();
        const modal = document.getElementById("dosageLabelsModal");
        if (!modal) return;

        const resolvedSource = source === "auto"
            ? (Array.isArray(window.cart) && window.cart.length > 0 ? "cart" : "sale")
            : source;

        activeLabelItems = buildLabelItemsFromSource(resolvedSource);
        if (activeLabelItems.length === 0) {
            if (window.showToast) window.showToast(isAr ? "أضف أدوية للسلة أولاً لطباعة ملصقات الجرعة" : "Add items to cart first to print dosage labels");
            return;
        }

        const patientInput = document.getElementById("dosageLabelPatientInput");
        const detectedPatient =
            window.cart?.find(c => c.rxPatient)?.rxPatient ||
            window.lastCompletedSale?.patientName ||
            window.lastOcrPatientName ||
            (isAr ? "عميل صيدلية RxFlow" : "RxFlow Patient");
        if (patientInput) patientInput.value = detectedPatient;

        renderDosageLabelsGrid();
        modal.classList.add("active");
    };

    window.closeDosageLabelsModal = function () {
        document.body.classList.remove("print-dosage-mode");
        const modal = document.getElementById("dosageLabelsModal");
        if (modal) modal.classList.remove("active");
    };

    window.updateAllDosageStickerPatient = function (val) {
        const clean = val.trim() || (isPosSmartAr() ? "عميل صيدلية RxFlow" : "RxFlow Patient");
        document.querySelectorAll(".rx-sticker-patient-name").forEach(el => {
            el.innerText = clean;
        });
    };

    window.updateSingleStickerDosage = function (idx, val) {
        if (activeLabelItems[idx]) activeLabelItems[idx].dosage = val;
        const card = document.querySelector(`.rx-dosage-sticker[data-sticker-idx="${idx}"]`);
        const printEl = card?.querySelector(".rx-sticker-dosage-print");
        if (printEl) printEl.innerText = val;
    };

    window.toggleSingleDosageLabel = function (idx, checked) {
        if (activeLabelItems[idx]) activeLabelItems[idx].checked = Boolean(checked);
        renderDosageLabelsGrid();
    };

    window.toggleAllDosageLabels = function (state) {
        activeLabelItems.forEach(i => { i.checked = Boolean(state); });
        renderDosageLabelsGrid();
    };

    window.printSelectedDosageLabels = function () {
        const selected = activeLabelItems.filter(i => i.checked);
        if (selected.length === 0) {
            if (window.showToast) window.showToast(isPosSmartAr() ? "حدد ملصقاً واحداً على الأقل للطباعة" : "Select at least one sticker to print");
            return;
        }
        document.body.classList.add("print-dosage-mode");
        setTimeout(() => {
            window.print();
            setTimeout(() => document.body.classList.remove("print-dosage-mode"), 400);
        }, 60);
    };

    // ----------------------------------------------------------------------
    // 6. FEATURE #3: Smart Lost-Demand / Walk-Out Shortage Logger ("كشكول النواقص")
    // ----------------------------------------------------------------------
    const LOST_DEMAND_STORAGE_KEY = "rxLostDemandLog";

    function loadLostDemandEntries() {
        try {
            const raw = localStorage.getItem(LOST_DEMAND_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (e) {}
        const seeded = [
            { id: "LD-101", name: "أوزيمبك 1 مجم قلم (Ozempic)", note: "أ. كريم — 01009988776", count: 4, updatedAt: "اليوم 02:15 م", productId: null },
            { id: "LD-102", name: "فنتولين إيفوهالر (Ventolin)", note: "بحث كاشير POS", count: 2, updatedAt: "اليوم 11:40 ص", productId: null }
        ];
        saveLostDemandEntries(seeded);
        return seeded;
    }

    function saveLostDemandEntries(entries) {
        try {
            localStorage.setItem(LOST_DEMAND_STORAGE_KEY, JSON.stringify(entries));
        } catch (e) {}
        updateLostDemandBadge(entries);
    }

    function updateLostDemandBadge(entries) {
        const badge = document.getElementById("posLostDemandCountBadge");
        if (!badge) return;
        const list = entries || loadLostDemandEntries();
        badge.innerText = list.length;
    }

    window.getLostDemandCountForTerm = function (term) {
        const needle = String(term || "").trim().toLowerCase();
        if (!needle) return 0;
        const match = loadLostDemandEntries().find(item => item.name.toLowerCase() === needle);
        return match ? Number(match.count || 1) : 0;
    };

    window.logLostDemandQuick = function (medName, productId = null, note = "") {
        const isAr = isPosSmartAr();
        const cleanName = String(medName || "").trim();
        if (!cleanName) return;

        const entries = loadLostDemandEntries();
        const existing = entries.find(e =>
            (productId && e.productId === productId) ||
            e.name.toLowerCase() === cleanName.toLowerCase()
        );
        const nowTime = new Date().toLocaleTimeString(isAr ? "ar-EG" : "en-US", { hour: "2-digit", minute: "2-digit" });

        if (existing) {
            existing.count = Number(existing.count || 1) + 1;
            existing.updatedAt = nowTime;
            if (note && (!existing.note || existing.note === "بحث كاشير POS")) existing.note = note;
        } else {
            entries.unshift({
                id: "LD-" + Date.now().toString().slice(-5),
                name: cleanName,
                note: note || (isAr ? "طلب عميل لم يجد الدواء" : "Walk-out customer request"),
                count: 1,
                updatedAt: nowTime,
                productId: productId || null
            });
        }

        saveLostDemandEntries(entries);
        if (window.playBeep) window.playBeep("success");
        if (window.showToast) {
            window.showToast(isAr
                ? `تم تسجيل «${cleanName}» في كشكول النواقص الذكي`
                : `Logged "${cleanName}" into Shortage Logger`);
        }
        renderLostDemandList();
    };

    function renderLostDemandList() {
        const container = document.getElementById("lostDemandListContainer");
        const uniqueEl = document.getElementById("lostDemandUniqueCount");
        const totalEl = document.getElementById("lostDemandTotalHits");
        const isAr = isPosSmartAr();
        const entries = loadLostDemandEntries().sort((a, b) => Number(b.count || 0) - Number(a.count || 0));

        updateLostDemandBadge(entries);
        if (uniqueEl) uniqueEl.innerText = entries.length;
        if (totalEl) totalEl.innerText = entries.reduce((sum, e) => sum + Number(e.count || 1), 0);
        if (!container) return;

        if (entries.length === 0) {
            container.innerHTML = `<div style="text-align:center;color:var(--text-muted);padding:1.5rem;">${isAr ? "لا توجد طلبات نواقص مسجلة حالياً." : "No missed requests logged yet."}</div>`;
            return;
        }

        container.innerHTML = entries.map(item => {
            const isUrgent = Number(item.count || 1) >= 3;
            return `
                <div class="pos-demand-card ${isUrgent ? "is-urgent" : ""}">
                    <div class="pos-demand-card-info">
                        <div class="pos-demand-card-title">
                            <span>${escapeHtml(item.name)}</span>
                            ${isUrgent ? `<span class="badge-custom danger" style="font-size:0.65rem;padding:2px 7px;">${isAr ? "طلب متكرر عاجل" : "Urgent Repeat"}</span>` : ""}
                        </div>
                        <div class="pos-demand-card-sub">
                            <i class="fas fa-sticky-note"></i> ${escapeHtml(item.note || "-")} • <i class="far fa-clock"></i> ${escapeHtml(item.updatedAt || "")}
                        </div>
                    </div>
                    <div class="pos-demand-card-actions">
                        <span class="pos-demand-hits-badge">
                            <strong>${item.count}</strong> ${isAr ? "طلبات" : "req"}
                        </span>
                        <button type="button" class="pos-smart-action-btn" onclick="window.incrementLostDemand('${escapeHtml(item.id)}')" title="${isAr ? "عميل جديد سأل عنه" : "Increment request"}">
                            +1
                        </button>
                        <button type="button" class="cart-item-remove-btn" onclick="window.removeLostDemand('${escapeHtml(item.id)}')" title="${isAr ? "تم التوريد / حذف" : "Mark fulfilled / remove"}">
                            <i class="fas fa-check"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join("");
    }

    window.openLostDemandModal = function () {
        const modal = document.getElementById("lostDemandModal");
        if (!modal) return;
        renderLostDemandList();
        modal.classList.add("active");
    };

    window.closeLostDemandModal = function () {
        const modal = document.getElementById("lostDemandModal");
        if (modal) modal.classList.remove("active");
    };

    window.addLostDemandFromForm = function () {
        const medInput = document.getElementById("lostDemandMedInput");
        const noteInput = document.getElementById("lostDemandNoteInput");
        const name = medInput?.value.trim();
        if (!name) return;
        window.logLostDemandQuick(name, null, noteInput?.value.trim() || "");
        if (medInput) medInput.value = "";
        if (noteInput) noteInput.value = "";
    };

    window.incrementLostDemand = function (id) {
        const entries = loadLostDemandEntries();
        const found = entries.find(e => e.id === id);
        if (!found) return;
        found.count = Number(found.count || 1) + 1;
        found.updatedAt = new Date().toLocaleTimeString(isPosSmartAr() ? "ar-EG" : "en-US", { hour: "2-digit", minute: "2-digit" });
        saveLostDemandEntries(entries);
        renderLostDemandList();
    };

    window.removeLostDemand = function (id) {
        const entries = loadLostDemandEntries().filter(e => e.id !== id);
        saveLostDemandEntries(entries);
        renderLostDemandList();
    };

    window.sendLostDemandToPurchaseDraft = function () {
        const isAr = isPosSmartAr();
        const urgent = loadLostDemandEntries().filter(e => Number(e.count || 1) >= 2);
        const list = urgent.length > 0 ? urgent : loadLostDemandEntries();
        if (list.length === 0) {
            if (window.showToast) window.showToast(isAr ? "كشكول النواقص فارغ حالياً" : "Shortage list is empty");
            return;
        }
        try {
            localStorage.setItem("pendingPurchaseShortages", JSON.stringify(list));
        } catch (e) {}
        if (window.logActivity) {
            window.logActivity("ترحيل النواقص للمشتريات", `تم ترحيل ${list.length} أصناف مطلوبة من كشكول النواقص للموردين`);
        }
        if (window.showToast) {
            window.showToast(isAr
                ? `تم تجهيز ${list.length} أصناف عاجلة لقسم المشتريات والموردين!`
                : `Queued ${list.length} shortage items for Purchasing!`);
        }
    };

    document.addEventListener("DOMContentLoaded", function () {
        updateLostDemandBadge();
    });
})();
