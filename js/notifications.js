// ==========================================================================
// RxFlow PHARMACY - Notifications Center UI Logic (notifications.js)
// Backend calls live in WEB/notifications/scripts/notifications-ajax.blade.php
// ==========================================================================

document.addEventListener("DOMContentLoaded", function () {
    let activeFilter = "all";
    let notificationsList = [];
    let notificationCounts = { all: 0, expiry: 0, stock: 0, delivery: 0 };

    const isArabic = () => document.documentElement.lang === "ar";
    const api = window.NotificationsAjax;

    const listContainer = document.getElementById("notifPageList");
    const filterButtons = document.querySelectorAll(".filter-chip");
    const btnMarkAllRead = document.getElementById("btnMarkAllRead");
    const btnClearAllNotifs = document.getElementById("btnClearAllNotifs");

    async function loadNotifications() {
        if (!api || typeof api.fetchAll !== "function") return;
        try {
            const data = await api.fetchAll();
            if (data.success && Array.isArray(data.notifications)) {
                notificationsList = data.notifications;
                if (data.counts) {
                    notificationCounts = data.counts;
                }
                renderPageNotifications();
            }
        } catch (error) {
            console.error("Failed to fetch server notifications:", error);
            if (typeof window.showToast === "function") {
                window.showToast(
                    isArabic() ? "⚠️ تعذر تحميل الإشعارات من الخادم" : "⚠️ Failed to load notifications from server"
                );
            }
        }
    }

    function renderPageNotifications() {
        if (!listContainer) return;
        listContainer.innerHTML = "";

        updateCounts();

        const filtered =
            activeFilter === "all"
                ? notificationsList
                : notificationsList.filter((n) => n.type === activeFilter);

        if (filtered.length === 0) {
            const isAr = isArabic();
            listContainer.innerHTML = `
                <div class="empty-notif-state">
                    <i class="fas fa-bell-slash"></i>
                    <h3>${isAr ? "الصندوق فارغ" : "Inbox is empty"}</h3>
                    <p style="font-size: 0.82rem; max-width: 250px;">${
                        isAr
                            ? "لا توجد تنبيهات تطابق الفلتر المختار حالياً."
                            : "No notifications match the selected filter."
                    }</p>
                </div>
            `;
            return;
        }

        const isAr = isArabic();
        filtered.forEach((n) => {
            const row = document.createElement("div");
            row.className = `notif-row ${n.read ? "read" : "unread"}`;

            let iconClass = "fa-info-circle";
            let typeClass = "delivery";
            if (n.type === "expiry") {
                iconClass = "fa-exclamation-circle";
                typeClass = "expiry";
            } else if (n.type === "stock") {
                iconClass = "fa-arrow-down";
                typeClass = "stock";
            }

            row.innerHTML = `
                <div class="notif-icon-box ${typeClass}">
                    <i class="fas ${iconClass}"></i>
                </div>
                <div class="notif-row-content">
                    <div class="notif-row-header">
                        <div class="notif-row-title">${n.title}</div>
                        <div class="notif-row-time">
                            <i class="far fa-clock"></i>
                            <span>${n.time || (isAr ? "الآن" : "Now")}</span>
                        </div>
                    </div>
                    <div class="notif-row-text">${n.text || n.content || ""}</div>
                    <div class="notif-row-actions">
                        ${
                            !n.read
                                ? `<button class="notif-row-btn mark-read-btn-single" data-id="${n.id}">
                                    <i class="fas fa-check"></i>
                                    <span>${isAr ? "مقروء" : "Mark read"}</span>
                                   </button>`
                                : `<button class="notif-row-btn mark-unread-btn-single" style="color: var(--text-muted);" data-id="${n.id}">
                                    <i class="fas fa-envelope"></i>
                                    <span>${isAr ? "غير مقروء" : "Mark unread"}</span>
                                   </button>`
                        }
                        <button class="notif-row-btn delete-btn" data-id="${n.id}">
                            <i class="fas fa-trash-alt"></i>
                            <span>${isAr ? "حذف" : "Delete"}</span>
                        </button>
                    </div>
                </div>
            `;

            listContainer.appendChild(row);
        });
    }

    function updateCounts() {
        const cAll = document.getElementById("countAll");
        const cExpiry = document.getElementById("countExpiry");
        const cStock = document.getElementById("countStock");
        const cDelivery = document.getElementById("countDelivery");

        if (cAll) cAll.innerText = notificationCounts.all ?? notificationsList.length;
        if (cExpiry) cExpiry.innerText = notificationCounts.expiry ?? 0;
        if (cStock) cStock.innerText = notificationCounts.stock ?? 0;
        if (cDelivery) cDelivery.innerText = notificationCounts.delivery ?? 0;
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", function () {
            filterButtons.forEach((b) => b.classList.remove("active"));
            this.classList.add("active");
            activeFilter = this.getAttribute("data-filter");
            renderPageNotifications();
        });
    });

    if (btnMarkAllRead) {
        btnMarkAllRead.addEventListener("click", async function () {
            if (!api) return;
            const isAr = isArabic();
            try {
                await api.markAllRead();
                await loadNotifications();
                if (typeof window.fetchHeaderNotifications === "function") {
                    window.fetchHeaderNotifications();
                }
                if (typeof window.showToast === "function") {
                    window.showToast(isAr ? "تم تحديد الكل كمقروء" : "All notifications marked as read");
                }
            } catch (err) {
                console.error("API mark-all-read failed:", err);
                if (typeof window.showToast === "function") {
                    window.showToast(isAr ? "⚠️ حدث خطأ أثناء تحديث الإشعارات" : "⚠️ Failed to update notifications");
                }
            }
        });
    }

    if (btnClearAllNotifs) {
        btnClearAllNotifs.addEventListener("click", async function () {
            if (!api) return;
            const isAr = isArabic();
            const confirmMsg = isAr
                ? "هل أنت متأكد من رغبتك في تفريغ صندوق التنبيهات بالكامل؟"
                : "Are you sure you want to empty the notifications inbox?";

            if (!confirm(confirmMsg)) return;

            try {
                await api.clearAll();
                notificationsList = [];
                notificationCounts = { all: 0, expiry: 0, stock: 0, delivery: 0 };
                renderPageNotifications();
                if (typeof window.fetchHeaderNotifications === "function") {
                    window.fetchHeaderNotifications();
                }
                if (typeof window.showToast === "function") {
                    window.showToast(isAr ? "تم تفريغ التنبيهات بنجاح" : "Notifications cleared successfully");
                }
            } catch (err) {
                console.error("API clear-all failed:", err);
                if (typeof window.showToast === "function") {
                    window.showToast(isAr ? "⚠️ حدث خطأ أثناء تفريغ الإشعارات" : "⚠️ Failed to clear notifications");
                }
            }
        });
    }

    if (listContainer) {
        listContainer.addEventListener("click", async function (e) {
            if (!api) return;
            const btn = e.target.closest("button");
            if (!btn) return;

            const id = btn.getAttribute("data-id");
            if (!id) return;

            const isAr = isArabic();

            if (btn.classList.contains("mark-read-btn-single") || btn.classList.contains("mark-unread-btn-single")) {
                try {
                    await api.toggleRead(id);
                    await loadNotifications();
                } catch (err) {
                    console.error("API single read toggle failed:", err);
                    if (typeof window.showToast === "function") {
                        window.showToast(isAr ? "⚠️ تعذر تحديث حالة الإشعار" : "⚠️ Failed to update notification");
                    }
                }
            } else if (btn.classList.contains("delete-btn")) {
                try {
                    await api.destroy(id);
                    await loadNotifications();
                    if (typeof window.showToast === "function") {
                        window.showToast(isAr ? "تم حذف التنبيه" : "Notification deleted");
                    }
                } catch (err) {
                    console.error("API delete failed:", err);
                    if (typeof window.showToast === "function") {
                        window.showToast(isAr ? "⚠️ تعذر حذف الإشعار" : "⚠️ Failed to delete notification");
                    }
                }
            }
        });
    }

    loadNotifications();
});
