// Feature: Subscription Activation Page — Password Setup, Strength Meter & Confirmation (Static Preview)
(function () {
    "use strict";

    function isActAr() {
        return (document.documentElement.lang || "ar") === "ar";
    }

    function evaluateStrength(pw) {
        var score = 0;
        if (pw.length >= 6) score++;
        if (pw.length >= 8) score++;
        if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
        if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
        return score;
    }

    function updateStrengthUi(pw) {
        var ar = isActAr();
        var score = evaluateStrength(pw);
        var bars = document.querySelectorAll("#pwStrengthBar span");
        var label = document.getElementById("pwStrengthLabel");
        var color = score <= 1 ? "#ef4444" : score === 2 ? "#f59e0b" : score === 3 ? "#0ea5e9" : "#10b981";

        bars.forEach(function (bar, idx) {
            bar.style.background = idx < score ? color : "var(--panel-border, #e2e8f0)";
        });

        if (label) {
            if (!pw) {
                label.innerText = ar ? "اختر كلمة مرور قوية (6 أحرف على الأقل)" : "Choose a strong password (min 6 chars)";
                label.style.color = "var(--text-muted)";
            } else if (score <= 1) {
                label.innerText = ar ? "قوة كلمة المرور: ضعيفة" : "Strength: Weak";
                label.style.color = "#ef4444";
            } else if (score === 2) {
                label.innerText = ar ? "قوة كلمة المرور: متوسطة" : "Strength: Fair";
                label.style.color = "#f59e0b";
            } else if (score === 3) {
                label.innerText = ar ? "قوة كلمة المرور: جيدة" : "Strength: Good";
                label.style.color = "#0ea5e9";
            } else {
                label.innerText = ar ? "قوة كلمة المرور: قوية جداً ✓" : "Strength: Strong ✓";
                label.style.color = "#10b981";
            }
        }
    }

    function updateMatchHint() {
        var ar = isActAr();
        var pw = document.getElementById("newPasswordInput")?.value || "";
        var confirmPw = document.getElementById("confirmPasswordInput")?.value || "";
        var hint = document.getElementById("pwMatchHint");
        if (!hint) return;

        if (!confirmPw) {
            hint.style.display = "none";
            return;
        }
        hint.style.display = "block";
        if (pw === confirmPw) {
            hint.innerText = ar ? "✓ كلمتا المرور متطابقتان" : "✓ Passwords match";
            hint.style.color = "var(--success, #10b981)";
        } else {
            hint.innerText = ar ? "✕ كلمتا المرور غير متطابقتين" : "✕ Passwords do not match";
            hint.style.color = "var(--danger, #ef4444)";
        }
    }

    window.toggleActivatePwVisibility = function (inputId, btnEl) {
        var input = document.getElementById(inputId);
        var icon = btnEl?.querySelector("i");
        if (!input) return;
        var isHidden = input.type === "password";
        input.type = isHidden ? "text" : "password";
        if (icon) icon.className = isHidden ? "fas fa-eye-slash" : "fas fa-eye";
    };

    function hydrateQueryMetadata() {
        var ar = isActAr();
        var params = new URLSearchParams(window.location.search);
        var owner = params.get("owner");
        var pharmacy = params.get("pharmacy");
        var plan = params.get("plan");
        var price = params.get("price");
        var email = params.get("email");
        var phone = params.get("phone");

        var setEl = function (id, val) {
            var el = document.getElementById(id);
            if (el && val) el.innerText = val;
        };

        if (pharmacy) setEl("activateContextPharmacy", pharmacy);
        if (plan) setEl("activateContextPlan", plan);
        if (price) setEl("activateContextPrice", "(" + price + ")");
        if (owner) setEl("activateContextOwner", owner);
        if (email) setEl("activateContextEmail", email);
        if (phone) setEl("activateContextPhone", phone);

        if (owner || pharmacy || plan) {
            var msgEl = document.getElementById("activateSuccessMessage");
            var effOwner = owner || document.getElementById("activateContextOwner")?.innerText || "";
            var effPharm = pharmacy || document.getElementById("activateContextPharmacy")?.innerText || "";
            var effPlan = plan || document.getElementById("activateContextPlan")?.innerText || "";
            if (msgEl) {
                msgEl.innerText = ar
                    ? "مرحباً د. " + effOwner + "، تم تسجيل كلمة المرور وتجهيز " + effPharm + " على " + effPlan + " (عرض ستاتيك جاهز للربط بالخادم)."
                    : "Welcome " + effOwner + ", password set and " + effPharm + " activated on " + effPlan + " (static UI preview ready for backend).";
            }
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        hydrateQueryMetadata();
        var pwInput = document.getElementById("newPasswordInput");
        var confirmInput = document.getElementById("confirmPasswordInput");
        var form = document.getElementById("activatePasswordForm");

        pwInput?.addEventListener("input", function () {
            updateStrengthUi(this.value);
            updateMatchHint();
        });

        confirmInput?.addEventListener("input", updateMatchHint);

        form?.addEventListener("submit", function (e) {
            e.preventDefault();
            var ar = isActAr();
            var pw = pwInput?.value || "";
            var cpw = confirmInput?.value || "";
            var errBox = document.getElementById("activateFormError");

            if (pw.length < 6) {
                if (errBox) {
                    errBox.innerText = ar ? "كلمة المرور يجب أن لا تقل عن 6 أحرف أو أرقام." : "Password must be at least 6 characters.";
                    errBox.style.display = "block";
                }
                return;
            }
            if (pw !== cpw) {
                if (errBox) {
                    errBox.innerText = ar ? "كلمتا المرور غير متطابقتين، يرجى التأكد." : "Password confirmation does not match.";
                    errBox.style.display = "block";
                }
                return;
            }

            if (errBox) errBox.style.display = "none";

            var step3Pill = document.getElementById("actStepPill3");
            if (step3Pill) {
                step3Pill.classList.remove("active");
                step3Pill.classList.add("done");
            }

            var formBox = document.getElementById("activateFormPanel");
            var successBox = document.getElementById("activateSuccessPanel");
            if (formBox) formBox.style.display = "none";
            if (successBox) successBox.style.display = "block";
        });
    });
})();
