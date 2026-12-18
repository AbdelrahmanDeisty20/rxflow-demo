// ==========================================================================
// RxFlow PHARMACY - Prescriptions Screen Interactivity (web/js/prescriptions.js)
// ==========================================================================

document.addEventListener("DOMContentLoaded", function() {
    // Image Upload Zone Interactivity
    const uploadZone = document.getElementById("rxImageUploadZone");
    const fileInput = document.getElementById("rxImageFile");
    const previewContainer = document.getElementById("rxImagePreviewContainer");
    const imageNameSpan = document.getElementById("rxImageName");
    const removeBtn = document.getElementById("btnRemoveRxImage");

    if (uploadZone && fileInput) {
        uploadZone.addEventListener("click", () => fileInput.click());

        uploadZone.addEventListener("dragover", (e) => {
            e.preventDefault();
            uploadZone.style.background = "rgba(124, 58, 237, 0.08)";
            uploadZone.style.borderColor = "var(--secondary)";
        });

        ["dragleave", "dragend"].forEach(type => {
            uploadZone.addEventListener(type, () => {
                uploadZone.style.background = "rgba(124, 58, 237, 0.02)";
                uploadZone.style.borderColor = "var(--primary)";
            });
        });

        uploadZone.addEventListener("drop", (e) => {
            e.preventDefault();
            uploadZone.style.background = "rgba(124, 58, 237, 0.02)";
            uploadZone.style.borderColor = "var(--primary)";
            
            if (e.dataTransfer.files.length) {
                fileInput.files = e.dataTransfer.files;
                updateImagePreview(e.dataTransfer.files[0]);
            }
        });

        fileInput.addEventListener("change", () => {
            if (fileInput.files.length) {
                updateImagePreview(fileInput.files[0]);
            }
        });
    }

    if (removeBtn) {
        removeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            fileInput.value = "";
            previewContainer.style.display = "none";
            uploadZone.style.display = "block";
        });
    }

    function updateImagePreview(file) {
        if (imageNameSpan && previewContainer && uploadZone) {
            imageNameSpan.textContent = file.name;
            previewContainer.style.display = "flex";
            uploadZone.style.display = "none";
        }
    }
});

// Show modal function
window.showAddPrescriptionModal = function() {
    // Reset image upload zone
    const fileInput = document.getElementById("rxImageFile");
    const previewContainer = document.getElementById("rxImagePreviewContainer");
    const uploadZone = document.getElementById("rxImageUploadZone");
    if (fileInput) fileInput.value = "";
    if (previewContainer) previewContainer.style.display = "none";
    if (uploadZone) uploadZone.style.display = "block";

    const modal = document.getElementById("addPrescriptionModal");
    if (modal) {
        modal.classList.add("active");
    }
};

// Close modal function
window.closeModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove("active");
    }
};

window.closeAddPrescriptionModal = function() {
    window.closeModal("addPrescriptionModal");
};

/**
 * Display invoice details modal with dynamic data
 * @param {Object} invoiceData - Invoice details fetched from server or rendered inline
 */
