// RxFlow PHARMACY - Messages & Notification Center JS (messages.js)

let activeChannelFilter = "all";
let activeInspectMsgId = null;

function isMsgAr() {
    return document.documentElement.lang === "ar" || window.currentSystemLang === "ar";
}

function escapeMsgHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

window.openComposeMessageModal = function () {
    const modal = document.getElementById("composeMessageModal");
    if (modal) modal.classList.add("active");
};

window.closeComposeMessageModal = function () {
    const modal = document.getElementById("composeMessageModal");
    if (modal) modal.classList.remove("active");
};

window.filterMessageChannel = function (channel, btnEl) {
    activeChannelFilter = channel || "all";
    document.querySelectorAll("#msgChannelFilters .msg-filter-pill").forEach((pill) => {
        if (pill.hasAttribute("data-channel")) {
            pill.classList.remove("active");
        }
    });
    if (btnEl) {
        btnEl.classList.add("active");
    } else {
        const match = document.querySelector(`#msgChannelFilters .msg-filter-pill[data-channel="${activeChannelFilter}"]`);
        if (match) match.classList.add("active");
    }
    window.renderMessageHistoryTable();
};

document.addEventListener("DOMContentLoaded", function () {
    // Check permission
    if (typeof window.checkPagePermission === "function" && !window.checkPagePermission("users")) return;

    // Legacy hooks (guarded safely since Top-Nav layout is rendered via Blade)
    if (typeof window.renderSidebar === "function") window.renderSidebar("messages");
    if (typeof window.renderHeader === "function") window.renderHeader("messages");

    // Initialize sent messages store
    if (!localStorage.getItem("sentMessagesHistory")) {
        const demoSent = [
            {
                id: 1,
                recipientName: "عبد الرحمن محمود علي",
                recipientPhone: "01099887766",
                recipientType: "patient",
                channel: "whatsapp",
                dateTime: new Date(Date.now() - 3600000 * 24).toISOString().replace("T", " ").substring(0, 16),
                content: "تذكير بسداد المديونية: العميل المحترم عبد الرحمن محمود علي، يرجى التكرم بزيارة الصيدلية أو سداد المديونية المستحقة على حسابكم بقيمة 0.50 ج.م في أقرب وقت. شاكرين لتعاونكم.",
                status: "sent",
            },
            {
                id: 2,
                recipientName: "د. سارة أحمد",
                recipientPhone: "01233445566",
                recipientType: "employee",
                channel: "sms",
                dateTime: new Date(Date.now() - 3600000 * 4).toISOString().replace("T", " ").substring(0, 16),
                content: "طلب اجتماع: الزميل د. سارة أحمد، يرجى التكرم بحضور اجتماع إدارة الصيدلية اليوم لمناقشة تسوية الورديات وسير العمل.",
                status: "sent",
            },
        ];
        localStorage.setItem("sentMessagesHistory", JSON.stringify(demoSent));
    }
    window.sentMessagesHistory = JSON.parse(localStorage.getItem("sentMessagesHistory")) || [];

    // Populate UI dropdowns
    handleRecipientTypeChange();

    // Check URL parameters for redirection preselection (e.g., from /patients)
    const urlParams = new URLSearchParams(window.location.search);
    const preType = urlParams.get("type");
    const preId = urlParams.get("id");
    if (preType) {
        const typeEl = document.getElementById("recipientType");
        if (typeEl) {
            typeEl.value = preType;
            handleRecipientTypeChange();
        }
        const selectEl = document.getElementById("recipientSelect");
        if (preId && selectEl) {
            selectEl.value = preId;
            applyMessageTemplate();
        }
        window.openComposeMessageModal();
    }

    renderMessageHistoryTable();
    updateMessageStats();

    // Bind form submit
    const sendMessageForm = document.getElementById("sendMessageForm");
    if (sendMessageForm) {
        sendMessageForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const isAr = isMsgAr();

            let recipientName = "";
            let recipientPhone = "";
            const recipientType = document.getElementById("recipientType").value;
            const channel = document.querySelector('input[name="messageChannel"]:checked')?.value || "whatsapp";
            const content = document.getElementById("messageContent").value.trim();

            if (recipientType === "custom") {
                recipientPhone = document.getElementById("customPhone").value.trim();
                recipientName = (isAr ? "رقم مخصص: " : "Custom: ") + recipientPhone;
                if (!recipientPhone) {
                    window.showToast && window.showToast(isAr ? "⚠️ يرجى إدخال رقم الهاتف المخصص!" : "⚠️ Please enter custom phone number!");
                    return;
                }
            } else {
                const select = document.getElementById("recipientSelect");
                const selectedOpt = select && select.options[select.selectedIndex];
                recipientName = selectedOpt ? selectedOpt.text : (isAr ? "مستلم" : "Recipient");
                recipientPhone = (selectedOpt && selectedOpt.getAttribute("data-phone")) || "01000000000";
            }

            const newId =
                window.sentMessagesHistory.length > 0
                    ? Math.max(...window.sentMessagesHistory.map((m) => Number(m.id || 0))) + 1
                    : 1;

            const newMessage = {
                id: newId,
                recipientName: recipientName,
                recipientPhone: recipientPhone,
                recipientType: recipientType,
                channel: channel,
                dateTime: new Date().toISOString().replace("T", " ").substring(0, 16),
                content: content,
                status: "sent",
            };

            window.sentMessagesHistory.push(newMessage);
            localStorage.setItem("sentMessagesHistory", JSON.stringify(window.sentMessagesHistory));

            if (typeof window.logActivity === "function") {
                window.logActivity(
                    "إرسال تنبيه",
                    `تم إرسال رسالة ${channel === "whatsapp" ? "واتساب" : "SMS"} إلى ${recipientName}: ${content.substring(0, 45)}...`
                );
            }

            window.showToast &&
                window.showToast(
                    isAr
                        ? `✅ تم إرسال الرسالة بنجاح عبر قناة ${channel.toUpperCase()}`
                        : `✅ Message sent via ${channel.toUpperCase()} successfully`
                );

            document.getElementById("messageContent").value = "";
            document.getElementById("messageTemplate").value = "custom";
            window.closeComposeMessageModal();

            activeInspectMsgId = newId;
            renderMessageHistoryTable();
            updateMessageStats();
            window.inspectMessage(newId);
        });
    }
});

