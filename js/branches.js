// ==========================================================================
// RxFlow PHARMACY - Branches & Attendance Screen Logic (js/branches.js)
// ==========================================================================

document.addEventListener("DOMContentLoaded", function() {
    // Check permission
    if (typeof window.checkPagePermission === 'function' && !window.checkPagePermission("dashboard")) return;

    // Initialize mock database entries if empty
    window.prescriptions = window.prescriptions || [];
    initializeAttendanceLogs();
    
    // Render everything
    renderBranchCards();
    renderPrescriptionsBranchTable();
    renderAttendanceTable();
    updateClockButtons();

    // Bind Branch Form with JQuery Validate
    if ($("#branchForm").length) {
        $("#branchForm").validate({
            rules: {
                name_ar: "required",
                name_en: "required",
                address_ar: "required",
                address_en: "required",
                phone: "required",
                manager: "required"
            },
            errorElement: 'span',
            errorPlacement: function (error, element) {
                error.addClass('error');
                error.insertAfter(element);
            },
            submitHandler: function (form) {
                window.saveBranch();
            }
        });
    }
});

// 1. Initialize Mock Attendance Log
function initializeAttendanceLogs() {
    let attendance = JSON.parse(localStorage.getItem("attendanceLogs"));
    if (!attendance) {
        attendance = [
            {
                name: "د. أحمد كمال",
                role: "admin",
                branch: "main",
                clockIn: "-",
                clockOut: "-",
                status: "absent",
                statusLabel: "غائب"
            },
            {
                name: "د. سارة أحمد",
                role: "pharmacist",
                branch: "giza",
                clockIn: "08:52 AM",
                clockOut: "-",
                status: "present",
                statusLabel: "حاضر"
            },
            {
                name: "خالد محمود",
                role: "cashier",
                branch: "main",
                clockIn: "09:15 AM",
                clockOut: "-",
                status: "late",
                statusLabel: "متأخر"
            },
            {
                name: "كريم جلال",
                role: "pharmacist",
                branch: "alex",
                clockIn: "-",
                clockOut: "-",
                status: "absent",
                statusLabel: "غائب"
            }
        ];
        localStorage.setItem("attendanceLogs", JSON.stringify(attendance));
    }
}

