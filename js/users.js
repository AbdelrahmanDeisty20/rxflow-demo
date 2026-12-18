// ==========================================================================
// RxFlow PHARMACY - Users & Permissions Screen Logic (users.js)
// ==========================================================================

let activeUserRoleFilter = "all";

function isUsrAr() {
    return document.documentElement.lang === "ar" || window.currentSystemLang === "ar";
}

function escapeUsrHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function isCurrentUserAdmin() {
    return !window.currentUser || window.currentUser.role === "admin";
}

window.filterUserRole = function (roleKey, btnEl) {
    activeUserRoleFilter = roleKey || "all";
    document.querySelectorAll("#usrRoleFilterPills .pat-filter-pill").forEach((pill) => {
        pill.classList.remove("active");
    });
    if (btnEl) btnEl.classList.add("active");
    window.renderUsersList();
};

document.addEventListener("DOMContentLoaded", function () {
    if (typeof window.checkPagePermission === "function" && !window.checkPagePermission("users")) return;

    renderUsersList();

    // Bind Add User Form Submit with JQuery Validate
    if (typeof $ !== "undefined" && $("#addUserForm").length) {
        $("#addUserForm").validate({
            rules: {
                usrName: "required",
                usrUsername: "required",
            },
            errorElement: "span",
            errorPlacement: function (error, element) {
                error.addClass("error");
                error.insertAfter(element);
            },
            submitHandler: function (form) {
                const isAr = isUsrAr();
                if (!isCurrentUserAdmin()) {
                    window.showToast && window.showToast(isAr ? "⚠️ حظر: لا تملك الصلاحية لإضافة موظف جديد!" : "⚠️ Access denied: Admin role required!");
                    return;
                }

                const name = document.getElementById("usrName").value.trim();
                const role = document.getElementById("usrRole").value;
                const username = document.getElementById("usrUsername").value.trim().toLowerCase();

                if ((window.users || []).some((u) => String(u.username || "").toLowerCase() === username)) {
                    window.showToast && window.showToast(isAr ? "⚠️ خطأ: اسم المستخدم هذا مسجل بالفعل!" : "⚠️ Error: Username already exists!");
                    return;
                }

                const newId = (window.users || []).length + 1;
                window.users = window.users || [];
                window.users.push({
                    id: newId,
                    name: name,
                    role: role,
                    username: username,
                    status: "نشط",
                });

                window.saveState && window.saveState();
                window.showToast &&
                    window.showToast(isAr ? `تم تسجيل الموظف ${name} بنجاح!` : `Employee ${name} registered successfully!`);
                window.logActivity &&
                    window.logActivity("إضافة موظف", `تسجيل حساب جديد للموظف ${name} بصلاحية ${role}`);

                document.getElementById("userModal")?.classList.remove("active");
                form.reset();

                renderUsersList();
            },
        });
    }
});

