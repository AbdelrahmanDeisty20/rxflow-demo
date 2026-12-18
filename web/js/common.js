// ==========================================================================
// RxFlow PHARMACY - Common Shared State & Navigation Helper (common.js)
// ==========================================================================
(function() {
    let localStorage;
    try {
        window.localStorage.getItem("test");
        localStorage = window.localStorage;
    } catch (e) {
        localStorage = {
            _data: {},
            setItem(id, val) { this._data[id] = String(val); },
            getItem(id) { return this._data.hasOwnProperty(id) ? this._data[id] : null; },
            removeItem(id) { delete this._data[id]; },
            clear() { this._data = {}; }
        };
    }

    window.currentSystemLang = localStorage.getItem("lang") || "ar";

// 1. Initial State Data (Mock Database fallback)
const INITIAL_PRODUCTS = [
    {
        id: 1,
        tradeName: "بنادول إكسترا أقراص",
        scientificName: "Paracetamol + Caffeine",
        barcode: "62810000001",
        category: "medicines",
        boxQty: 12,
        unitType: "box",
        activeIngredient: "Paracetamol",
        image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 101, batchNo: "B-PAN26", expiryDate: "2026-12-15", qty: 12 }
        ],
        prices: [
            { type: "sell", val: 30.00 },
            { type: "cost", val: 22.00 },
            { type: "insurance", val: 28.00 }
        ],
        minStock: 5
    },
    {
        id: 2,
        tradeName: "كونجستال أقراص",
        scientificName: "Paracetamol + Chlorpheniramine",
        barcode: "62820000002",
        category: "medicines",
        boxQty: 8,
        unitType: "box",
        activeIngredient: "Paracetamol",
        image: "https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 102, batchNo: "B-CONG26", expiryDate: "2026-08-01", qty: 8 }
        ],
        prices: [
            { type: "sell", val: 24.00 },
            { type: "cost", val: 18.00 },
            { type: "insurance", val: 22.50 }
        ],
        minStock: 4
    },
    {
        id: 3,
        tradeName: "أوجمنتين 1 جرام",
        scientificName: "Amoxicillin + Clavulanic Acid",
        barcode: "62830000003",
        category: "medicines",
        boxQty: 2,
        unitType: "box",
        activeIngredient: "Amoxicillin",
        image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 103, batchNo: "B-AUG26", expiryDate: "2026-02-10", qty: 2 }
        ],
        prices: [
            { type: "sell", val: 99.00 },
            { type: "cost", val: 78.00 },
            { type: "insurance", val: 95.00 }
        ],
        minStock: 5
    },
    {
        id: 4,
        tradeName: "فيشي سيروم مينرال 89",
        scientificName: "Mineralizing Water + Hyaluronic Acid",
        barcode: "3337875543248",
        category: "cosmetics",
        boxQty: 6,
        unitType: "unit",
        activeIngredient: "Hyaluronic Acid",
        image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 104, batchNo: "B-VICHY27", expiryDate: "2027-10-30", qty: 6 }
        ],
        prices: [
            { type: "sell", val: 650.00 },
            { type: "cost", val: 510.00 },
            { type: "insurance", val: 650.00 }
        ],
        minStock: 2
    },
    {
        id: 5,
        tradeName: "شاش طبي معقم 10سم",
        scientificName: "Sterilized Cotton Gauze",
        barcode: "62850000005",
        category: "supplies",
        boxQty: 45,
        unitType: "unit",
        activeIngredient: "Cotton",
        image: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 105, batchNo: "B-GAU30", expiryDate: "2030-05-01", qty: 45 }
        ],
        prices: [
            { type: "sell", val: 6.00 },
            { type: "cost", val: 3.50 },
            { type: "insurance", val: 6.00 }
        ],
        minStock: 15
    },
    {
        id: 6,
        tradeName: "كتافلام 50 مجم",
        scientificName: "Diclofenac Potassium",
        barcode: "62840000004",
        category: "medicines",
        boxQty: 3,
        unitType: "box",
        activeIngredient: "Diclofenac",
        image: "https://images.unsplash.com/photo-1628771065518-0d82f15e8c63?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 106, batchNo: "B-CAT27", expiryDate: "2027-04-12", qty: 3 }
        ],
        prices: [
            { type: "sell", val: 51.00 },
            { type: "cost", val: 39.00 },
            { type: "insurance", val: 48.00 }
        ],
        minStock: 5
    },
    {
        id: 7,
        tradeName: "بروفين 400 مجم",
        scientificName: "Ibuprofen",
        barcode: "62840000007",
        category: "medicines",
        boxQty: 4,
        unitType: "box",
        activeIngredient: "Ibuprofen",
        image: "https://images.unsplash.com/photo-1607619056574-7b8d304f3c6f?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 107, batchNo: "B-IBU26", expiryDate: "2026-11-20", qty: 4 }
        ],
        prices: [
            { type: "sell", val: 15.00 },
            { type: "cost", val: 10.00 },
            { type: "insurance", val: 14.00 }
        ],
        minStock: 8
    },
    {
        id: 8,
        tradeName: "سيدوفاج 850 مجم",
        scientificName: "Metformin Hydrochloride",
        barcode: "62840000008",
        category: "medicines",
        boxQty: 3,
        unitType: "box",
        activeIngredient: "Metformin",
        image: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 108, batchNo: "B-MET27", expiryDate: "2027-02-15", qty: 3 }
        ],
        prices: [
            { type: "sell", val: 20.00 },
            { type: "cost", val: 14.00 },
            { type: "insurance", val: 19.00 }
        ],
        minStock: 10
    }
];

const INITIAL_SUPPLIERS = [
    { id: 1, name: "المتحدة للصيادلة", contact: "01001234567", email: "united@pharma.com", address: "القاهرة، وسط البلد", balance: -5400 },
    { id: 2, name: "ابن سينا فارما", contact: "01122334455", email: "ibnsina@pharma.com", address: "الجيزة، الدقي", balance: -12800 },
    { id: 3, name: "فارما اوفر سيز", contact: "01229988776", email: "overseas@pharma.com", address: "الإسكندرية، سموحة", balance: 0 }
];

const INITIAL_INSURANCE_CO = [
    { id: 1, name: "أكسا للتأمين الطبي (AXA)", rate: 0.80 },
    { id: 2, name: "ميد شيلد (MedShield)", rate: 0.75 },
    { id: 3, name: "مصر للتأمين", rate: 0.90 }
];

const INITIAL_USERS = [
    { id: 1, name: "د. أحمد كمال", username: "admin", role: "admin", status: "نشط" },
    { id: 2, name: "د. سارة أحمد", username: "sara", role: "pharmacist", status: "نشط" },
    { id: 3, name: "أ. مينا عادل", username: "mina", role: "cashier", status: "نشط" }
];

const INITIAL_PRESCRIPTIONS = [
    { 
        id: "RX-10984", 
        patient: "Sarah Jones", 
        status: "In Progress", 
        time: "منذ ساعة",
        items: [
            { name: "أوجمنتين 1 جرام", qty: 2, dosage: "قرص كل 12 ساعة بعد الأكل" },
            { name: "بانادول إكسترا أقراص", qty: 1, dosage: "قرص عند اللزوم" }
        ]
    },
    { 
        id: "RX-10985", 
        patient: "Sarah Jones", 
        status: "Pending", 
        time: "منذ ساعة",
        items: [
            { name: "كونكور 5 مجم أقراص", qty: 3, dosage: "قرص صباحاً على الريق" }
        ]
    },
    { 
        id: "RX-10927", 
        patient: "Mike Brown", 
        status: "Rejected", 
        time: "منذ 3 ساعات",
        items: [
            { name: "كتافلام 50 مجم", qty: 1, dosage: "قرص عند اللزوم بحد أقصى مرتين" }
        ]
    },
    { 
        id: "RX-10988", 
        patient: "Mike Brown", 
        status: "In Progress", 
        time: "منذ 4 ساعات",
        items: [
            { name: "سيدوفاج 850 مجم أقراص", qty: 2, dosage: "قرص وسط الأكل مرتين يومياً" }
        ]
    }
];

const INITIAL_SALES_HISTORY = [
    { 
        id: "TX-1001", 
        date: "2026-06-17 10:30", 
        total: 120.00, 
        customerPays: 120.00, 
        insurancePaid: 0.00, 
        itemsCount: 4,
        user: "د. أحمد كمال",
        items: [
            { name: "بنادول إكسترا أقراص", qty: 2, price: 30.00 },
            { name: "كونجستال أقراص", qty: 2, price: 24.00 }
        ]
    },
    { 
        id: "TX-1002", 
        date: "2026-06-17 11:15", 
        total: 650.00, 
        customerPays: 130.00, 
        insurancePaid: 520.00, 
        insuranceName: "أكسا للتأمين الطبي (AXA)", 
        itemsCount: 1,
        user: "د. أحمد كمال",
        items: [
            { name: "فيشي سيروم مينرال 89", qty: 1, price: 650.00 }
        ]
    }
];

const INITIAL_PURCHASE_INVOICES = [
    { 
        id: "INV-5590", 
        supplierName: "المتحدة للصيادلة", 
        date: "2026-06-16", 
        total: 3120, 
        itemsCount: 1, 
        paymentType: "credit", 
        status: "مستلمة",
        items: [
            {
                productName: "أوجمنتين 1 جرام",
                qty: 40,
                cost: 78.00,
                batchNo: "B-AUG26",
                expiry: "2026-02-10"
            }
        ]
    }
];