window.showInvoiceDetails = function(invoiceData) {
    const isAr = document.documentElement.lang === 'ar';
    if (!invoiceData) return;

    const contentDiv = document.getElementById("invoiceContent");
    if (contentDiv) {
        const title = isAr ? "صيدلية RxFlow الطبية" : "RxFlow Medical Pharmacy";
        const invNumLabel = isAr ? "رقم الفاتورة" : "Invoice ID";
        const rxNumLabel = isAr ? "رقم الروشتة" : "Prescription ID";
        const dateLabel = isAr ? "التاريخ" : "Date";
        const patientLabel = isAr ? "اسم المريض" : "Patient Name";
        const operatorLabel = isAr ? "الصيدلي المسؤول" : "Dispensing Pharmacist";
        const paymentMethodLabel = isAr ? "طريقة الدفع" : "Payment Method";
        const itemLabel = isAr ? "الصنف والجرعة" : "Item & Dosage";
        const qtyLabel = isAr ? "الكمية" : "Qty";
        const priceLabel = isAr ? "الإجمالي" : "Total";
        const currency = isAr ? "ج.م" : "EGP";
        const subtotalLabel = isAr ? "المجموع الفرعي" : "Subtotal";
        const vatLabel = isAr ? "ضريبة القيمة المضافة (14%)" : "VAT (14%)";
        const discountLabel = isAr ? "الخصم الممنوح (5%)" : "Discount (5%)";
        const insurancePaidLabel = isAr ? "تحمل التأمين" : "Insurance Coverage";
        const netPaidLabel = isAr ? "صافي المطلوب دفعه" : "Net Payable";
        const footerMsg = isAr ? "تم صرف وتدقيق الدواء بنجاح" : "Medicine dispensed and verified successfully";
        const thankYouMsg = isAr ? "شكراً لثقتكم بنا وتمنياتنا لكم بالشفاء العاجل!" : "Thank you for your trust, wish you a speedy recovery!";

        const subtotal = invoiceData.total || 0;
        const vat = invoiceData.vat || (subtotal * 0.14);
        const discount = invoiceData.discount || (subtotal * 0.05);
        const finalNet = invoiceData.netPaid || (subtotal + vat - discount - (invoiceData.insurancePaid || 0));
        const activeBranchId = invoiceData.branch || document.getElementById("headerBranchSelect")?.value || window.activeSessionBranch || "main";
        const branchesMap = window.prescriptionBranches || {};
        const activeBranchObj = branchesMap[activeBranchId] || Object.values(branchesMap)[0] || {
            name_ar: "الفرع الرئيسي (القاهرة)",
            name_en: "Main Branch (Cairo)",
            address_ar: "القاهرة، مصر",
            address_en: "Cairo, Egypt",
            phone: "01000000000"
        };
        const branchLabel = isAr ? (activeBranchObj.name_ar || activeBranchObj.nameAr || activeBranchObj.name) : (activeBranchObj.name_en || activeBranchObj.nameEn || activeBranchObj.name);
        const branchAddress = isAr ? (activeBranchObj.address_ar || activeBranchObj.addressAr || activeBranchObj.address) : (activeBranchObj.address_en || activeBranchObj.addressEn || activeBranchObj.address);
        const branchPhone = activeBranchObj.phone || "";

        contentDiv.innerHTML = `
            <div style="text-align: center; margin-bottom: 12px; border-bottom: 2px dashed var(--primary); padding-bottom: 8px;">
                <div style="font-weight: 800; font-size: 1.1rem; color: var(--primary);">${title} - ${branchLabel}</div>
                <div style="font-size: 0.68rem; color: var(--text-muted); margin-top: 4px;">العنوان: ${branchAddress} ${branchPhone ? `| هاتف: ${branchPhone}` : ''}</div>
            </div>
            
            <div style="font-size: 0.72rem; color: var(--text-main); border-bottom: 1px dashed var(--panel-border); padding-bottom: 8px; margin-bottom: 10px; line-height: 1.7;">
                <strong>${invNumLabel}:</strong> <span style="font-family: monospace;">${invoiceData.id || ''}</span><br>
                ${invoiceData.rxId ? `<strong>${rxNumLabel}:</strong> <span style="font-family: monospace;">${invoiceData.rxId}</span><br>` : ""}
                <strong>${dateLabel}:</strong> ${invoiceData.date || ''}<br>
                <strong>${patientLabel}:</strong> ${invoiceData.patientName || ''}<br>
                <strong>${operatorLabel}:</strong> ${invoiceData.operator || ''}<br>
                <strong>${paymentMethodLabel}:</strong> ${invoiceData.paymentMethod || ''}<br>
                ${invoiceData.insuranceName ? `<strong>${isAr ? "شركة التأمين" : "Insurance"}:</strong> ${invoiceData.insuranceName}<br>` : ""}
            </div>
            
            <table style="width: 100%; border-bottom: 1px dashed var(--panel-border); padding-bottom: 8px; margin-bottom: 10px; font-size: 0.72rem; border-collapse: collapse;">
                <thead>
                    <tr style="border-bottom: 1px solid var(--panel-border);">
                        <th style="text-align: right; padding-bottom: 4px;">${itemLabel}</th>
                        <th style="text-align: center; padding-bottom: 4px; width: 15%;">${qtyLabel}</th>
                        <th style="text-align: left; padding-bottom: 4px; width: 25%;">${priceLabel}</th>
                    </tr>
                </thead>
                <tbody>
                    ${(invoiceData.items || []).map(item => `
                        <tr>
                            <td style="padding: 6px 0; text-align: right;">
                                <strong>${item.name}</strong>
                                <span style="display: block; font-size: 0.65rem; color: var(--text-muted); margin-top: 2px;">
                                    ${isAr ? 'الجرعة' : 'Dosage'}: ${item.dosage || ''}
                                </span>
                            </td>
                            <td style="padding: 6px 0; text-align: center; vertical-align: top;">${item.qty}</td>
                            <td style="padding: 6px 0; text-align: left; vertical-align: top;">${(item.price * item.qty).toFixed(2)} ${currency}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
            
            <div style="font-size: 0.72rem; line-height: 1.6; border-bottom: 1px dashed var(--panel-border); padding-bottom: 8px; margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between;">
                    <span>${subtotalLabel}:</span>
                    <span>${subtotal.toFixed(2)} ${currency}</span>
                </div>
                <div style="display: flex; justify-content: space-between; color: var(--text-muted);">
                    <span>${vatLabel}:</span>
                    <span>+${vat.toFixed(2)} ${currency}</span>
                </div>
                <div style="display: flex; justify-content: space-between; color: var(--success);">
                    <span>${discountLabel}:</span>
                    <span>-${discount.toFixed(2)} ${currency}</span>
                </div>
                ${invoiceData.insurancePaid > 0 ? `
                <div style="display: flex; justify-content: space-between; color: var(--primary);">
                    <span>${insurancePaidLabel}:</span>
                    <span>-${invoiceData.insurancePaid.toFixed(2)} ${currency}</span>
                </div>` : ""}
            </div>
            
            <div style="display: flex; justify-content: space-between; font-size: 0.82rem; font-weight: bold; margin-bottom: 12px;">
                <span style="color: var(--primary);">${netPaidLabel}:</span>
                <span style="color: var(--primary);">${finalNet.toFixed(2)} ${currency}</span>
            </div>
            
            <div style="text-align: center; font-size: 0.68rem; color: var(--text-muted); line-height: 1.5; border-top: 1px solid var(--panel-border); padding-top: 8px;">
                <i class="fas fa-check-circle" style="color: var(--success); margin-left: 4px;"></i> ${footerMsg}<br>
                <span>${thankYouMsg}</span>
            </div>
        `;
    }
    
    const modal = document.getElementById("viewInvoiceModal");
    if (modal) modal.classList.add("active");
};