// Templates Database
const templates = {
    employee: [
        { id: "custom", name: "-- رسالة فارغة --", nameEn: "-- Blank Message --", text: "" },
        {
            id: "late_alert",
            name: "تنبيه تأخير حضور",
            nameEn: "Late Attendance Alert",
            text: "تنبيه تأخير: الزميل {name}، لقد سجل النظام تأخرك اليوم عن موعد الحضور الرسمي للوردية. يرجى الالتزام بمواعيد العمل بالصيدلية.",
        },
        {
            id: "deduction_alert",
            name: "تسجيل خصم مالي من الراتب",
            nameEn: "Payroll Deduction Notice",
            text: "تنبيه خصم: الزميل {name}، نود إحاطتك علماً بأنه قد تم تسجيل خصم مالي من راتبك بقيمة {value} ج.م بسبب مخالفة لوائح العمل بالصيدلية.",
        },
        {
            id: "inventory_alert",
            name: "تقرير الجرد السنوي",
            nameEn: "Annual Inventory Notice",
            text: "إعلان الجرد: الزميل {name}، تم الانتهاء من تقرير الجرد السنوي لصيدلية RxFlow بنجاح. يمكنك مراجعة تقرير المخزون والنواقص في مركز الملفات.",
        },
        {
            id: "meeting_alert",
            name: "طلب اجتماع إدارة عاجل",
            nameEn: "Urgent Management Meeting",
            text: "طلب اجتماع: الزميل {name}، يرجى التكرم بحضور اجتماع إدارة الصيدلية اليوم لمناقشة تسوية الورديات وسير العمل.",
        },
    ],
    patient: [
        { id: "custom", name: "-- رسالة فارغة --", nameEn: "-- Blank Message --", text: "" },
        {
            id: "debt_reminder",
            name: "تذكير بسداد المديونية الآجلة",
            nameEn: "Credit Balance Reminder",
            text: "تذكير بسداد المديونية: العميل المحترم {name}، يرجى التكرم بزيارة الصيدلية أو سداد المديونية المستحقة على حسابكم بقيمة {value} ج.م في أقرب وقت. شاكرين لتعاونكم.",
        },
        {
            id: "prescription_ready",
            name: "طلبك الدوائي جاهز للاستلام",
            nameEn: "Prescription Ready Notice",
            text: "طلبك الدوائي جاهز: العميل المحترم {name}، نود إعلامكم بأن الروشتة والأدوية الخاصة بكم جاهزة الآن للاستلام من الصيدلية أو التوصيل للدليفري.",
        },
    ],
    custom: [{ id: "custom", name: "-- رسالة فارغة --", nameEn: "-- Blank Message --", text: "" }],
};