const INITIAL_EXPENSES = [
    { id: 1, type: "tea", val: 45.00, desc: "ضيافة وشراء شاي وسكر للوردية", user: "د. سارة أحمد", date: "10:45" },
    { id: 2, type: "electricity", val: 320.00, desc: "شحن كارت عداد الكهرباء للفرع", user: "د. أحمد كمال", date: "09:15" }
];

const INITIAL_DELEGATES = [
    { id: 1, name: "كابتن مصطفى محمود", phone: "01099887766", vehicle: "motorcycle", status: "متوفر", collectedCash: 120.00, deliveryFee: 15.00, commission: 10.00 },
    { id: 2, name: "كابتن كريم سيد", phone: "01234567890", vehicle: "motorcycle", status: "خارج للتوصيل", collectedCash: 350.00, deliveryFee: 15.00, commission: 10.00 },
    { id: 3, name: "كابتن هاني عادل", phone: "01122334455", vehicle: "bicycle", status: "متوفر", collectedCash: 0.00, deliveryFee: 10.00, commission: 7.00 }
];

const INITIAL_DELIVERY_ORDERS = [
    { 
        id: "DEL-101", 
        patientName: "سميرة أحمد", 
        patientPhone: "01012345678",
        address: "وسط البلد - شارع شريف د5", 
        amount: 150.00, 
        delegateId: 2, 
        status: "قيد التوصيل",
        items: [
            { name: "بانادول إكسترا أقراص", qty: 2, price: 30.00 },
            { name: "أوجمنتين 1 جم أقراص", qty: 1, price: 90.00 }
        ]
    },
    { 
        id: "DEL-102", 
        patientName: "حسين علي", 
        patientPhone: "01287654321",
        address: "الدقي - شارع التحرير عمارة 12", 
        amount: 240.00, 
        delegateId: null, 
        status: "جاهز للشحن",
        items: [
            { name: "كونكور 5 مجم أقراص", qty: 3, price: 80.00 }
        ]
    },
    { 
        id: "DEL-103", 
        patientName: "منى محمد", 
        patientPhone: "01145678901",
        address: "المعادي - دجلة شارع 9", 
        amount: 120.00, 
        delegateId: 1, 
        status: "تم التسليم",
        items: [
            { name: "سيدوفاج 850 مجم أقراص", qty: 6, price: 20.00 }
        ]
    }
];

const INITIAL_PATIENTS = [
    {
        id: "PAT-1001",
        name: "عبد الرحمن محمود علي",
        phone: "01099887766",
        nationalId: "29508140102931",
        email: "abdo.mah@rxflow.com",
        address: "12 شارع أحمد ماهر، وسط البلد، القاهرة",
        creditLimit: 1500,
        debt: 350.50,
        lastActivity: "2026-06-19 14:30",
        history: [
            { date: "2026-06-18 10:15", type: "credit_purchase", amount: 450.50, method: "credit", notes: "فاتورة مبيعات #TX-8241" },
            { date: "2026-06-19 14:30", type: "payment", amount: 100.00, method: "cash", notes: "دفعة سداد نقدية" }
        ]
    },
    {
        id: "PAT-1002",
        name: "فاطمة الزهراء حسن",
        phone: "01233445566",
        nationalId: "29811250209425",
        email: "fatima.h@rxflow.com",
        address: "عمارة 5ب، شارع التحرير، الدقي، الجيزة",
        creditLimit: 1000,
        debt: 0.00,
        lastActivity: "2026-06-15 11:20",
        history: [
            { date: "2026-06-15 09:00", type: "credit_purchase", amount: 200.00, method: "credit", notes: "فاتورة مبيعات #TX-7741" },
            { date: "2026-06-15 11:20", type: "payment", amount: 200.00, method: "card", notes: "سداد كامل الحساب بالبطاقة" }
        ]
    },
    {
        id: "PAT-1003",
        name: "محمود سعيد عبد الهادي",
        phone: "01155667788",
        nationalId: "29204120108842",
        email: "m.saeed@rxflow.com",
        address: "شارع الشهيد عبد المنعم رياض، فيصل، الجيزة",
        creditLimit: 2000,
        debt: 820.00,
        lastActivity: "2026-06-20 12:10",
        history: [
            { date: "2026-06-20 12:10", type: "credit_purchase", amount: 820.00, method: "credit", notes: "فاتورة مبيعات #TX-9012" }
        ]
    }
];

const INITIAL_ROLE_PERMISSIONS = {
    pharmacist: {
        dashboard: { view: true, add: true, edit: true, delete: true },
        prescriptions: { view: true, add: true, edit: true, delete: true },
        pos: { view: true, add: true, edit: true, delete: true },
        inventory: { view: true, add: true, edit: true, delete: true },
        delivery: { view: true, add: true, edit: true, delete: true },
        shifts: { view: true, add: true, edit: true, delete: true },
        reports: { view: false, add: false, edit: false, delete: false },
        patients: { view: true, add: true, edit: true, delete: true }
    },
    cashier: {
        dashboard: { view: true, add: false, edit: false, delete: false },
        prescriptions: { view: true, add: false, edit: false, delete: false },
        pos: { view: true, add: true, edit: true, delete: false },
        inventory: { view: false, add: false, edit: false, delete: false },
        delivery: { view: true, add: true, edit: true, delete: false },
        shifts: { view: true, add: true, edit: true, delete: false },
        reports: { view: false, add: false, edit: false, delete: false },
        patients: { view: true, add: true, edit: true, delete: false }
    }
};

const INITIAL_ACTIVITIES = [
    { type: "تصفية وردية", detail: "تصفية الوردية الصباحية وحسم 365 ج.م عجز طفيف", time: "10:30 ص", date: "2026/06/17", user: "د. سارة أحمد" },
    { type: "توريد بضاعة", detail: "استلام فاتورة توريد INV-5590 من المتحدة بقيمة 3,120 ج.م", time: "09:15 ص", date: "2026/06/17", user: "د. أحمد كمال" },
    { type: "بيع خارجي", detail: "صرف فاتورة رقم TX-1002 بقيمة 130.00 ج.م كاش", time: "08:45 ص", date: "2026/06/17", user: "د. أحمد كمال" }
];

const INITIAL_NOTIFICATIONS = [
    { id: 1, type: "expiry", title: "تنبيه صلاحية قريبة", text: "أوجمنتين 1 جم (B-AUG26) ينتهي في غضون شهور (2026-02-10)", read: false, time: "10:30" },
    { id: 2, type: "stock", title: "مستوى حرج للمخزون", text: "فيشي سيروم مينرال 89 وصل للحد الأدنى للمخزون (6 وحدات متبقية)", read: false, time: "09:45" },
    { id: 3, type: "delivery", title: "طلب توصيل معلق", text: "الطلب DEL-102 جاهز للشحن وبانتظار تعيين كابتن للتوصيل", read: true, time: "09:00" }
];

const INITIAL_SHIFTS = [
    {
        id: 1,
        userId: 2,
        userName: "د. أحمد كمال",
        openTime: "2026-06-20 08:00",
        closeTime: "2026-06-20 16:00",
        openingBalance: 1500.00,
        closingBalance: 2850.00,
        totalSales: 1500.00,
        totalExpenses: 150.00,
        totalReturns: 50.00,
        totalDebt: 100.00,
        totalReceipts: 150.00,
        netProfit: 1350.00,
        actualBalance: 2840.00,
        difference: -10.00,
        status: "closed"
    },
    {
        id: 2,
        userId: 3,
        userName: "د. فاطمة الزهراء حسن",
        openTime: "2026-06-20 16:00",
        closeTime: "2026-06-21 00:00",
        openingBalance: 2840.00,
        closingBalance: 4200.00,
        totalSales: 1600.00,
        totalExpenses: 240.00,
        totalReturns: 0.00,
        totalDebt: 0.00,
        totalReceipts: 0.00,
        netProfit: 1360.00,
        actualBalance: 4200.00,
        difference: 0.00,
        status: "closed"
    }
];

