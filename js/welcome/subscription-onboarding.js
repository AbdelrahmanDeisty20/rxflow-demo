// Feature: Welcome Page Static Subscription Onboarding Wizard (Step 1: Owner Details -> Step 2: Welcome Email Preview -> Link to Password Setup)
(function () {
    "use strict";

    var activePlan = {
        id: "",
        name: "",
        price: "",
        duration: "",
        branches: "",
        users: "",
        type: ""
    };

    function isSubAr() {
        return (document.documentElement.lang || "ar") === "ar";
    }

    function escapeHtml(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function setStepState(stepNumber) {
        var step1Panel = document.getElementById("subStep1Container");
        var step2Panel = document.getElementById("subStep2Container");
        if (step1Panel) step1Panel.style.display = stepNumber === 1 ? "block" : "none";
        if (step2Panel) step2Panel.style.display = stepNumber === 2 ? "block" : "none";

        var s1 = document.getElementById("subStepPill1");
        var s2 = document.getElementById("subStepPill2");
        var s3 = document.getElementById("subStepPill3");

        [s1, s2, s3].forEach(function (el) {
            if (el) {
                el.classList.remove("active", "done");
            }
        });

        if (stepNumber === 1) {
            if (s1) s1.classList.add("active");
        } else if (stepNumber === 2) {
            if (s1) s1.classList.add("done");
            if (s2) s2.classList.add("active");
        }
    }

    window.openSubscriptionModal = function (triggerBtn) {
        var ar = isSubAr();
        var ds = triggerBtn && triggerBtn.dataset ? triggerBtn.dataset : {};

        activePlan = {
            id: ds.planId || "trial",
            name: ds.planName || (ar ? "الباقة المختارة" : "Selected Plan"),
            price: ds.planPrice || (ar ? "مجاناً" : "Free"),
            duration: ds.planDuration || (ar ? "شهرياً" : "Monthly"),
            branches: ds.planBranches || "1",
            users: ds.planUsers || "5",
            type: ds.planType || "standard"
        };

        var nameEl = document.getElementById("subSelectedPlanName");
        var metaEl = document.getElementById("subSelectedPlanMeta");
        var priceEl = document.getElementById("subSelectedPlanPrice");

        if (nameEl) nameEl.innerText = activePlan.name;
        if (metaEl) {
            metaEl.innerText =
                activePlan.branches + " " + (ar ? "فروع" : "Branches") +
                " • " + activePlan.users + " " + (ar ? "مستخدم" : "Users") +
                " • " + activePlan.duration;
        }
        if (priceEl) priceEl.innerText = activePlan.price;

        var errBox = document.getElementById("subStep1Error");
        if (errBox) {
            errBox.style.display = "none";
            errBox.innerText = "";
        }

        setStepState(1);

        var modal = document.getElementById("subscriptionOnboardingModal");
        if (modal) modal.classList.add("active");
        setTimeout(function () {
            document.getElementById("subOwnerName")?.focus();
        }, 60);
    };

    window.closeSubscriptionModal = function () {
        document.getElementById("subscriptionOnboardingModal")?.classList.remove("active");
    };

    window.backToSubscriptionStep1 = function () {
        setStepState(1);
    };

    document.addEventListener("DOMContentLoaded", function () {
        var modal = document.getElementById("subscriptionOnboardingModal");
        if (modal) {
            modal.addEventListener("click", function (e) {
                if (e.target === modal) window.closeSubscriptionModal();
            });
        }

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") window.closeSubscriptionModal();
        });

        var form = document.getElementById("subStep1Form");
        if (!form) return;

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var ar = isSubAr();
            var errBox = document.getElementById("subStep1Error");

            var ownerName = (document.getElementById("subOwnerName")?.value || "").trim();
            var pharmacyName = (document.getElementById("subPharmacyName")?.value || "").trim();
            var phone = (document.getElementById("subOwnerPhone")?.value || "").trim();
            var email = (document.getElementById("subOwnerEmail")?.value || "").trim();

            if (!ownerName || ownerName.length < 2) {
                if (errBox) {
                    errBox.innerText = ar ? "يرجى إدخال اسم مالك الصيدلية بشكل صحيح." : "Please enter the pharmacy owner name.";
                    errBox.style.display = "block";
                }
                return;
            }
            if (!phone || phone.length < 8) {
                if (errBox) {
                    errBox.innerText = ar ? "يرجى إدخال رقم هاتف / واتساب صحيح." : "Please enter a valid phone number.";
                    errBox.style.display = "block";
                }
                return;
            }
            if (!email || !email.includes("@")) {
                if (errBox) {
                    errBox.innerText = ar ? "يرجى إدخال بريد إلكتروني صحيح لاستلام رابط التفعيل." : "Please enter a valid email address.";
                    errBox.style.display = "block";
                }
                return;
            }

            if (errBox) errBox.style.display = "none";

            var cfg = window.SubscriptionOnboardingConfig || {};
            var activateBase = cfg.activateUrl || "/subscribe/activate";
            var token = "RX-" + Math.random().toString(36).substring(2, 10).toUpperCase();

            var params = new URLSearchParams({
                token: token,
                plan: activePlan.name,
                price: activePlan.price,
                duration: activePlan.duration,
                owner: ownerName,
                pharmacy: pharmacyName || (ar ? "صيدلية " + ownerName : ownerName + " Pharmacy"),
                phone: phone,
                email: email
            });

            var fullActivateUrl = activateBase + "?" + params.toString();

            var setTxt = function (id, val) {
                var el = document.getElementById(id);
                if (el) el.innerText = val;
            };

            setTxt("subEmailToPreview", email);
            setTxt("subEmailGreetingOwner", ownerName);
            setTxt("subEmailSummaryPharmacy", pharmacyName || (ar ? "صيدلية " + ownerName : ownerName + " Pharmacy"));
            setTxt("subEmailSummaryPlan", activePlan.name + " (" + activePlan.price + ")");
            setTxt("subEmailSummaryPhone", phone);
            setTxt("subEmailRawUrlText", fullActivateUrl);

            var linkBtn = document.getElementById("subEmailActivateLink");
            if (linkBtn) {
                linkBtn.setAttribute("href", fullActivateUrl);
                linkBtn.dataset.safeTitle = escapeHtml(ownerName);
            }

            setStepState(2);
        });
    });
})();