// Handle changing recipient type (Employee vs Patient vs Custom)
window.handleRecipientTypeChange = function () {
    const isAr = isMsgAr();
    const type = document.getElementById("recipientType").value;
    const recipientListGroup = document.getElementById("recipientListGroup");
    const customPhoneGroup = document.getElementById("customPhoneGroup");
    const select = document.getElementById("recipientSelect");
    const label = document.getElementById("recipientSelectLabel");

    if (type === "custom") {
        recipientListGroup.style.display = "none";
        customPhoneGroup.style.display = "block";
    } else {
        recipientListGroup.style.display = "block";
        customPhoneGroup.style.display = "none";

        select.innerHTML = "";
        if (type === "employee") {
            label.innerText = isAr ? "الموظف المستهدف" : "Target Staff Member";
            (window.users || []).forEach((u) => {
                const roleLabel =
                    u.role === "admin"
                        ? isAr ? "مدير" : "Admin"
                        : u.role === "pharmacist"
                          ? isAr ? "صيدلي" : "Pharmacist"
                          : isAr ? "كاشير" : "Cashier";
                select.innerHTML += `<option value="${u.id}" data-phone="${u.phone || "01012345678"}">${escapeMsgHtml(u.name)} (${roleLabel})</option>`;
            });
        } else if (type === "patient") {
            label.innerText = isAr ? "المريض المستهدف" : "Target Patient";
            (window.patients || []).forEach((p) => {
                const debt = (p.history || []).reduce(
                    (acc, h) => acc + (h.type === "invoice" ? h.amount : h.type === "payment" ? -h.amount : 0),
                    Number(p.debt || 0)
                );
                select.innerHTML += `<option value="${p.id}" data-phone="${p.phone || ""}" data-debt="${debt}">${escapeMsgHtml(p.name)} (${isAr ? "المديونية" : "Debt"}: ${debt.toFixed(2)} ${isAr ? "ج.م" : "EGP"})</option>`;
            });
        }
    }

    const templateSelect = document.getElementById("messageTemplate");
    templateSelect.innerHTML = "";
    templates[type].forEach((t) => {
        templateSelect.innerHTML += `<option value="${t.id}">${escapeMsgHtml(isAr ? t.name : t.nameEn)}</option>`;
    });

    applyMessageTemplate();
};

// Auto-fill template placeholders
window.applyMessageTemplate = function () {
    const type = document.getElementById("recipientType").value;
    const templateId = document.getElementById("messageTemplate").value;
    const contentArea = document.getElementById("messageContent");

    const activeTemplates = templates[type] || [];
    const template = activeTemplates.find((t) => t.id === templateId);

    if (!template || !template.text) {
        contentArea.value = "";
        return;
    }

    let text = template.text;

    if (type !== "custom") {
        const select = document.getElementById("recipientSelect");
        if (select && select.options.length > 0 && select.selectedIndex >= 0) {
            const selectedOpt = select.options[select.selectedIndex];
            const name = selectedOpt.text.split(" (")[0];
            text = text.replace("{name}", name);

            if (templateId === "deduction_alert") {
                text = text.replace("{value}", "150.00");
            } else if (templateId === "debt_reminder") {
                const debt = parseFloat(selectedOpt.getAttribute("data-debt")) || 0;
                text = text.replace("{value}", debt.toFixed(2));
            }
        }
    }

    contentArea.value = text;
};