// 2. Initialize State from LocalStorage
function initDatabase() {
    if (!localStorage.getItem("products")) localStorage.setItem("products", JSON.stringify(INITIAL_PRODUCTS));
    if (!localStorage.getItem("suppliers")) localStorage.setItem("suppliers", JSON.stringify(INITIAL_SUPPLIERS));
    if (!localStorage.getItem("insuranceCo")) localStorage.setItem("insuranceCo", JSON.stringify(INITIAL_INSURANCE_CO));
    if (!localStorage.getItem("users")) localStorage.setItem("users", JSON.stringify(INITIAL_USERS));
    if (!localStorage.getItem("prescriptions")) localStorage.setItem("prescriptions", JSON.stringify(INITIAL_PRESCRIPTIONS));
    if (!localStorage.getItem("salesHistory")) localStorage.setItem("salesHistory", JSON.stringify(INITIAL_SALES_HISTORY));
    if (!localStorage.getItem("purchaseInvoices")) localStorage.setItem("purchaseInvoices", JSON.stringify(INITIAL_PURCHASE_INVOICES));
    if (!localStorage.getItem("expenses")) localStorage.setItem("expenses", JSON.stringify(INITIAL_EXPENSES));
    if (!localStorage.getItem("delegates")) localStorage.setItem("delegates", JSON.stringify(INITIAL_DELEGATES));
    if (!localStorage.getItem("deliveryOrders")) localStorage.setItem("deliveryOrders", JSON.stringify(INITIAL_DELIVERY_ORDERS));
    if (!localStorage.getItem("patients")) localStorage.setItem("patients", JSON.stringify(INITIAL_PATIENTS));
    if (!localStorage.getItem("shiftsHistory")) localStorage.setItem("shiftsHistory", JSON.stringify(INITIAL_SHIFTS));
    if (!localStorage.getItem("rolePermissions")) {
        localStorage.setItem("rolePermissions", JSON.stringify(INITIAL_ROLE_PERMISSIONS));
    } else {
        // Self-heal: ensure prescriptions and patients permissions exist in already-saved state
        try {
            const cur = JSON.parse(localStorage.getItem("rolePermissions"));
            let updated = false;
            if (cur.pharmacist) {
                if (!cur.pharmacist.prescriptions) {
                    cur.pharmacist.prescriptions = { view: true, add: true, edit: true, delete: true };
                    updated = true;
                }
                if (!cur.pharmacist.patients) {
                    cur.pharmacist.patients = { view: true, add: true, edit: true, delete: true };
                    updated = true;
                }
            }
            if (cur.cashier) {
                if (!cur.cashier.prescriptions) {
                    cur.cashier.prescriptions = { view: true, add: false, edit: false, delete: false };
                    updated = true;
                }
                if (!cur.cashier.patients) {
                    cur.cashier.patients = { view: true, add: true, edit: true, delete: false };
                    updated = true;
                }
            }
            if (updated) {
                localStorage.setItem("rolePermissions", JSON.stringify(cur));
            }
        } catch(e) {}
    }
    if (!localStorage.getItem("activities")) localStorage.setItem("activities", JSON.stringify(INITIAL_ACTIVITIES));
    if (!localStorage.getItem("notifications")) localStorage.setItem("notifications", JSON.stringify(INITIAL_NOTIFICATIONS));
    if (!localStorage.getItem("cart")) localStorage.setItem("cart", JSON.stringify([]));
    
    // Initialize default branches
    if (!localStorage.getItem("branches")) {
        const defaultBranches = [
            { id: "main", nameAr: "الفرع الرئيسي (القاهرة)", nameEn: "Main Branch (Cairo)", addressAr: "القاهرة - شارع التحرير", addressEn: "Cairo - El Tahrir St", phone: "02-23456789", manager: "د. أحمد كمال", status: "active" },
            { id: "giza", nameAr: "فرع الجيزة", nameEn: "Giza Branch", addressAr: "الجيزة - شارع الهرم", addressEn: "Giza - Al Haram St", phone: "02-34567890", manager: "د. سارة أحمد", status: "active" },
            { id: "alex", nameAr: "فرع الإسكندرية", nameEn: "Alexandria Branch", addressAr: "الإسكندرية - سموحة", addressEn: "Alexandria - Smouha", phone: "03-45678901", manager: "كريم جلال", status: "active" }
        ];
        localStorage.setItem("branches", JSON.stringify(defaultBranches));
    }
    if (!localStorage.getItem("currentBranch")) {
        localStorage.setItem("currentBranch", "main");
    }

    // Default current user as admin if not logged in (disabled login redirect for Laravel integration)
    if (!localStorage.getItem("currentUser")) {
        localStorage.setItem("currentUser", JSON.stringify({
            id: 1,
            name: "دكتور أحمد كمال",
            username: "admin",
            role: "admin",
            email: "kamal@rxflow.com",
            phone: "+20 100 123 4567"
        }));
    }
}

initDatabase();

// 3. Load State Variables into Window scope
window.products = JSON.parse(localStorage.getItem("products")) || [];
window.suppliers = JSON.parse(localStorage.getItem("suppliers")) || [];
window.insuranceCo = JSON.parse(localStorage.getItem("insuranceCo")) || [];
window.users = JSON.parse(localStorage.getItem("users")) || [];
window.prescriptions = JSON.parse(localStorage.getItem("prescriptions")) || [];
window.salesHistory = JSON.parse(localStorage.getItem("salesHistory")) || [];
window.purchaseInvoices = JSON.parse(localStorage.getItem("purchaseInvoices")) || [];
window.expenses = JSON.parse(localStorage.getItem("expenses")) || [];
window.delegates = JSON.parse(localStorage.getItem("delegates")) || [];
window.deliveryOrders = JSON.parse(localStorage.getItem("deliveryOrders")) || [];
window.patients = JSON.parse(localStorage.getItem("patients")) || [];
window.shiftsHistory = JSON.parse(localStorage.getItem("shiftsHistory")) || [];
window.rolePermissions = JSON.parse(localStorage.getItem("rolePermissions")) || {};
window.activities = JSON.parse(localStorage.getItem("activities")) || [];
window.notifications = JSON.parse(localStorage.getItem("notifications")) || [];
window.cart = JSON.parse(localStorage.getItem("cart")) || [];
window.currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
window.branches = JSON.parse(localStorage.getItem("branches")) || [];
window.currentBranch = localStorage.getItem("currentBranch") || "main";

window.saveState = function() {
    localStorage.setItem("products", JSON.stringify(window.products));
    localStorage.setItem("suppliers", JSON.stringify(window.suppliers));
    localStorage.setItem("insuranceCo", JSON.stringify(window.insuranceCo));
    localStorage.setItem("users", JSON.stringify(window.users));
    localStorage.setItem("prescriptions", JSON.stringify(window.prescriptions));
    localStorage.setItem("salesHistory", JSON.stringify(window.salesHistory));
    localStorage.setItem("purchaseInvoices", JSON.stringify(window.purchaseInvoices));
    localStorage.setItem("expenses", JSON.stringify(window.expenses));
    localStorage.setItem("delegates", JSON.stringify(window.delegates));
    localStorage.setItem("deliveryOrders", JSON.stringify(window.deliveryOrders));
    localStorage.setItem("patients", JSON.stringify(window.patients));
    localStorage.setItem("shiftsHistory", JSON.stringify(window.shiftsHistory));
    localStorage.setItem("rolePermissions", JSON.stringify(window.rolePermissions));
    localStorage.setItem("activities", JSON.stringify(window.activities));
    localStorage.setItem("notifications", JSON.stringify(window.notifications));
    localStorage.setItem("cart", JSON.stringify(window.cart));
};

window.checkPagePermission = function(pageKey) {
    return true; // Bypass JavaScript permissions guard for Laravel integration
};

function getPageLabel(key) {
    const labels = {
        dashboard: "الرئيسية",
        pos: "نقطة البيع",
        inventory: "المخزون والطلبيات",
        delivery: "التوصيل والدليفري",
        shifts: "الورديات والمصاريف",
        reports: "التقارير والملفات",
        users: "الصلاحيات والموظفين",
        prescriptions: "الروشتات",
        purchases: "المشتريات والموردين",
        patients: "حسابات المرضى والآجل",
        settings: "الإعدادات"
    };
    return labels[key] || key;
}