window.renderUsersList = renderUsersList;
function renderUsersList() {
    const tbody = document.getElementById("usersTableBody");
    if (!tbody) return;

    const isAr = isUsrAr();
    const allUsers = window.users || [];
    const totalCount = allUsers.length;
    const activeCount = allUsers.filter((u) => u.status === "نشط").length;
    const suspendedCount = totalCount - activeCount;

    const totalEl = document.getElementById("usrTotalCount");
    const activeEl = document.getElementById("usrActiveCount");
    const suspEl = document.getElementById("usrSuspendedCount");
    if (totalEl) totalEl.innerText = String(totalCount);
    if (activeEl) activeEl.innerText = String(activeCount);
    if (suspEl) suspEl.innerText = String(suspendedCount);

    const query = (document.getElementById("userSearchInput")?.value || "").trim().toLowerCase();
    const filtered = allUsers.filter((u) => {
        const matchesRole = activeUserRoleFilter === "all" || u.role === activeUserRoleFilter;
        const hay = `${u.name || ""} ${u.username || ""} ${u.role || ""}`.toLowerCase();
        const matchesSearch = !query || hay.includes(query);
        return matchesRole && matchesSearch;
    });

    tbody.innerHTML = "";
    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">${isAr ? "لا يوجد موظفون مطابقون للبحث." : "No matching staff accounts found."}</td></tr>`;
    } else {
        const currentUserId = window.currentUser ? window.currentUser.id : null;
        filtered.forEach((u) => {
            const isSelf = currentUserId !== null && u.id === currentUserId;
            const tr = document.createElement("tr");

            const roleText =
                u.role === "admin"
                    ? isAr ? "مدير عام" : "Admin"
                    : u.role === "pharmacist"
                      ? isAr ? "صيدلي مناوب" : "Duty Pharmacist"
                      : isAr ? "كاشير مساعد" : "Assistant Cashier";

            const isActive = u.status === "نشط";
            const statusClass = isActive ? "success" : "danger";
            const statusText = isActive ? (isAr ? "نشط" : "Active") : isAr ? "موقوف" : "Suspended";
            const firstChar = Array.from(u.name || "U")[0] || "U";
            const actionLabel = isActive ? (isAr ? "إيقاف" : "Suspend") : isAr ? "تفعيل" : "Activate";

            tr.innerHTML = `
                <td>
                    <div style="display: flex; align-items: center; gap: 9px;">
                        <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--primary-glow); color: var(--primary); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.82rem; flex-shrink: 0;">
                            ${escapeUsrHtml(firstChar)}
                        </div>
                        <strong>${escapeUsrHtml(u.name)}</strong>
                    </div>
                </td>
                <td><span style="font-family: var(--font-en); color: var(--text-muted);">@${escapeUsrHtml(u.username)}</span></td>
                <td>
                    <span class="badge-custom ${u.role === "admin" ? "danger" : "info"}">${roleText}</span>
                </td>
                <td>
                    <span class="badge-custom ${statusClass}">${statusText}</span>
                </td>
                <td>
                    <button type="button" class="btn-secondary" style="padding: 4px 10px; font-size: 0.74rem; ${isSelf ? "opacity: 0.45; cursor: not-allowed;" : isActive ? "color: var(--danger); border-color: var(--danger-border);" : "color: var(--success); border-color: var(--success-border);"}" ${isSelf ? "disabled" : ""} onclick="toggleUserStatus(${u.id})">
                        <i class="fas ${isActive ? "fa-user-slash" : "fa-user-check"}"></i> ${actionLabel}
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    const overlay = document.getElementById("securityLockOverlay");
    if (overlay) {
        if (isCurrentUserAdmin()) {
            overlay.style.display = "none";
            syncPermissionsUI();
        } else {
            overlay.style.display = "flex";
        }
    }
}

window.toggleUserStatus = function (userId) {
    const isAr = isUsrAr();
    if (!isCurrentUserAdmin()) {
        window.showToast && window.showToast(isAr ? "⚠️ حظر: لا تملك الصلاحية لتعديل حسابات الطاقم!" : "⚠️ Access denied: Cannot modify staff accounts!");
        return;
    }

    const u = (window.users || []).find((usr) => usr.id === userId);
    if (u) {
        u.status = u.status === "نشط" ? "موقوف" : "نشط";
        window.saveState && window.saveState();

        const statusLbl = u.status === "نشط" ? (isAr ? "نشط" : "Active") : isAr ? "موقوف" : "Suspended";
        window.showToast &&
            window.showToast(
                isAr ? `تم تغيير حالة حساب الموظف ${u.name} إلى: ${statusLbl}` : `Account status for ${u.name} updated to: ${statusLbl}`
            );
        window.logActivity && window.logActivity("تعديل حساب موظف", `تم تعديل حالة حساب الموظف ${u.name} إلى ${u.status}`);
        renderUsersList();
    }
};

window.updatePermissionState = function (role, tabId, action) {
    if (!isCurrentUserAdmin()) return;
    const isAr = isUsrAr();
    const checkbox = document.getElementById(`perm_${role}_${tabId}_${action}`);
    if (checkbox) {
        window.rolePermissions = window.rolePermissions || {};
        if (!window.rolePermissions[role]) window.rolePermissions[role] = {};
        if (!window.rolePermissions[role][tabId]) {
            window.rolePermissions[role][tabId] = { view: false, add: false, edit: false, delete: false };
        }

        window.rolePermissions[role][tabId][action] = checkbox.checked;
        window.saveState && window.saveState();

        const actionText = isAr
            ? action === "view" ? "عرض" : action === "add" ? "إضافة" : action === "edit" ? "تعديل" : "حذف"
            : action.toUpperCase();
        const tabsMapAr = {
            dashboard: "الرئيسية",
            inventory: "المخزن",
            pos: "الـ POS",
            delivery: "الدليفري",
            shifts: "الوردية",
            reports: "التقارير",
            prescriptions: "الروشتات",
        };
        const tabText = isAr ? tabsMapAr[tabId] || tabId : tabId;
        const roleText = isAr ? (role === "pharmacist" ? "صيدلي" : "كاشير") : role;

        window.showToast &&
            window.showToast(
                isAr
                    ? `تم تعديل صلاحية (${actionText}) لقسم (${tabText}) للفئة (${roleText})`
                    : `Updated (${actionText}) permission on ${tabText} for ${roleText}`
            );
        window.logActivity &&
            window.logActivity(
                "تحديث صلاحية",
                `تعديل إذن (${actionText}) لقسم ${tabText} لمجموعة ${roleText} إلى ${checkbox.checked ? "مسموح" : "محظور"}`
            );
    }
};

window.syncPermissionsUI = function () {
    const roles = ["pharmacist", "cashier"];
    const tabs = ["dashboard", "pos", "inventory", "delivery", "shifts", "reports", "prescriptions"];
    const actions = ["view", "add", "edit", "delete"];

    roles.forEach((role) => {
        tabs.forEach((tab) => {
            actions.forEach((action) => {
                const checkbox = document.getElementById(`perm_${role}_${tab}_${action}`);
                if (checkbox && window.rolePermissions?.[role]?.[tab]) {
                    checkbox.checked = !!window.rolePermissions[role][tab][action];
                }
            });
        });
    });
};

window.showAddUserModal = function () {
    const isAr = isUsrAr();
    if (!isCurrentUserAdmin()) {
        window.showToast && window.showToast(isAr ? "⚠️ حظر: لا تملك الصلاحية لإضافة موظف جديد!" : "⚠️ Access denied!");
        return;
    }
    if (typeof $ !== "undefined" && $("#addUserForm").length) {
        const validator = $("#addUserForm").validate();
        validator.resetForm();
        $("#addUserForm").find(".error").removeClass("error");
    }
    document.getElementById("userModal")?.classList.add("active");
};

window.closeModal = function (id) {
    document.getElementById(id)?.classList.remove("active");
};