// Render sent messages history list & sync Master-Detail Inspector
window.renderMessageHistoryTable = renderMessageHistoryTable;
function renderMessageHistoryTable() {
    const tbody = document.getElementById("messageHistoryTableBody");
    if (!tbody) return;

    const isAr = isMsgAr();
    const query = (document.getElementById("msgSearchInput")?.value || "").trim().toLowerCase();
    tbody.innerHTML = "";

    const base = [...(window.sentMessagesHistory || [])].sort((a, b) => Number(b.id) - Number(a.id));
    const filtered = base.filter((msg) => {
        const matchesChannel = activeChannelFilter === "all" || msg.channel === activeChannelFilter;
        const hay = `${msg.recipientName || ""} ${msg.recipientPhone || ""} ${msg.content || ""}`.toLowerCase();
        const matchesSearch = !query || hay.includes(query);
        return matchesChannel && matchesSearch;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem;">
                    <i class="fas fa-paper-plane" style="font-size: 2.2rem; display: block; margin-bottom: 0.65rem; color: var(--panel-border);"></i>
                    ${isAr ? "لا توجد رسائل مطابقة في السجل." : "No matching messages in the dispatch log."}
                </td>
            </tr>
        `;
        clearMessageInspector(isAr);
        return;
    }

    let activeExists = false;
    filtered.forEach((msg) => {
        if (Number(msg.id) === Number(activeInspectMsgId)) activeExists = true;

        let typeBadge = "";
        if (msg.recipientType === "employee") {
            typeBadge = `<span class="badge-custom info">${isAr ? "موظف" : "Staff"}</span>`;
        } else if (msg.recipientType === "patient") {
            typeBadge = `<span class="badge-custom warning">${isAr ? "مريض آجل" : "Patient"}</span>`;
        } else {
            typeBadge = `<span class="badge-custom primary">${isAr ? "خارجي" : "External"}</span>`;
        }

        const channelBadge =
            msg.channel === "whatsapp"
                ? `<span style="color: var(--success); font-weight: bold;"><i class="fab fa-whatsapp"></i> WhatsApp</span>`
                : `<span style="color: #3b82f6; font-weight: bold;"><i class="fas fa-comment-alt"></i> SMS</span>`;

        const tr = document.createElement("tr");
        tr.setAttribute("data-msg-id", String(msg.id));
        if (Number(msg.id) === Number(activeInspectMsgId)) {
            tr.classList.add("msg-row-selected");
        }
        tr.onclick = () => window.inspectMessage(msg.id);

        tr.innerHTML = `
            <td>
                <strong>${escapeMsgHtml(msg.recipientName)}</strong>
                <span style="display:block; font-size: 0.74rem; color: var(--text-muted); font-family: var(--font-en);">${escapeMsgHtml(msg.recipientPhone)}</span>
            </td>
            <td>${typeBadge}</td>
            <td>${channelBadge}</td>
            <td style="font-family: var(--font-en); font-size: 0.75rem; color: var(--text-muted); white-space: nowrap;">${escapeMsgHtml(msg.dateTime)}</td>
            <td>
                <span class="badge-custom success" style="padding: 3px 7px; font-size: 0.68rem;">
                    <i class="fas fa-check-double"></i> ${isAr ? "تم الإرسال" : "Sent"}
                </span>
            </td>
        `;
        tbody.appendChild(tr);
    });

    if (!activeExists && filtered.length > 0) {
        window.inspectMessage(filtered[0].id);
    }
}

function clearMessageInspector(isAr) {
    activeInspectMsgId = null;
    const setEl = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.innerText = text;
    };
    setEl("msgInspAvatar", "-");
    setEl("msgInspName", "-");
    setEl("msgInspPhone", "-");
    setEl("msgInspTypeText", "-");
    setEl("msgInspTime", "-");
    setEl("msgInspStatusText", "-");
    setEl("msgInspLength", "0");
    setEl("msgInspContent", isAr ? "لا توجد رسالة محددة للمعاينة." : "No message selected for inspection.");
}

window.inspectMessage = function (msgId) {
    const msg = (window.sentMessagesHistory || []).find((m) => Number(m.id) === Number(msgId));
    if (!msg) return;

    activeInspectMsgId = Number(msg.id);
    const isAr = isMsgAr();

    document.querySelectorAll("#messageHistoryTableBody tr[data-msg-id]").forEach((row) => {
        row.classList.toggle("msg-row-selected", Number(row.getAttribute("data-msg-id")) === activeInspectMsgId);
    });

    const firstChar = Array.from(msg.recipientName || "M")[0] || "M";
    const avatarEl = document.getElementById("msgInspAvatar");
    if (avatarEl) avatarEl.innerText = firstChar;

    const nameEl = document.getElementById("msgInspName");
    if (nameEl) nameEl.innerText = msg.recipientName || "-";

    const phoneEl = document.getElementById("msgInspPhone");
    if (phoneEl) phoneEl.innerText = msg.recipientPhone || "-";

    const chanEl = document.getElementById("msgInspChannelBadge");
    if (chanEl) {
        const isWa = msg.channel === "whatsapp";
        chanEl.className = `badge-custom ${isWa ? "success" : "info"}`;
        chanEl.style.fontSize = "0.72rem";
        chanEl.innerHTML = isWa
            ? '<i class="fab fa-whatsapp"></i> WhatsApp'
            : '<i class="fas fa-comment-alt"></i> SMS';
    }

    const typeEl = document.getElementById("msgInspTypeText");
    if (typeEl) {
        typeEl.innerText =
            msg.recipientType === "employee"
                ? isAr ? "موظف" : "Staff"
                : msg.recipientType === "patient"
                  ? isAr ? "مريض آجل" : "Credit Patient"
                  : isAr ? "خارجي" : "External";
    }

    const timeEl = document.getElementById("msgInspTime");
    if (timeEl) timeEl.innerText = msg.dateTime || "-";

    const statusEl = document.getElementById("msgInspStatusText");
    if (statusEl) {
        statusEl.innerText = isAr ? "تم الإرسال ✓✓" : "Sent ✓✓";
        statusEl.style.color = "var(--success)";
    }

    const content = msg.content || "";
    const lenEl = document.getElementById("msgInspLength");
    if (lenEl) lenEl.innerText = `${content.length} ${isAr ? "حرف" : "chars"}`;

    const bodyEl = document.getElementById("msgInspContent");
    if (bodyEl) bodyEl.innerText = content;

    const resendBtn = document.getElementById("msgInspResendBtn");
    if (resendBtn) {
        resendBtn.onclick = () => {
            const typeSelect = document.getElementById("recipientType");
            if (typeSelect) {
                typeSelect.value = msg.recipientType || "custom";
                handleRecipientTypeChange();
            }
            if (msg.recipientType === "custom") {
                const customInput = document.getElementById("customPhone");
                if (customInput) customInput.value = msg.recipientPhone || "";
            }
            const channelRadio = document.querySelector(`input[name="messageChannel"][value="${msg.channel || "whatsapp"}"]`);
            if (channelRadio) channelRadio.checked = true;
            const contentArea = document.getElementById("messageContent");
            if (contentArea) contentArea.value = content;
            window.openComposeMessageModal();
        };
    }

    const waBtn = document.getElementById("msgInspWaBtn");
    if (waBtn) {
        waBtn.onclick = () => {
            let cleanPhone = String(msg.recipientPhone || "").replace(/\D+/g, "");
            if (cleanPhone.startsWith("01") && cleanPhone.length === 11) {
                cleanPhone = "2" + cleanPhone;
            }
            const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(content)}`;
            window.open(url, "_blank", "noopener,noreferrer");
        };
    }
}

// Update stats counters
function updateMessageStats() {
    if (!window.sentMessagesHistory) return;

    const total = window.sentMessagesHistory.length;
    const whatsapp = window.sentMessagesHistory.filter((m) => m.channel === "whatsapp").length;
    const sms = window.sentMessagesHistory.filter((m) => m.channel === "sms").length;

    if (document.getElementById("statTotalSent")) document.getElementById("statTotalSent").innerText = total;
    if (document.getElementById("statWhatsappSent")) document.getElementById("statWhatsappSent").innerText = whatsapp;
    if (document.getElementById("statSmsSent")) document.getElementById("statSmsSent").innerText = sms;
}

// Clear sent history log
window.clearMessageHistory = function () {
    const isAr = isMsgAr();
    window.sentMessagesHistory = [];
    localStorage.setItem("sentMessagesHistory", JSON.stringify([]));
    window.showToast &&
        window.showToast(isAr ? "🗑️ تم تفريغ سجل الرسائل والتنبيهات بنجاح" : "🗑️ Message dispatch history cleared");
    renderMessageHistoryTable();
    updateMessageStats();
};