// 5. Inject Shared DOM elements (Sidebar & Header & AI Copilot)
document.addEventListener("DOMContentLoaded", function() {
    const path = window.location.pathname;
    if (path.endsWith("login.html") || path.endsWith("login")) return; // Skip login page
    
    const pageName = path.split("/").pop().split(".html")[0] || "dashboard";
    
    // Check page permission
    if (!window.checkPagePermission(pageName === 'purchases' ? 'inventory' : pageName)) {
        return;
    }

    // Inject Toast Container if not exists
    if (!document.getElementById("toastContainer")) {
        const tc = document.createElement("div");
        tc.id = "toastContainer";
        tc.className = "toast-container";
        document.body.appendChild(tc);
    }

    // Inject branch selection responsive styling
    if (!document.getElementById("branchResponsiveStyle")) {
        const style = document.createElement("style");
        style.id = "branchResponsiveStyle";
        style.innerHTML = `
            @media (min-width: 993px) {
                /* Hide branch block in sidebar on large screens */
                .sidebar .sidebar-branch-block {
                    display: none !important;
                }
                /* Show branch selector next to title on large screens */
                .top-header .header-branch-selector-wrapper {
                    display: block !important;
                }
            }
            @media (max-width: 992px) {
                /* Show branch block in sidebar/drawer on small screens */
                .sidebar .sidebar-branch-block {
                    display: flex !important;
                }
                /* Hide branch selector next to title on small screens */
                .top-header .header-branch-selector-wrapper {
                    display: none !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    renderSidebar(pageName);
    renderHeader(pageName);
    
    // Always inject mobile drawer on DOMContentLoaded if not present (required for Laravel integration)
    if (!document.getElementById("mobileDrawer")) {
        _injectMobileDrawer(pageName);
    }
    
    // Sync all branch select elements on load
    const startBranch = localStorage.getItem("currentBranch") || "main";
    const sBranchSelect = document.getElementById("sidebarBranchSelect");
    if (sBranchSelect) sBranchSelect.value = startBranch;
    const mBranchSelect = document.getElementById("mobileDrawerBranchSelect");
    if (mBranchSelect) mBranchSelect.value = startBranch;
    const hBranchSelect = document.getElementById("headerBranchSelect");
    if (hBranchSelect) hBranchSelect.value = startBranch;
    
    // Theme toggle initialize
    const isDark = localStorage.getItem("theme") === "dark";
    if (isDark) {
        document.body.classList.add("dark");
        document.documentElement.classList.add("dark");
    } else {
        document.body.classList.remove("dark");
        document.documentElement.classList.remove("dark");
    }
    
    // Update theme toggle icons on load
    document.querySelectorAll(".theme-toggle-icon").forEach(i => {
        i.className = isDark ? "theme-toggle-icon fas fa-sun" : "theme-toggle-icon fas fa-moon";
    });
    
    // Bind notifications dropdown toggle
    window.addEventListener("click", function(e) {
        const dropdown = document.getElementById("notificationsDropdown");
        if (dropdown && !e.target.closest(".notification-bell-wrapper")) {
            dropdown.classList.remove("active");
        }
    });

    // Populate warning notifications on load
    updateExpiryAndStockWarnings();

    // Inject AI Copilot if not exists
    if (!document.getElementById("aiChatWindow")) {
        const aiEnabled = localStorage.getItem("enableAICopilot") !== "false";
        const trigger = document.createElement("div");
        trigger.className = "ai-trigger";
        trigger.onclick = () => window.toggleAIChat();
        trigger.title = "المساعد الذكي Copilot";
        trigger.innerHTML = `<i class="fas fa-robot"></i><span class="ping-dot"></span>`;
        if (!aiEnabled) {
            trigger.style.display = "none";
        }
        
        const chatWin = document.createElement("div");
        chatWin.className = "ai-chat-window";
        chatWin.id = "aiChatWindow";
        chatWin.innerHTML = `
            <div class="ai-chat-header">
                <h3><i class="fas fa-robot"></i> الصيدلي الذكي Copilot AI</h3>
                <button onclick="window.toggleAIChat()" style="background: transparent; border: none; color: white; cursor: pointer; font-size: 1.1rem;"><i class="fas fa-times"></i></button>
            </div>
            <div class="ai-chat-body" id="aiChatBody"></div>
            <div class="ai-chat-input-area">
                <input type="text" id="aiChatInput" class="form-control" placeholder="اسأل كوبايلوت أي سؤال حول النواقص أو التحليلات..." style="flex-grow: 1;" onkeydown="window.handleAIChatKey(event)">
                <button class="btn-primary" style="padding: 10px;" onclick="window.sendAIChat()"><i class="fas fa-paper-plane"></i></button>
            </div>
        `;
        document.body.appendChild(trigger);
        document.body.appendChild(chatWin);
        renderAIChatMessages();
    }

    // Bind all close buttons for modals globally
    document.querySelectorAll(".modal-close").forEach(btn => {
        btn.addEventListener("click", () => {
            const modal = btn.closest(".modal");
            if (modal) modal.classList.remove("active");
        });
    });
});

// ==========================================================================
// RxFlow PHARMACY - Multi-Language (Arabic / English) Engine
// ==========================================================================
window.SYSTEM_TRANSLATIONS = {
    ar: {
        brandName: "منصة RxFlow",
        dashboard: "الرئيسية",
        profile: "الملف الشخصي",
        prescriptions: "الروشتات",
        patients: "حسابات المرضى والآجل",
        inventory: "المخزون والطلبيات",
        pos: "نقطة البيع",
        purchases: "المشتريات والموردين",
        shifts: "الورديات والمصاريف",
        reports: "التقارير والإحصائيات",
        users: "الصلاحيات والمستخدمين",
        messages: "الرسائل",
        delivery: "التوصيل",
        logout: "تسجيل الخروج",
        systemTitle: "منصة الصيدلية الذكية",
        searchPlaceholder: "بحث عن الأدوية، الباركود، المرضى...",
        notificationsTitle: "تنبيهات النظام",
        markAllRead: "تحديد الكل كمقروء",
        notifications: "الإشعارات والتنبيهات",
        settings: "الإعدادات",
        developerRequests: "طلبات التعديلات",
        "developer-requests": "طلبات التعديل والتطوير",
        "developer-requestsSubtitle": "متابعة وطلب تحسينات النظام من المبرمج مباشرة"
    },
    en: {
        brandName: "RxFlow Platform",
        dashboard: "Dashboard",
        profile: "Profile",
        prescriptions: "Prescriptions",
        patients: "Patient Accounts",
        inventory: "Inventory",
        pos: "POS",
        purchases: "Purchases",
        shifts: "Shifts & Expenses",
        reports: "Reports",
        users: "Users & Staff",
        messages: "Messages",
        delivery: "Delivery",
        logout: "Logout",
        systemTitle: "Smart Pharmacy Platform",
        searchPlaceholder: "Search medications, barcode, patients...",
        notificationsTitle: "System Notifications",
        markAllRead: "Mark all as read",
        notifications: "Notifications & Alerts",
        settings: "Settings",
        developerRequests: "Customizations",
        "developer-requests": "Customization & Dev Requests",
        "developer-requestsSubtitle": "Track and request system customizations directly from development team"
    }
};

window.PAGE_TEXTS_TRANSLATIONS = {
    "المساعد الذكي (RxBot)": "Smart Assistant (RxBot)",
    "الوردية نشطة": "Active Shift",
    "جاري تحميل الترحيب والتحليلات اليومية...": "Loading greetings & daily analysis...",
    "إدارة المخزون والأصناف": "Inventory & Stock Management",
    "جرد الأدوية والمنتجات وتعديل كمياتها": "View, audit, and manage pharmacy stock levels",
    "الاسم التجاري": "Trade Name",
    "الاسم العلمي": "Scientific Name",
    "القسم": "Category",
    "سعر البيع": "Selling Price",
    "سعر التكلفة": "Cost Price",
    "الكمية المتوفرة": "Stock Qty",
    "حد الأمان": "Min Stock",
    "تاريخ الصلاحية": "Expiry Date",
    "إضافة صنف جديد": "Add New Item",
    "تصدير البيانات": "Export Data",
    
    // Delivery
    "إدارة طاقم التوصيل والطلبات": "Delivery & Logistics Management",
    "متابعة الطيارين والعهد المالية وحالة الشحنات": "Manage drivers, cash collections, and delivery orders",
    "قائمة المناديب (الطيارين)": "Delivery Drivers List",
    "رقم الهاتف": "Phone Number",
    "المركبة": "Vehicle",
    "العهدة النقدية": "Cash Collected",
    "العمولات المستحقة": "Commissions",
    "إضافة طيار جديد": "Add New Driver",
    "تسجيل طلب دليفري جديد": "Create New Delivery Order",
    "طلبات الدليفري النشطة": "Active Delivery Orders",
    "العنوان": "Address",
    "العهدة": "Amount",
    "الطيار": "Driver",
    "شحن": "Dispatch",
    "تسليم": "Deliver",
    "مرتجع": "Return",
    "تحصيل": "Collect",
    "مكتمل": "Completed",
    
    // Shifts
    "الورديات والمصاريف": "Shifts & Daily Expenses",
    "مراقبة الورديات اليومية والمصروفات النثرية": "Monitor daily shifts and petty cash expenses",
    "تفاصيل الوردية الحالية": "Current Shift Details",
    "تاريخ البدء": "Start Date",
    "المسؤول": "Operator",
    "المبيعات": "Sales",
    "المصاريف": "Expenses",
    "الرصيد الفعلي": "Expected Cash",
    "تصفية الوردية وتسوية الخزنة": "Settle Shift & Close Till",
    "المصروفات النثرية": "Petty Cash Expenses",
    "قيمة المصروف": "Amount",
    "البيان / الوصف": "Description",
    "تسجيل مصروف جديد": "Record New Expense"
};

function t(key) {
    return window.SYSTEM_TRANSLATIONS[window.currentSystemLang]?.[key] || key;
}

window.toggleMainLanguage = function() {
    const current = localStorage.getItem("lang") || "ar";
    const next = current === "ar" ? "en" : "ar";
    localStorage.setItem("lang", next);
    
    // Also pass to backend via query parameter so backend session updates
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.location.href = url.toString();
};

window.translateDOM = function() {
    if (window.currentSystemLang === "ar") {
        document.documentElement.dir = "rtl";
        document.documentElement.lang = "ar";
        return; 
    }

    // Set layout direction and lang attribute
    document.documentElement.dir = "ltr";
    document.documentElement.lang = "en";
    
    // Translate Page Title
    if (document.title) {
        const titleAr = document.title.replace("RxFlow PHARMACY - ", "");
        if (window.PAGE_TEXTS_TRANSLATIONS[titleAr]) {
            document.title = "RxFlow PHARMACY - " + window.PAGE_TEXTS_TRANSLATIONS[titleAr];
        }
    }

    // Recursive helper for text nodes
    function translateNode(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.nodeValue.trim();
            if (text && window.PAGE_TEXTS_TRANSLATIONS[text]) {
                node.nodeValue = node.nodeValue.replace(text, window.PAGE_TEXTS_TRANSLATIONS[text]);
            }
        } else {
            // Translate inputs placeholders
            if (node.placeholder && window.PAGE_TEXTS_TRANSLATIONS[node.placeholder]) {
                node.placeholder = window.PAGE_TEXTS_TRANSLATIONS[node.placeholder];
            }
            if (node.title && window.PAGE_TEXTS_TRANSLATIONS[node.title]) {
                node.title = window.PAGE_TEXTS_TRANSLATIONS[node.title];
            }
            // Recursively translate children
            for (let i = 0; i < node.childNodes.length; i++) {
                translateNode(node.childNodes[i]);
            }
        }
    }
    translateNode(document.body);
};

// Listen to DOMContentLoaded to translate the entire page dynamically
document.addEventListener("DOMContentLoaded", function() {
    window.translateDOM();
});

function renderSidebar(activePage) {
    const placeholder = document.getElementById("sidebar-placeholder");
    if (!placeholder) return;
    
    const hasPermission = (pageKey) => {
        if (!window.currentUser) return false;
        if (window.currentUser.role === "admin") return true;
        const perms = window.rolePermissions[window.currentUser.role]?.[pageKey];
        return perms ? perms.view !== false : true;
    };

    let pathPrefix = '';
    if (window.location.pathname.includes('/web/')) {
        pathPrefix = '../';
    } else if (window.location.pathname.includes('/admin/')) {
        pathPrefix = '../';
    }
    
    const devPath = window.location.pathname.includes('/web/') ? 'developer-requests.html' : (window.location.pathname.includes('/admin/') ? '../web/developer-requests.html' : 'web/developer-requests.html');
    
    placeholder.innerHTML = `
        <aside class="sidebar">
            <div class="brand" style="display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 1.5rem 1rem;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-cubes brand-icon" style="font-size: 1.6rem; background: linear-gradient(135deg, var(--primary), var(--secondary)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;"></i>
                    <span class="brand-name" style="font-weight: 900; font-size: 1.35rem; tracking: 0.5px;">${localStorage.getItem("platformName") || "RxFlow"}</span>
                </div>
                <span style="font-size: 0.65rem; color: var(--text-muted); font-weight: 600; letter-spacing: 0.5px; opacity: 0.8;">المنصة الصيدلانية الذكية</span>
            </div>
            
            <ul class="nav-menu">
                <li class="nav-item ${activePage === 'profile' ? 'active' : ''}">
                    <a href="${pathPrefix}profile.html">
                        <i class="fas fa-user-circle"></i> <span>${t('profile')}</span>
                    </a>
                </li>
                ${hasPermission('prescriptions') ? `
                <li class="nav-item ${activePage === 'prescriptions' ? 'active' : ''}">
                    <a href="${pathPrefix}prescriptions.html">
                        <i class="fas fa-file-medical"></i> <span>${t('prescriptions')}</span>
                    </a>
                </li>` : ''}
                ${hasPermission('patients') ? `
                <li class="nav-item ${activePage === 'patients' ? 'active' : ''}">
                    <a href="${pathPrefix}patients.html">
                        <i class="fas fa-file-invoice-dollar"></i> <span>${t('patients')}</span>
                    </a>
                </li>` : ''}
                ${hasPermission('inventory') ? `
                <li class="nav-item ${activePage === 'inventory' ? 'active' : ''}">
                    <a href="${pathPrefix}inventory.html">
                        <i class="fas fa-boxes"></i> <span>${t('inventory')}</span>
                    </a>
                </li>` : ''}
                ${hasPermission('pos') ? `
                <li class="nav-item ${activePage === 'pos' ? 'active' : ''}">
                    <a href="${pathPrefix}pos.html">
                        <i class="fas fa-cash-register"></i> <span>${t('pos')}</span>
                    </a>
                </li>` : ''}
                ${hasPermission('inventory') ? `
                <li class="nav-item ${activePage === 'purchases' ? 'active' : ''}">
                    <a href="${pathPrefix}purchases.html">
                        <i class="fas fa-truck"></i> <span>${t('purchases')}</span>
                    </a>
                </li>` : ''}
                ${hasPermission('shifts') ? `
                <li class="nav-item ${activePage === 'shifts' ? 'active' : ''}">
                    <a href="${pathPrefix}shifts.html">
                        <i class="fas fa-clock"></i> <span>${t('shifts')}</span>
                    </a>
                </li>` : ''}
                ${hasPermission('reports') ? `
                <li class="nav-item ${activePage === 'reports' ? 'active' : ''}">
                    <a href="${pathPrefix}reports.html">
                        <i class="fas fa-chart-pie"></i> <span>${t('reports')}</span>
                    </a>
                </li>` : ''}
                ${window.currentUser && (window.currentUser.role === 'admin' || window.currentUser.role === 'super_admin') ? `
                <li class="nav-item ${activePage === 'messages' ? 'active' : ''}">
                    <a href="${pathPrefix}messages.html">
                        <i class="fas fa-paper-plane"></i> <span>${t('messages')}</span>
                    </a>
                </li>
                <li class="nav-item ${activePage === 'users' ? 'active' : ''}">
                    <a href="${pathPrefix}users.html">
                        <i class="fas fa-users-cog"></i> <span>${t('users')}</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="${pathPrefix}admin/dashboard.html">
                        <i class="fas fa-server" style="color: var(--super-admin-primary);"></i> <span style="font-weight: bold;">${t('superAdmin')}</span>
                    </a>
                </li>` : ''}
                ${hasPermission('delivery') ? `
                <li class="nav-item ${activePage === 'delivery' ? 'active' : ''}">
                    <a href="${pathPrefix}delivery.html">
                        <i class="fas fa-motorcycle"></i> <span>${t('delivery')}</span>
                    </a>
                </li>` : ''}
                <li class="nav-item ${activePage === 'developer-requests' ? 'active' : ''}">
                    <a href="${devPath}">
                        <i class="fas fa-code-pull-request"></i> <span>${t('developerRequests')}</span>
                    </a>
                </li>
                <li class="nav-item ${activePage === 'settings' ? 'active' : ''}">
                    <a href="settings.html">
                        <i class="fas fa-cog"></i> <span>${t('settings')}</span>
                    </a>
                </li>
            </ul>
            
            <div class="sidebar-footer" style="display: flex; flex-direction: column; gap: 8px; padding: 1rem 1.25rem; align-items: stretch; border-top: 1px solid var(--panel-border);">
                <!-- Branch Selector -->
                <div class="sidebar-branch-block" style="display: flex; flex-direction: column; gap: 4px;">
                    <span style="font-size: 0.6rem; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 4px;">
                        <i class="fas fa-store" style="font-size: 0.65rem;"></i>
                        <span class="sidebar-branch-label">الفرع الحالي</span>
                    </span>
                    <select id="sidebarBranchSelect" onchange="window.changeCurrentBranch(this.value)"
                        style="width: 100%; padding: 7px 10px; font-size: 0.8rem; font-weight: 700;
                               border-radius: 10px; border: 1px solid var(--panel-border);
                               background: var(--bg-app); color: var(--text-main);
                               cursor: pointer; outline: none; font-family: inherit;
                               transition: var(--transition);">
                        ${(window.branches || []).map(b => `<option value="${b.id}" ${b.id === window.currentBranch ? 'selected' : ''}>${window.currentSystemLang === 'ar' ? b.nameAr : b.nameEn}</option>`).join("")}
                    </select>
                </div>
                <!-- Theme + Logout row -->
                <div style="display: flex; gap: 8px; align-items: center;">
                    <button class="action-icon-btn" onclick="window.toggleTheme()" title="تغيير المظهر" id="themeToggleBtn" style="flex-shrink: 0;">
                        <i class="theme-toggle-icon fas ${localStorage.getItem("theme") === "dark" ? 'fa-sun' : 'fa-moon'}"></i>
                    </button>
                    <button onclick="window.handleLogout()" title="${t('logout')}" style="background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 8px; padding: 8px 12px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: var(--transition); flex-grow: 1; justify-content: center;">
                        <i class="fas fa-sign-out-alt"></i>
                        <span>${t('logout')}</span>
                    </button>
                </div>
            </div>
        </aside>
    `;
}


function renderHeader(activePage) {
    const placeholder = document.getElementById("header-placeholder");
    if (!placeholder) return;

    const userRoleText = t('userRole_' + (window.currentUser?.role || 'cashier'));
    const avatar = (window.currentUser?.role === 'super_admin' || window.currentUser?.username === 'admin')
        ? 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150'
        : window.currentUser?.username === 'sara'
            ? 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
            : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150';

    const isDark = localStorage.getItem("theme") === "dark";
    const isAr = window.currentSystemLang === "ar";

    // ── Desktop header ────────────────────────────────────────────────────────
    placeholder.innerHTML = `
        <header class="top-header">
            <!-- Desktop: Page title -->
            <div class="page-title" style="display: flex; flex-direction: column; gap: 4px;">
                <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
                    <h1 id="pageTitleText" style="display: flex; align-items: center; margin: 0;">
                        <i class="fas fa-location-dot page-indicator-icon"></i>
                        <span>${t(activePage)}</span>
                    </h1>
                    
                    <!-- Branch Selector Desktop (hidden on mobile via CSS) -->
                    <div class="header-branch-selector-wrapper" style="display: none;">
                        <select id="headerBranchSelect" onchange="window.changeCurrentBranch(this.value)"
                            style="padding: 4px 10px; font-size: 0.8rem; font-weight: 700;
                                   border-radius: 8px; border: 1px solid var(--panel-border);
                                   background: var(--bg-card); color: var(--text-main);
                                   cursor: pointer; outline: none; font-family: inherit;
                                   transition: var(--transition); height: 32px; display: flex; align-items: center;">
                            ${(window.branches || []).map(b => `<option value="${b.id}" ${b.id === (window.currentBranch || 'main') ? 'selected' : ''}>${window.currentSystemLang === 'ar' ? (b.nameAr || b.name) : (b.nameEn || b.name)}</option>`).join("")}
                        </select>
                    </div>
                </div>
                <p id="pageSubtitleText" style="margin: 0;">${t(activePage + 'Subtitle') !== (activePage + 'Subtitle') ? t(activePage + 'Subtitle') : t('systemTitle')}</p>
            </div>

            <!-- Desktop: Search bar -->
            <div class="header-search header-search-desktop">
                <i class="fas fa-search"></i>
                <input type="text" placeholder="${t('searchPlaceholder')}" id="globalSearchInput" onkeyup="handleGlobalSearch(this.value)">
            </div>

            <!-- Desktop: Action buttons -->
            <div class="header-actions">
                <button class="action-icon-btn" onclick="window.toggleMainLanguage()" title="Language / اللغة" id="headerLangToggleBtn" style="position: relative;">
                    <i class="fas fa-globe"></i>
                    <span style="font-size:0.65rem;font-weight:800;display:block;position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);background:var(--primary);color:white;padding:1px 4px;border-radius:4px;line-height:1;font-family:sans-serif;">
                        ${isAr ? 'EN' : 'AR'}
                    </span>
                </button>
                <button class="action-icon-btn" onclick="window.toggleTheme()" title="تغيير المظهر" id="headerThemeToggleBtn">
                    <i class="theme-toggle-icon fas ${isDark ? 'fa-sun' : 'fa-moon'}"></i>
                </button>
                <button class="action-icon-btn" title="${t('reportsTitle')}" onclick="window.location.href='reports.html'">
                    <i class="fas fa-folder"></i>
                </button>
                <div style="position:relative;display:inline-block;" class="notification-bell-wrapper">
                    <button class="action-icon-btn" title="${t('notificationsTitle')}" id="notificationBellBtn" onclick="window.toggleNotificationDropdown(event)">
                        <i class="fas fa-bell"></i>
                        <span class="badge" id="notificationBadgeCount" style="display:none;position:absolute;top:-4px;right:-4px;background:var(--danger);color:white;border-radius:50%;width:16px;height:16px;font-size:0.65rem;display:flex;align-items:center;justify-content:center;font-weight:bold;">0</span>
                    </button>
                    <div class="notifications-dropdown" id="notificationsDropdown">
                        <div class="dropdown-header">
                            <h3>${t('notificationsTitle')}</h3>
                            <button onclick="window.markAllNotificationsRead(); event.stopPropagation();" class="mark-read-btn">${t('markAllRead')}</button>
                        </div>
                        <div class="dropdown-body" id="notificationsList"></div>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:12px;">
                    <div style="text-align:left;display:flex;flex-direction:column;align-items:flex-end;line-height:1.3;">
                        <span id="activeUserNameText" style="font-weight:700;font-size:0.85rem;color:var(--text-main);">${window.currentUser?.name}</span>
                        <span id="activeUserRoleText" style="font-size:0.72rem;color:var(--text-muted);">${userRoleText}</span>
                    </div>
                    <img src="${avatar}" class="profile-avatar" alt="Avatar" id="headerUserAvatar">
                    <button class="action-icon-btn" onclick="window.handleLogout()" title="${t('logout')}" style="background:rgba(239,68,68,0.1);color:var(--danger);border:none;width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:8px;cursor:pointer;transition:var(--transition);">
                        <i class="fas fa-sign-out-alt"></i>
                    </button>
                </div>
            </div>

            <!-- ── Mobile row: hamburger + page title only ── -->
            <div class="mobile-header-row">
                <button class="mobile-menu-btn" id="mobileMenuBtn" onclick="window.openMobileDrawer()" aria-label="القائمة">
                    <i class="fas fa-bars"></i>
                </button>
                <h1 class="mobile-page-title">
                    <i class="fas fa-location-dot page-indicator-icon" style="font-size:1rem;margin-inline-end:6px;"></i>
                    <span>${t(activePage)}</span>
                </h1>
            </div>
        </header>
    `;



    renderNotifications();
    _injectMobileDrawer(activePage);
    syncUnreadNotificationsCount();
}

// ── Mobile Drawer ─────────────────────────────────────────────────────────────
function _injectMobileDrawer(activePage) {
    // Remove stale drawer if already exists
    const old = document.getElementById("mobileDrawer");
    const oldOverlay = document.getElementById("mobileDrawerOverlay");
    if (old) old.remove();
    if (oldOverlay) oldOverlay.remove();

    const isAr = window.currentSystemLang === "ar";
    const isDark = localStorage.getItem("theme") === "dark";

    // Load branches directly from localStorage (window.branches may not be ready yet)
    const branches = window.branches || JSON.parse(localStorage.getItem("branches") || "[]");
    const currentBranch = window.currentBranch || localStorage.getItem("currentBranch") || "main";

    let pathPrefix = '';
    if (window.location.pathname.includes('/web/')) {
        pathPrefix = '../';
    } else if (window.location.pathname.includes('/admin/')) {
        pathPrefix = '../';
    }
    const devPath = window.location.pathname.includes('/web/') ? 'developer-requests.html' : (window.location.pathname.includes('/admin/') ? '../web/developer-requests.html' : 'web/developer-requests.html');

    // Overlay
    const overlay = document.createElement("div");
    overlay.id = "mobileDrawerOverlay";
    overlay.className = "mobile-drawer-overlay";
    overlay.onclick = () => window.closeMobileDrawer();

    // Drawer panel
    const drawer = document.createElement("div");
    drawer.id = "mobileDrawer";
    drawer.className = "mobile-drawer";

    drawer.innerHTML = `
        <!-- Drawer header -->
        <div class="mobile-drawer-header">
            <div style="display:flex;align-items:center;gap:10px;">
                <i class="fas fa-cubes" style="font-size:1.4rem;background:linear-gradient(135deg,var(--primary),var(--secondary));-webkit-background-clip:text;-webkit-text-fill-color:transparent;"></i>
                <span style="font-weight:900;font-size:1.1rem;color:var(--text-main);">${localStorage.getItem("platformName") || "RxFlow"}</span>
            </div>
            <button class="mobile-drawer-close" onclick="window.closeMobileDrawer()"><i class="fas fa-times"></i></button>
        </div>

        <!-- User info -->
        <div class="mobile-drawer-user">
            <img src="${(window.currentUser?.role==='super_admin'||window.currentUser?.username==='admin')
                ? 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=80'
                : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=80'}"
                style="width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid var(--primary-light);" alt="avatar">
            <div>
                <div style="font-weight:700;font-size:0.9rem;color:var(--text-main);">${window.currentUser?.name ?? 'المستخدم'}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">${window.currentUser?.role ?? ''}</div>
            </div>
        </div>

        <div class="mobile-drawer-divider"></div>

        <!-- Branch selector -->
        <p class="mobile-drawer-section-label"><i class="fas fa-store"></i> ${isAr ? 'الفرع الحالي' : 'Active Branch'}</p>
        <select id="mobileDrawerBranchSelect" onchange="window.changeCurrentBranch(this.value)"
            class="mobile-drawer-branch-select">
            ${branches.length > 0
                ? branches.map(b => `<option value="${b.id}" ${b.id === currentBranch ? 'selected' : ''}>${isAr ? (b.nameAr || b.name) : (b.nameEn || b.name)}</option>`).join("")
                : `<option value="main">${isAr ? 'الفرع الرئيسي' : 'Main Branch'}</option>`
            }
        </select>

        <div class="mobile-drawer-divider"></div>

        <!-- Quick actions -->
        <p class="mobile-drawer-section-label"><i class="fas fa-bolt"></i> ${isAr ? 'إجراءات سريعة' : 'Quick Actions'}</p>
        <div class="mobile-drawer-actions">
            <button class="mobile-drawer-action-btn" onclick="window.location.href='${pathPrefix}reports.html'; window.closeMobileDrawer();">
                <i class="fas fa-chart-bar"></i> <span>${isAr ? 'التقارير والإحصائيات' : 'Reports'}</span>
                <i class="fas fa-chevron-left" style="margin-inline-start:auto;font-size:0.72rem;color:var(--text-muted);"></i>
            </button>
            <button class="mobile-drawer-action-btn" onclick="window.location.href='${devPath}'; window.closeMobileDrawer();">
                <i class="fas fa-code-pull-request"></i> <span>${isAr ? 'طلبات التعديلات' : 'Customizations'}</span>
                <i class="fas fa-chevron-left" style="margin-inline-start:auto;font-size:0.72rem;color:var(--text-muted);"></i>
            </button>
            <button class="mobile-drawer-action-btn" onclick="window.location.href='${pathPrefix}settings.html'; window.closeMobileDrawer();">
                <i class="fas fa-cog"></i> <span>${isAr ? 'الإعدادات' : 'Settings'}</span>
                <i class="fas fa-chevron-left" style="margin-inline-start:auto;font-size:0.72rem;color:var(--text-muted);"></i>
            </button>
            <button class="mobile-drawer-action-btn" onclick="window._drawerToggleTheme()" id="drawerThemeBtn">
                <i class="fas ${isDark ? 'fa-sun' : 'fa-moon'} theme-toggle-icon" id="drawerThemeIcon"></i>
                <span id="drawerThemeLabel">${isAr ? (isDark ? 'الوضع المضيء' : 'الوضع الداكن') : (isDark ? 'Light Mode' : 'Dark Mode')}</span>
            </button>
            <button class="mobile-drawer-action-btn" onclick="window.toggleMainLanguage();">
                <i class="fas fa-globe"></i> <span>${isAr ? 'English' : 'عربي'}</span>
                <span class="mobile-drawer-badge">${isAr ? 'EN' : 'AR'}</span>
            </button>
        </div>

        <div class="mobile-drawer-divider"></div>

        <!-- Notifications (simple button) -->
        <button class="mobile-drawer-action-btn" onclick="const notifUrl = window.location.pathname.includes('.html') ? '${pathPrefix}messages.html' : '/messages'; window.location.href=notifUrl; window.closeMobileDrawer();" style="padding:1rem 1.25rem;border-radius:0;border-bottom:1px solid var(--panel-border);width:100%;">
            <i class="fas fa-bell" style="color:var(--primary);width:18px;text-align:center;"></i>
            <span style="font-weight:700;">${isAr ? 'الإشعارات' : 'Notifications'}</span>
            <span id="mobileDrawerNotifBadge" style="display:none;margin-inline-start:6px;background:var(--danger);color:white;border-radius:10px;padding:1px 8px;font-size:0.65rem;font-weight:800;font-family:sans-serif;"></span>
            <i class="fas ${isAr ? 'fa-chevron-left' : 'fa-chevron-right'}" style="margin-inline-start:auto;font-size:0.72rem;color:var(--text-muted);"></i>
        </button>

        <!-- Logout -->
        <button class="mobile-drawer-logout" onclick="window.handleLogout()">
            <i class="fas fa-sign-out-alt"></i>
            <span>${isAr ? 'تسجيل الخروج' : 'Logout'}</span>
        </button>
    `;

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    // Fill notifications badge count
    _refreshDrawerNotifs();
}

// Toggle theme from drawer — updates icon+label live without rebuilding
window._drawerToggleTheme = function() {
    window.toggleTheme();
    const nowDark = localStorage.getItem("theme") === "dark";
    const isAr = window.currentSystemLang === "ar";
    const icon = document.getElementById("drawerThemeIcon");
    const label = document.getElementById("drawerThemeLabel");
    if (icon) icon.className = `fas ${nowDark ? 'fa-sun' : 'fa-moon'} theme-toggle-icon`;
    if (label) label.textContent = isAr ? (nowDark ? 'الوضع المضيء' : 'الوضع الداكن') : (nowDark ? 'Light Mode' : 'Dark Mode');
};

// Toggle notifications section open/close
window._toggleDrawerNotifs = function() {
    const list = document.getElementById("mobileDrawerNotifList");
    const chevron = document.getElementById("drawerNotifChevron");
    if (!list) return;
    const isOpen = list.style.display === "flex";
    list.style.display = isOpen ? "none" : "flex";
    if (chevron) chevron.style.transform = isOpen ? "" : "rotate(180deg)";
    if (!isOpen) _refreshDrawerNotifs();
};

function _refreshDrawerNotifs() {
    const badge = document.getElementById("mobileDrawerNotifBadge");
    try {
        const notifs = JSON.parse(localStorage.getItem("notifications") || "[]");
        const unread = notifs.filter(n => !n.read).length;
        if (badge) { badge.textContent = unread; badge.style.display = unread ? "inline-flex" : "none"; }

        const list = document.getElementById("mobileDrawerNotifList");
        if (!list) return;
        if (notifs.length === 0) {
            list.innerHTML = `<p style="font-size:0.78rem;color:var(--text-muted);text-align:center;padding:10px 0;">لا توجد إشعارات</p>`;
            return;
        }
        list.innerHTML = notifs.slice(0, 6).map(n => `
            <div style="background:var(--bg-card);border:1px solid var(--panel-border);border-radius:10px;padding:9px 12px;font-size:0.78rem;color:var(--text-main);${!n.read ? 'border-inline-start:3px solid var(--primary);' : ''}">
                <div style="font-weight:600;">${n.text || n.message || ''}</div>
                <div style="font-size:0.68rem;color:var(--text-muted);margin-top:2px;">${n.time || ''}</div>
            </div>
        `).join("");
    } catch(e) {}
}



window.openMobileDrawer = function() {
    document.getElementById("mobileDrawer")?.classList.add("open");
    document.getElementById("mobileDrawerOverlay")?.classList.add("active");
    document.body.style.overflow = "hidden";
    _refreshDrawerNotifs();
};

window.closeMobileDrawer = function() {
    document.getElementById("mobileDrawer")?.classList.remove("open");
    document.getElementById("mobileDrawerOverlay")?.classList.remove("active");
    document.body.style.overflow = "";
};

document.addEventListener("keydown", e => { if (e.key === "Escape") window.closeMobileDrawer(); });


// 6. Common UI Actions
window.toggleTheme = function() {
    const isDark = document.body.classList.toggle("dark");
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
    
    const icons = document.querySelectorAll(".theme-toggle-icon");
    icons.forEach(i => {
        i.className = isDark ? "theme-toggle-icon fas fa-sun" : "theme-toggle-icon fas fa-moon";
    });
};

window.changeCurrentBranch = function(val) {
    localStorage.setItem("currentBranch", val);
    window.currentBranch = val;
    
    // Sync all branch select elements
    const sBranchSelect = document.getElementById("sidebarBranchSelect");
    if (sBranchSelect) sBranchSelect.value = val;

    const mBranchSelect = document.getElementById("mobileDrawerBranchSelect");
    if (mBranchSelect) mBranchSelect.value = val;

    const hBranchSelect = document.getElementById("headerBranchSelect");
    if (hBranchSelect) hBranchSelect.value = val;
    
    const pBranchSelect = document.getElementById("posBranchSelect");
    if (pBranchSelect) {
        pBranchSelect.value = val;
        pBranchSelect.dispatchEvent(new Event('change'));
    }
    
    const isAr = window.currentSystemLang === "ar";
    const branches = window.branches || JSON.parse(localStorage.getItem("branches") || "[]");
    const branch = branches.find(b => b.id === val);
    const branchName = branch ? (isAr ? (branch.nameAr || branch.name) : (branch.nameEn || branch.name)) : val;
    window.showToast(isAr ? `✅ تم تغيير الفرع النشط إلى: ${branchName}` : `✅ Active branch changed to: ${branchName}`);
};

window.handleLogout = function() {
    localStorage.removeItem("currentUser");
    const redirectPath = window.location.pathname.includes("/admin/") ? "../login.html" : "login.html";
    window.location.replace(redirectPath);
};

window.showToast = function(message) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<i class="fas fa-check-circle" style="color: var(--primary); margin-left: 8px;"></i> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 300);
    }, 4000);
};

window.formatCurrency = function(val) {
    if (val === undefined || val === null) val = 0;
    return val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ج.م";
};

window.logActivity = function(type, detail) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString("ar-EG", { hour: '2-digit', minute: '2-digit', hour12: true });
    const dateStr = now.toLocaleDateString("ar-EG", { year: 'numeric', month: '2-digit', day: '2-digit' });
    window.activities.unshift({
        type: type,
        detail: detail,
        time: timeStr,
        date: dateStr,
        user: window.currentUser ? window.currentUser.name : "النظام"
    });
    localStorage.setItem("activities", JSON.stringify(window.activities));
};

window.isNearExpiry = function(expiryDateStr) {
    const expiryDate = new Date(expiryDateStr);
    const currentDate = new Date("2026-06-17");
    const diffTime = expiryDate - currentDate;
    const diffMonths = diffTime / (1000 * 60 * 60 * 24 * 30.44);
    return diffMonths <= 9;
};

// Global search bar redirect to POS or Inventory if search matched
window.handleGlobalSearch = function(val) {
    if (!val) return;
    if (typeof window.searchPOSProducts === 'function') {
        window.searchPOSProducts(val);
    } else if (typeof window.renderInventoryTable === 'function') {
        const input = document.getElementById("inventorySearchInput");
        if (input) {
            input.value = val;
            window.renderInventoryTable();
        }
    }
};

// 7. Notification Manager
window.toggleNotificationDropdown = function(e) {
    e.stopPropagation();
    const dropdown = document.getElementById("notificationsDropdown");
    if (dropdown) dropdown.classList.toggle("active");
};

window.markAllNotificationsRead = async function() {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    try {
        await fetch('/notifications/read-all', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken || ''
            }
        });
    } catch (e) {
        console.warn("API mark-all-read failed, updating locally", e);
    }
    if (Array.isArray(window.notifications)) {
        window.notifications.forEach(n => n.read = true);
    }
    localStorage.setItem("notifications", JSON.stringify(window.notifications || []));
    renderNotifications();
    if (typeof window.showToast === "function") {
        window.showToast("تم تحديد جميع التنبيهات كمقروءة");
    }
};

function renderNotifications() {
    const list = document.getElementById("notificationsList");
    const badge = document.getElementById("notificationBadgeCount");
    if (!list) return;
    
    list.innerHTML = "";
    const notifs = window.notifications || [];
    const unread = notifs.filter(n => !n.read);
    
    if (badge) {
        if (unread.length > 0) {
            badge.innerText = unread.length;
            badge.style.display = "flex";
        } else {
            badge.style.display = "none";
        }
    }
    
    if (notifs.length === 0) {
        list.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.82rem;">لا توجد تنبيهات حالياً.</div>`;
        return;
    }
    
    notifs.forEach(n => {
        const item = document.createElement("div");
        item.className = `notification-item ${n.read ? 'read' : ''}`;
        
        let iconHtml = '<i class="fas fa-info-circle text-info"></i>';
        if (n.type === 'expiry') iconHtml = '<i class="fas fa-exclamation-circle text-danger" style="color: var(--danger);"></i>';
        if (n.type === 'stock') iconHtml = '<i class="fas fa-arrow-down text-warning" style="color: var(--warning);"></i>';
        
        item.innerHTML = `
            ${iconHtml}
            <div class="notification-content">
                <div class="notification-title">${n.title || 'تنبيه'} <span class="notification-time">${n.time || ''}</span></div>
                <div class="notification-text">${n.text || n.content || ''}</div>
            </div>
        `;
        list.appendChild(item);
    });
}

function updateExpiryAndStockWarnings() {
    if (!window.products || !Array.isArray(window.products)) return;
    if (!window.notifications || !Array.isArray(window.notifications)) {
        window.notifications = [];
    }
    let hasChanged = false;
    
    window.products.forEach(p => {
        p.batches.forEach(b => {
            if (window.isNearExpiry(b.expiryDate)) {
                const exists = window.notifications.some(n => n.text.includes(b.batchNo));
                if (!exists) {
                    window.notifications.unshift({
                        id: Date.now() + Math.random(),
                        type: "expiry",
                        title: "تنبيه صلاحية قريبة",
                        text: `الصنف ${p.tradeName} (شحنة ${b.batchNo}) ينتهي في تاريخ ${b.expiryDate}`,
                        read: false,
                        time: "الآن"
                    });
                    hasChanged = true;
                }
            }
        });
        
        if (p.boxQty <= p.minStock) {
            const exists = window.notifications.some(n => n.text.includes(p.tradeName) && n.type === 'stock');
            if (!exists) {
                window.notifications.unshift({
                    id: Date.now() + Math.random(),
                    type: "stock",
                    title: "مستوى مخزون حرج",
                    text: `الصنف ${p.tradeName} وصل للحد الأدنى للمخزون المتبقي (${p.boxQty} عبوة)`,
                    read: false,
                    time: "الآن"
                });
                hasChanged = true;
            }
        }
    });
    
    if (hasChanged) {
        localStorage.setItem("notifications", JSON.stringify(window.notifications));
        renderNotifications();
    }
}

// 8. Copilot AI Manager
const chatHistory = [
    { sender: "bot", msg: "أهلاً بك! أنا الصيدلي الذكي المساعد لك (Copilot). كيف يمكنني خدمتك اليوم في تحليل المخزون أو إحصاء المبيعات؟" }
];

window.toggleAIChat = function() {
    const windowEl = document.getElementById("aiChatWindow");
    if (windowEl) windowEl.classList.toggle("active");
    
    const dot = document.querySelector(".ai-trigger .ping-dot");
    if (dot) dot.style.display = "none";
};

window.sendAIChat = function() {
    const input = document.getElementById("aiChatInput");
    if (!input) return;
    const val = input.value.trim();
    if (!val) return;
    
    chatHistory.push({ sender: "user", msg: val });
    input.value = "";
    renderAIChatMessages();
    
    setTimeout(() => {
        let reply = "أعتذر، لم أفهم سؤالك بوضوح. هل تسأل عن النواقص، أو بدائل الأدوية، أو الفواتير المعلقة، أو تقرير مبيعات الدرج؟";
        const query = val.toLowerCase();
        
        if (query.includes("ناقص") || query.includes("نواقص") || query.includes("عجز")) {
            const shortages = window.products.filter(p => p.boxQty <= p.minStock);
            reply = `لدينا حالياً عدد <strong>${shortages.length}</strong> أصناف تحت حد الأمان المطلوب. أهمها: <br>` +
                    shortages.map(p => `- ${p.tradeName} (متبقي ${p.boxQty} علب فقط)`).join("<br>");
        } else if (query.includes("معلق") || query.includes("سلة معلقة") || query.includes("الفواتير المعلقة")) {
            const suspended = JSON.parse(localStorage.getItem("suspendedCarts")) || [];
            if (suspended.length === 0) {
                reply = "لا توجد أي فواتير معلقة حالياً في سلة البيع.";
            } else {
                reply = `يوجد حالياً عدد <strong>${suspended.length}</strong> فواتير معلقة في السلة:<br>` +
                        suspended.map(s => `- <strong>${s.refName}</strong> (${s.cart.length} أصناف بقيمة ${(s.cart.reduce((sum,item)=>sum + item.product.prices[0].val*item.qty, 0)).toFixed(2)} ج.م)`).join("<br>");
            }
        } else if (query.includes("مرتجع") || query.includes("المرتجعات") || query.includes("إرجاع")) {
            const returnedInvoices = window.salesHistory.filter(s => s.returned === true);
            const totalRefunded = returnedInvoices.reduce((acc, sale) => acc + sale.customerPays, 0);
            if (returnedInvoices.length === 0) {
                reply = "لم يتم إجراء أي عمليات مرتجع مبيعات لليوم.";
            } else {
                reply = `تم إرجاع عدد <strong>${returnedInvoices.length}</strong> فواتير اليوم بإجمالي مسترد <strong>${window.formatCurrency(totalRefunded)}</strong>.`;
            }
        } else if (query.includes("بديل") || query.includes("بدائل")) {
            const cleanQuery = val.replace(/بديل|بدائل/g, "").trim();
            if (cleanQuery) {
                const target = window.products.find(p => p.tradeName.toLowerCase().includes(cleanQuery.toLowerCase()) || cleanQuery.toLowerCase().includes(p.tradeName.toLowerCase()));
                if (target) {
                    const alternatives = window.products.filter(p => p.activeIngredient === target.activeIngredient && p.id !== target.id);
                    if (alternatives.length > 0) {
                        reply = `بدائل الدواء <strong>${target.tradeName}</strong> (التي تحتوي على المادة الفعالة: ${target.activeIngredient}) هي:<br>` +
                                alternatives.map(p => `- <strong>${p.tradeName}</strong> (سعر البيع: ${p.prices[0].val.toFixed(2)} ج.م - المخزون: ${p.boxQty} علب)`).join("<br>");
                    } else {
                        reply = `لم نجد بدائل مسجلة بنفس المادة الفعالة (${target.activeIngredient}) للدواء <strong>${target.tradeName}</strong>.`;
                    }
                } else {
                    reply = `عذراً، لم أجد دواء مسجلاً باسم "${cleanQuery}" للبحث عن بدائل له.`;
                }
            } else {
                reply = "يرجى كتابة اسم الدواء بعد كلمة 'بديل' (مثال: بديل بنادول).";
            }
        } else if (query.includes("مبيعات") || query.includes("إيراد") || query.includes("ربح")) {
            const total = window.salesHistory.reduce((acc, sale) => acc + sale.customerPays, 0);
            reply = `إجمالي المقبوضات النقدية بالدرج لوردية اليوم هو <strong>${window.formatCurrency(total)}</strong>. وهناك شحنات مسجلة بالآجل لشركات التوريد بقيمة ${window.formatCurrency(window.purchaseInvoices.reduce((a,c)=>a+c.total,0))}.`;
        } else if (query.includes("أوجمنتين") || query.includes("مضاد")) {
            const aug = window.products.find(p => p.id === 3);
            reply = `أوجمنتين 1 جرام متوفر منه علبتين فقط بالتشغيلة B-AUG26 وتنتهي صلاحيتها في 2026-02-10. سعر العلبة للجمهور هو 99.00 ج.م.`;
        }
        
        chatHistory.push({ sender: "bot", msg: reply });
        renderAIChatMessages();
    }, 1000);
};

window.handleAIChatKey = function(e) {
    if (e.key === "Enter") {
        window.sendAIChat();
    }
};

function renderAIChatMessages() {
    const body = document.getElementById("aiChatBody");
    if (!body) return;
    body.innerHTML = chatHistory.map(ch => `<div class="ai-message ${ch.sender}">${ch.msg}</div>`).join("");
    body.scrollTop = body.scrollHeight;
}

window.closeModal = function(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove("active");
};

// Close modals on backdrop click
document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal")) {
        e.target.classList.remove("active");
    }
});

// Expose internal functions to the global scope
window.initDatabase = initDatabase;
window.getPageLabel = getPageLabel;
window.t = t;
window.renderSidebar = renderSidebar;
window.renderHeader = renderHeader;
window.renderNotifications = renderNotifications;
window.updateExpiryAndStockWarnings = updateExpiryAndStockWarnings;
window.renderAIChatMessages = renderAIChatMessages;

})();