// 2. Render Branch Cards statistics (Prescriptions & Sales counts)
function renderBranchCards() {
    window.prescriptions = window.prescriptions || [];
    const salesHistory = window.salesHistory || [];
    const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
    const container = document.getElementById("branchCardsContainer");
    if (!container) return;
    container.innerHTML = "";

    window.branches.forEach(branch => {
        // Count prescriptions per branch
        const rxCount = window.prescriptions.filter(rx => (rx.branch || 'main') === branch.id).length;
        
        // Sum sales today per branch
        let salesSum = 0;
        salesHistory.forEach(sale => {
            if ((sale.branch || 'main') === branch.id) {
                salesSum += sale.customerPays || 0;
            }
        });

        const card = document.createElement("div");
        card.className = "widget-card";
        card.style.gridColumn = "span 4";
        
        const badgeClass = branch.status === 'active' ? 'success' : 'warning';
        const name = isAr ? branch.nameAr : branch.nameEn;
        const address = isAr ? branch.addressAr : branch.addressEn;
        const statusText = isAr ? (branch.status === 'active' ? 'نشط' : 'مغلق مؤقتاً') : (branch.status === 'active' ? 'Active' : 'Temporarily Closed');

        card.innerHTML = `
            <div class="card-header" style="border-bottom: none; padding-bottom: 0;">
                <span class="card-title" style="font-size: 1.05rem; font-weight: 800;">
                    <i class="fas fa-location-dot" style="color: ${branch.id === 'main' ? 'var(--primary)' : branch.id === 'giza' ? 'var(--secondary)' : 'var(--success)'};"></i> ${name}
                </span>
                <span class="badge-custom ${badgeClass}">${statusText}</span>
            </div>
            <div style="padding: 1.25rem; display: flex; flex-direction: column; gap: 12px;">
                <div style="background: var(--bg-app); border: 1px solid var(--panel-border); padding: 12px; border-radius: 10px; display: flex; flex-direction: column; gap: 8px; font-size: 0.82rem;">
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: var(--text-muted);">${isAr ? 'عدد الروشتات المعينة:' : 'Assigned Prescriptions:'}</span>
                        <strong style="color: var(--text-main);">${rxCount} ${isAr ? 'روشتة' : 'Prescription(s)'}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: var(--text-muted);">${isAr ? 'مبيعات الوردية اليوم:' : 'Sales Today:'}</span>
                        <strong style="color: var(--success);">${window.formatCurrency(salesSum)}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: var(--text-muted);">${isAr ? 'مدير الفرع المسجل:' : 'Branch Manager:'}</span>
                        <strong style="color: var(--text-main);">${branch.manager}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; border-top: 1px dashed var(--panel-border); padding-top: 6px; margin-top: 2px;">
                        <span style="color: var(--text-muted);">${isAr ? 'العنوان:' : 'Address:'}</span>
                        <strong style="color: var(--text-main); font-size: 0.75rem;">${address}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: var(--text-muted);">${isAr ? 'الهاتف:' : 'Phone:'}</span>
                        <strong style="color: var(--text-main); font-family: var(--font-en);">${branch.phone}</strong>
                    </div>
                </div>
                
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
                    <button class="btn-primary" style="padding: 6px 12px; font-size: 0.75rem; background: var(--primary-glow); color: var(--primary); border: 1px solid rgba(124, 58, 237, 0.2);" onclick="window.openEditBranchModal('${branch.id}')">
                        <i class="fas fa-edit"></i> ${isAr ? 'تعديل البيانات' : 'Edit Details'}
                    </button>
                    
                    <button class="qty-btn" style="width: auto; padding: 6px 10px; font-size: 0.72rem; display: ${branch.id === 'main' ? 'none' : 'inline-block'};" onclick="window.deleteBranch('${branch.id}')">
                        <i class="fas fa-trash-alt" style="color: var(--danger);"></i>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// 3. Render Prescriptions to Branch Allocation Table
function renderPrescriptionsBranchTable() {
    const tbody = document.getElementById("prescriptionsBranchTableBody");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    window.prescriptions = window.prescriptions || [];
    const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
    
    if (window.prescriptions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 20px;">${isAr ? 'لا توجد روشتات مسجلة حالياً لتوجيهها.' : 'No prescriptions registered to allocate.'}</td></tr>`;
        return;
    }
    
    window.prescriptions.forEach(rx => {
        const branchVal = rx.branch || 'main';
        const tr = document.createElement("tr");
        
        const rxBranchObj = window.branches.find(b => b.id === branchVal) || window.branches[0];
        const currentBranchLabel = isAr ? rxBranchObj.nameAr : rxBranchObj.nameEn;
        
        tr.innerHTML = `
            <td><strong style="font-family: monospace; color: var(--primary);">${rx.id}</strong></td>
            <td><strong>${rx.patient}</strong></td>
            <td><span class="badge-custom info" style="font-size: 0.72rem; padding: 2px 6px;">${currentBranchLabel}</span></td>
            <td>
                <select onchange="changePrescriptionBranch('${rx.id}', this.value)" class="form-control" style="padding: 4px 8px; font-size: 0.75rem; height: auto;">
                    ${window.branches.map(b => `<option value="${b.id}" ${branchVal === b.id ? 'selected' : ''}>${isAr ? b.nameAr : b.nameEn}</option>`).join("")}
                </select>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// 4. Allocate Prescription to Another Branch
window.changePrescriptionBranch = function(rxId, branchVal) {
    window.prescriptions = window.prescriptions || [];
    const rx = window.prescriptions.find(r => r.id === rxId);
    if (rx) {
        rx.branch = branchVal;
        window.saveState();
        const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
        
        const rxBranchObj = window.branches.find(b => b.id === branchVal) || window.branches[0];
        const branchText = isAr ? rxBranchObj.nameAr : rxBranchObj.nameEn;
        window.showToast(isAr ? `✅ تم توجيه الروشتة ${rxId} إلى ${branchText}` : `✅ Prescription ${rxId} routed to ${branchText}`);
        window.logActivity("توجيه روشتة", `تم تحويل الروشتة ${rxId} إلى ${branchText}`);
        
        renderBranchCards();
        renderPrescriptionsBranchTable();
    }
};

// 5. Render Attendance Log Table
function renderAttendanceTable() {
    const tbody = document.getElementById("attendanceTableBody");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    const logs = JSON.parse(localStorage.getItem("attendanceLogs")) || [];
    const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
    
    logs.forEach(log => {
        let badgeClass = "danger";
        if (log.status === "present") badgeClass = "success";
        else if (log.status === "late") badgeClass = "warning";
        
        const branchObj = window.branches.find(b => b.id === log.branch) || window.branches[0];
        const branchLabel = isAr ? branchObj.nameAr : branchObj.nameEn;
        
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${log.name}</strong></td>
            <td><span class="badge-custom info" style="font-size: 0.72rem; padding: 2px 6px;">${branchLabel}</span></td>
            <td style="font-family: var(--font-en); font-size: 0.78rem;">${log.clockIn}</td>
            <td style="font-family: var(--font-en); font-size: 0.78rem;">${log.clockOut}</td>
            <td><span class="badge-custom ${badgeClass}" style="font-size: 0.72rem; padding: 2px 6px;">${log.statusLabel}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// Add / Edit / Delete Branch operations
window.openAddBranchModal = function() {
    const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
    document.getElementById("branchModalTitle").innerHTML = `<i class="fas fa-store"></i> ${isAr ? 'إضافة فرع جديد' : 'Add New Branch'}`;
    
    if ($("#branchForm").length) {
        const validator = $("#branchForm").validate();
        validator.resetForm();
        $("#branchForm").find('.error').removeClass('error');
    }

    document.getElementById("modalBranchId").value = "";
    document.getElementById("modalBranchNameAr").value = "";
    document.getElementById("modalBranchNameEn").value = "";
    document.getElementById("modalBranchAddressAr").value = "";
    document.getElementById("modalBranchAddressEn").value = "";
    document.getElementById("modalBranchPhone").value = "";
    document.getElementById("modalBranchManager").value = "";
    document.getElementById("modalBranchStatus").value = "active";
    
    document.getElementById("branchModal").classList.add("active");
};

window.openEditBranchModal = function(branchId) {
    const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
    const branch = window.branches.find(b => b.id === branchId);
    if (!branch) return;

    document.getElementById("branchModalTitle").innerHTML = `<i class="fas fa-edit"></i> ${isAr ? 'تعديل بيانات الفرع' : 'Edit Branch Details'}`;
    
    if ($("#branchForm").length) {
        const validator = $("#branchForm").validate();
        validator.resetForm();
        $("#branchForm").find('.error').removeClass('error');
    }

    document.getElementById("modalBranchId").value = branch.id;
    document.getElementById("modalBranchNameAr").value = branch.nameAr || "";
    document.getElementById("modalBranchNameEn").value = branch.nameEn || "";
    document.getElementById("modalBranchAddressAr").value = branch.addressAr || "";
    document.getElementById("modalBranchAddressEn").value = branch.addressEn || "";
    document.getElementById("modalBranchPhone").value = branch.phone || "";
    document.getElementById("modalBranchManager").value = branch.manager || "";
    document.getElementById("modalBranchStatus").value = branch.status || "active";
    
    document.getElementById("branchModal").classList.add("active");
};

window.saveBranch = function() {
    const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
    const branchId = document.getElementById("modalBranchId").value;
    const nameAr = document.getElementById("modalBranchNameAr").value.trim();
    const nameEn = document.getElementById("modalBranchNameEn").value.trim();
    const addressAr = document.getElementById("modalBranchAddressAr").value.trim();
    const addressEn = document.getElementById("modalBranchAddressEn").value.trim();
    const phone = document.getElementById("modalBranchPhone").value.trim();
    const manager = document.getElementById("modalBranchManager").value.trim();
    const status = document.getElementById("modalBranchStatus").value;

    if (branchId) {
        // Edit mode
        const branchIndex = window.branches.findIndex(b => b.id === branchId);
        if (branchIndex > -1) {
            window.branches[branchIndex] = {
                ...window.branches[branchIndex],
                nameAr,
                nameEn,
                addressAr,
                addressEn,
                phone,
                manager,
                status,
                statusLabel: status === 'active' ? (isAr ? 'نشط' : 'Active') : (isAr ? 'مغلق مؤقتاً' : 'Temporarily Closed')
            };
            window.showToast(isAr ? "✅ تم تحديث بيانات الفرع بنجاح!" : "✅ Branch details updated successfully!");
        }
    } else {
        // Create mode
        const newId = nameEn.toLowerCase().replace(/[^a-z0-9]/g, "-") || "branch-" + Date.now();
        const newBranch = {
            id: newId,
            nameAr,
            nameEn,
            addressAr,
            addressEn,
            phone,
            manager,
            status,
            statusLabel: status === 'active' ? (isAr ? 'نشط' : 'Active') : (isAr ? 'مغلق مؤقتاً' : 'Temporarily Closed')
        };
        window.branches.push(newBranch);
        window.showToast(isAr ? "✅ تم إضافة الفرع الجديد بنجاح!" : "✅ New branch added successfully!");
    }

    window.saveState();
    
    // Refresh page data
    renderBranchCards();
    renderPrescriptionsBranchTable();
    renderAttendanceTable();
    window.closeModal("branchModal");
};

window.deleteBranch = function(branchId) {
    if (branchId === 'main') return; // Cannot delete main branch
    const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
    if (confirm(isAr ? "هل أنت متأكد من رغبتك في حذف هذا الفرع نهائياً؟" : "Are you sure you want to delete this branch permanently?")) {
        window.branches = window.branches.filter(b => b.id !== branchId);
        window.saveState();
        window.showToast(isAr ? "🗑️ تم حذف الفرع بنجاح!" : "🗑️ Branch deleted successfully!");
        
        renderBranchCards();
        renderPrescriptionsBranchTable();
        renderAttendanceTable();
    }
};

// 6. Clock In & Out buttons update
function updateClockButtons() {
    const logs = JSON.parse(localStorage.getItem("attendanceLogs")) || [];
    const currentUserLog = logs.find(l => l.name === "د. أحمد كمال");
    const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
    
    const statusTextEl = document.getElementById("userShiftStatus");
    const btnClockIn = document.querySelector("#shiftClockBtnWrapper button:first-child");
    const btnClockOut = document.getElementById("btnClockOut");
    
    if (!currentUserLog) return;
    
    if (currentUserLog.status === "present" || currentUserLog.status === "late") {
        statusTextEl.innerHTML = isAr ? `مرحباً د. أحمد كمال | 🟢 تم تسجيل حضورك اليوم في تمام: <strong>${currentUserLog.clockIn}</strong>` : `Welcome Dr. Ahmad Kamal | 🟢 Clocked-in today at: <strong>${currentUserLog.clockIn}</strong>`;
        
        btnClockIn.style.opacity = "0.6";
        btnClockIn.style.cursor = "not-allowed";
        btnClockIn.disabled = true;
        
        btnClockOut.style.opacity = "1";
        btnClockOut.style.cursor = "pointer";
        btnClockOut.disabled = false;
    } else if (currentUserLog.status === "clocked_out") {
        statusTextEl.innerHTML = isAr ? `مرحباً د. أحمد كمال | 🔴 تم تسجيل انصرافك اليوم في تمام: <strong>${currentUserLog.clockOut}</strong>. شكراً لجهودكم!` : `Welcome Dr. Ahmad Kamal | 🔴 Clocked-out today at: <strong>${currentUserLog.clockOut}</strong>. Thank you!`;
        
        btnClockIn.style.opacity = "0.6";
        btnClockIn.style.cursor = "not-allowed";
        btnClockIn.disabled = true;
        
        btnClockOut.style.opacity = "0.6";
        btnClockOut.style.cursor = "not-allowed";
        btnClockOut.disabled = true;
    } else {
        statusTextEl.innerText = isAr ? "مرحباً د. أحمد كمال (مدير النظام) | لم يتم تسجيل الحضور اليوم بعد." : "Welcome Dr. Ahmad Kamal (Admin) | Clock-in status not logged yet today.";
        
        btnClockIn.style.opacity = "1";
        btnClockIn.style.cursor = "pointer";
        btnClockIn.disabled = false;
        
        btnClockOut.style.opacity = "0.6";
        btnClockOut.style.cursor = "not-allowed";
        btnClockOut.disabled = true;
    }
}

// 7. Clock In Action
window.clockInCurrentUser = function() {
    const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
    const logs = JSON.parse(localStorage.getItem("attendanceLogs")) || [];
    const currentUserLog = logs.find(l => l.name === "د. أحمد كمال");
    
    if (currentUserLog) {
        const now = new Date();
        let timeStr = now.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit', hour12: true });
        
        // Late checker: after 09:00 AM
        const hour = now.getHours();
        const minute = now.getMinutes();
        
        currentUserLog.clockIn = timeStr;
        currentUserLog.branch = window.currentBranch;
        if (hour > 9 || (hour === 9 && minute > 0)) {
            currentUserLog.status = "late";
            currentUserLog.statusLabel = isAr ? "متأخر" : "Late";
        } else {
            currentUserLog.status = "present";
            currentUserLog.statusLabel = isAr ? "حاضر" : "Present";
        }
        
        localStorage.setItem("attendanceLogs", JSON.stringify(logs));
        window.showToast(isAr ? "🟢 تم تسجيل حضورك بنجاح! طاب يومك عملك." : "🟢 Clocked-in successfully! Have a great shift.");
        window.logActivity("تسجيل حضور", `تسجيل حضور الموظف د. أحمد كمال في تمام ${timeStr}`);
        
        renderAttendanceTable();
        updateClockButtons();
    }
};

// 8. Clock Out Action
window.clockOutCurrentUser = function() {
    const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
    const logs = JSON.parse(localStorage.getItem("attendanceLogs")) || [];
    const currentUserLog = logs.find(l => l.name === "د. أحمد كمال");
    
    if (currentUserLog) {
        const now = new Date();
        let timeStr = now.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit', hour12: true });
        
        currentUserLog.clockOut = timeStr;
        currentUserLog.status = "clocked_out";
        currentUserLog.statusLabel = isAr ? "مغادر" : "Clocked Out";
        
        localStorage.setItem("attendanceLogs", JSON.stringify(logs));
        window.showToast(isAr ? "🔴 تم تسجيل انصرافك بنجاح! شكراً لك." : "🔴 Clocked-out successfully! Thank you.");
        window.logActivity("تسجيل انصراف", `تسجيل انصراف الموظف د. أحمد كمال في تمام ${timeStr}`);
        
        renderAttendanceTable();
        updateClockButtons();
    }
};

// 9. Reset Logs to default
window.resetAttendanceLog = function() {
    localStorage.removeItem("attendanceLogs");
    initializeAttendanceLogs();
    renderAttendanceTable();
    updateClockButtons();
    const isAr = (document.documentElement.lang === 'ar' || localStorage.getItem("lang") === 'ar');
    window.showToast(isAr ? "🔄 تم إعادة تهيئة سجل الحضور والانصراف!" : "🔄 Attendance log reinitialized!");
};
