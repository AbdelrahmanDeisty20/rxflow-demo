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
        stripsPerBox: 2,
        activeIngredient: "Paracetamol",
        image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 101, batchNo: "B-PAN27", expiryDate: "2027-06-15", qty: 12 }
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
        stripsPerBox: 2,
        activeIngredient: "Paracetamol",
        image: "https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 102, batchNo: "B-CONG27", expiryDate: "2027-02-10", qty: 8 }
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
        boxQty: 6,
        unitType: "box",
        stripsPerBox: 2,
        activeIngredient: "Amoxicillin",
        image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 1031, batchNo: "B-AUG26", expiryDate: "2026-02-10", qty: 2 },
            { id: 103, batchNo: "B-AUG27", expiryDate: "2027-09-15", qty: 4 }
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
        stripsPerBox: 1,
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
        stripsPerBox: 1,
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
        stripsPerBox: 2,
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
        stripsPerBox: 3,
        activeIngredient: "Ibuprofen",
        image: "https://images.unsplash.com/photo-1607619056574-7b8d304f3c6f?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 107, batchNo: "B-IBU27", expiryDate: "2027-11-20", qty: 4 }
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
        stripsPerBox: 3,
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
    },
    {
        id: 9,
        tradeName: "سبترين دي إس أقراص (منتهي للعرض)",
        scientificName: "Sulfamethoxazole + Trimethoprim",
        barcode: "62840000009",
        category: "medicines",
        boxQty: 3,
        unitType: "box",
        stripsPerBox: 2,
        activeIngredient: "Co-trimoxazole",
        image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=150",
        batches: [
            { id: 109, batchNo: "B-SEP25", expiryDate: "2026-02-10", qty: 3 }
        ],
        prices: [
            { type: "sell", val: 28.00 },
            { type: "cost", val: 20.00 },
            { type: "insurance", val: 26.00 }
        ],
        minStock: 4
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
    if (!localStorage.getItem("products")) {
        localStorage.setItem("products", JSON.stringify(INITIAL_PRODUCTS));
        localStorage.setItem("rxCatalogMigrationV2", "1");
    } else if (localStorage.getItem("rxCatalogMigrationV2") !== "1") {
        // Self-heal existing browser storage: add stripsPerBox, refresh stale 2026 demo dates, add expired demo item #9
        try {
            const saved = JSON.parse(localStorage.getItem("products")) || [];
            const seedById = Object.fromEntries(INITIAL_PRODUCTS.map(p => [p.id, p]));
            const upgraded = saved.map(p => {
                const seed = seedById[p.id];
                const stripsPerBox = p.stripsPerBox || (seed ? seed.stripsPerBox : (p.unitType === "box" ? 2 : 1));
                let batches = p.batches;
                let boxQty = p.boxQty;
                if (seed && Array.isArray(batches) && batches.some(b => [101, 102, 103, 107].includes(b.id) && b.expiryDate < "2027-01-01")) {
                    batches = seed.batches;
                    if (p.id === 3) boxQty = seed.boxQty;
                }
                return { ...p, stripsPerBox, batches, boxQty };
            });
            if (!upgraded.some(p => p.id === 9)) {
                upgraded.push(seedById[9]);
            }
            localStorage.setItem("products", JSON.stringify(upgraded));
            localStorage.setItem("rxCatalogMigrationV2", "1");
        } catch (e) {}
    }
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

// Top-Nav "More" Dropdown toggle & outside click handler
window.toggleRxMoreMenu = function(e) {
    if (e) e.stopPropagation();
    const dd = document.getElementById("rxMoreMenuDropdown");
    if (dd) dd.classList.toggle("open");
};

document.addEventListener("click", function(e) {
    const dd = document.getElementById("rxMoreMenuDropdown");
    const btn = document.getElementById("rxMoreMenuBtn");
    if (dd && dd.classList.contains("open")) {
        if (!dd.contains(e.target) && (!btn || !btn.contains(e.target))) {
            dd.classList.remove("open");
        }
    }
});

// ── Mobile Drawer ─────────────────────────────────────────────────────────────
function _injectMobileDrawer(activePage) {
    // Remove stale drawer if already exists
    const old = document.getElementById("mobileDrawer");
    const oldOverlay = document.getElementById("mobileDrawerOverlay");
    if (old) old.remove();
    if (oldOverlay) oldOverlay.remove();

    const isAr = (document.documentElement.lang || window.currentSystemLang || "ar") === "ar";
    const isDark = document.documentElement.classList.contains("dark") || localStorage.getItem("theme") === "dark";

    const headerSelect = document.getElementById("headerBranchSelect");
    const branches = window.branches || JSON.parse(localStorage.getItem("branches") || "[]");
    const currentBranch = (headerSelect && headerSelect.value) || window.currentBranch || localStorage.getItem("currentBranch") || "main";
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";

    try {
        const pSettings = JSON.parse(localStorage.getItem("platformSettings") || "null");
        if (pSettings) {
            const bEl = document.getElementById("rxTopnavBrandName");
            const brandCandidate = (isAr ? pSettings.platformName : (pSettings.platformNameEn || pSettings.platformName)) || "RxFlow";
            const activeName = brandCandidate.length > 14 ? (pSettings.platformName || "RxFlow") : brandCandidate;
            if (bEl && activeName) bEl.textContent = activeName;
            if (pSettings.logo) {
                const img = document.getElementById("rxTopnavLogoImg");
                const ico = document.getElementById("rxTopnavDefaultIcon");
                if (img && ico) { img.src = pSettings.logo; img.style.display = "block"; ico.style.display = "none"; }
            }
        }
    } catch(e) {}

    const userName = document.getElementById("activeUserNameText")?.textContent?.trim() || window.currentUser?.name || (isAr ? "المستخدم" : "User");
    const userRole = document.getElementById("activeUserRoleText")?.textContent?.trim() || window.currentUser?.role || "";
    const brandTitle = document.getElementById("rxTopnavBrandName")?.textContent?.trim() || localStorage.getItem("platformName") || "RxFlow";

    const topNavLinks = Array.from(document.querySelectorAll("#rxSidebarNav a.rx-sidebar-link, #rxTopnav .rx-topnav-links > li > a.rx-topnav-link, #rxTopnav #rxMoreMenuDropdown > a"));
    const drawerNavHtml = topNavLinks.length > 0
        ? topNavLinks.map(a => {
            const href = a.getAttribute("href") || "#";
            const iconClass = a.querySelector("i")?.className || "fas fa-circle";
            const label = a.getAttribute("data-short-label") || a.querySelector("span")?.textContent?.trim() || a.textContent.trim();
            const isActive = a.classList.contains("active") || a.closest("li")?.classList.contains("active");
            return `<a href="${href}" class="mobile-drawer-nav-link ${isActive ? 'active' : ''}" onclick="if(!this.getAttribute('data-rx-locked-mod')) window.closeMobileDrawer()"><i class="${iconClass}"></i><span>${label}</span></a>`;
        }).join("")
        : `
            <a href="/dashboard" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-chart-line"></i><span>${isAr ? 'الرئيسية' : 'Dashboard'}</span></a>
            <a href="/pos" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-cash-register"></i><span>${isAr ? 'نقطة البيع' : 'POS'}</span></a>
            <a href="/prescription" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-file-medical"></i><span>${isAr ? 'الروشتات' : 'Prescriptions'}</span></a>
            <a href="/inventory" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-boxes"></i><span>${isAr ? 'المخزون' : 'Inventory'}</span></a>
            <a href="/patients" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-file-invoice-dollar"></i><span>${isAr ? 'المرضى' : 'Patients'}</span></a>
            <a href="/purchases" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-truck"></i><span>${isAr ? 'المشتريات' : 'Purchases'}</span></a>
            <a href="/reports" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-chart-pie"></i><span>${isAr ? 'التقارير' : 'Reports'}</span></a>
            <a href="/shifts" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-clock"></i><span>${isAr ? 'الورديات' : 'Shifts'}</span></a>
            <a href="/branches" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-store"></i><span>${isAr ? 'الفروع' : 'Branches'}</span></a>
            <a href="/messages" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-paper-plane"></i><span>${isAr ? 'الرسائل' : 'Messages'}</span></a>
            <a href="/users" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-users-cog"></i><span>${isAr ? 'المستخدمين' : 'Users'}</span></a>
            <a href="/settings" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-cog"></i><span>${isAr ? 'الإعدادات' : 'Settings'}</span></a>
            <a href="/admin" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-server"></i><span>${isAr ? 'الإدارة العامة للمؤسسة' : 'Owner Admin'}</span></a>
            <a href="/" class="mobile-drawer-nav-link" onclick="window.closeMobileDrawer()"><i class="fas fa-home"></i><span>${isAr ? 'الواجهة الترحيبية للموقع' : 'Landing Page'}</span></a>
        `;

    const branchOptionsHtml = headerSelect
        ? headerSelect.innerHTML
        : (branches.length > 0
            ? branches.map(b => `<option value="${b.id}" ${b.id === currentBranch ? 'selected' : ''}>${isAr ? (b.nameAr || b.name) : (b.nameEn || b.name)}</option>`).join("")
            : `<option value="main">${isAr ? 'الفرع الرئيسي' : 'Main Branch'}</option>`);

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
                <span class="rx-topnav-logo-badge" style="width:28px;height:28px;border-radius:7px;font-size:0.85rem;"><i class="fas fa-capsules"></i></span>
                <span style="font-weight:800;font-size:1.05rem;color:var(--text-main);">${brandTitle}</span>
            </div>
            <button class="mobile-drawer-close" onclick="window.closeMobileDrawer()"><i class="fas fa-times"></i></button>
        </div>

        <!-- User info -->
        <div class="mobile-drawer-user">
            <div class="mobile-drawer-user-avatar" style="width:38px;height:38px;border-radius:9px;background:var(--primary-glow);color:var(--primary);display:flex;align-items:center;justify-content:center;font-weight:800;flex-shrink:0;">
                <i class="fas fa-user-md"></i>
            </div>
            <div style="min-width:0;flex:1;">
                <div id="drawerUserNameText" style="font-weight:700;font-size:0.88rem;color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${userName}</div>
                <div id="drawerUserRoleText" style="font-size:0.72rem;color:var(--primary);font-weight:700;">${userRole}</div>
            </div>
        </div>

        <div class="mobile-drawer-divider"></div>

        <!-- 9-Role Live RBAC Switcher (Client Permission Preview) -->
        <p class="mobile-drawer-section-label"><i class="fas fa-user-shield"></i> ${isAr ? 'تبديل الدور (معاينة الصلاحيات)' : 'Switch Role (Live RBAC)'}</p>
        <div class="mobile-drawer-roles-grid" id="mobileDrawerRoleGrid">${window.buildRxRoleGridHtml ? window.buildRxRoleGridHtml('drawer') : ''}</div>

        <div class="mobile-drawer-divider"></div>

        <!-- Full Navigation Grid -->
        <p class="mobile-drawer-section-label"><i class="fas fa-compass"></i> ${isAr ? 'التنقل السريع' : 'Navigation'}</p>
        <div class="mobile-drawer-nav">${drawerNavHtml}</div>

        <div class="mobile-drawer-divider"></div>

        <!-- Branch selector -->
        <p class="mobile-drawer-section-label"><i class="fas fa-store"></i> ${isAr ? 'الفرع الحالي' : 'Active Branch'}</p>
        <select id="mobileDrawerBranchSelect" onchange="window.changeCurrentBranch(this.value)"
            class="mobile-drawer-branch-select">${branchOptionsHtml}</select>

        <div class="mobile-drawer-divider"></div>

        <!-- Quick preferences -->
        <p class="mobile-drawer-section-label"><i class="fas fa-bolt"></i> ${isAr ? 'إجراءات سريعة' : 'Quick Actions'}</p>
        <div class="mobile-drawer-actions">
            <a class="mobile-drawer-action-btn" href="${window.__rxDemoUrl ? window.__rxDemoUrl('/') : '/'}" style="text-decoration:none;" onclick="window.closeMobileDrawer()">
                <i class="fas fa-home" style="color:#0ea5e9;"></i> <span>${isAr ? 'الواجهة الترحيبية للموقع' : 'Back to Site Home'}</span>
            </a>
            <a class="mobile-drawer-action-btn" href="${window.__rxDemoUrl ? window.__rxDemoUrl('/admin') : '/admin'}" style="text-decoration:none;" onclick="window.closeMobileDrawer()">
                <i class="fas fa-server" style="color:var(--primary);"></i> <span>${isAr ? 'الإدارة العامة للمؤسسة' : 'Platform Owner Admin'}</span>
            </a>
            <button class="mobile-drawer-action-btn" onclick="window.closeMobileDrawer(); window.openCommandSearchModal?.();">
                <i class="fas fa-search"></i> <span>${isAr ? 'بحث سريع في المنصة' : 'Quick Search'}</span>
                <span class="mobile-drawer-badge">Ctrl K</span>
            </button>
            <button class="mobile-drawer-action-btn" onclick="window._drawerToggleTheme()" id="drawerThemeBtn">
                <i class="fas ${isDark ? 'fa-sun' : 'fa-moon'} theme-toggle-icon" id="drawerThemeIcon"></i>
                <span id="drawerThemeLabel">${isAr ? (isDark ? 'الوضع المضيء' : 'الوضع الداكن') : (isDark ? 'Light Mode' : 'Dark Mode')}</span>
            </button>
            ${csrfToken
                ? `<a class="mobile-drawer-action-btn" href="${window.__rxDemoUrl ? window.__rxDemoUrl('/getLang/' + (isAr ? 'en' : 'ar')) : ('/getLang/' + (isAr ? 'en' : 'ar'))}" style="text-decoration:none;"><i class="fas fa-globe"></i> <span>${isAr ? 'English' : 'عربي'}</span><span class="mobile-drawer-badge">${isAr ? 'EN' : 'AR'}</span></a>`
                : `<button class="mobile-drawer-action-btn" onclick="window.toggleMainLanguage();"><i class="fas fa-globe"></i> <span>${isAr ? 'English' : 'عربي'}</span><span class="mobile-drawer-badge">${isAr ? 'EN' : 'AR'}</span></button>`
            }
        </div>

        <!-- Logout -->
        ${csrfToken
            ? `<form action="/logout" method="POST" style="margin:0;"><input type="hidden" name="_token" value="${csrfToken}"><button type="submit" class="mobile-drawer-logout"><i class="fas fa-sign-out-alt"></i><span>${isAr ? 'تسجيل الخروج' : 'Logout'}</span></button></form>`
            : `<button class="mobile-drawer-logout" onclick="window.handleLogout()"><i class="fas fa-sign-out-alt"></i><span>${isAr ? 'تسجيل الخروج' : 'Logout'}</span></button>`
        }
    `;

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    const drawerSelect = document.getElementById("mobileDrawerBranchSelect");
    if (drawerSelect) drawerSelect.value = currentBranch;

    if (typeof window.applyRxRolePermissionsToUI === "function") {
        window.applyRxRolePermissionsToUI();
    }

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
    if (typeof window.openRxSidebarDrawer === "function" && window.openRxSidebarDrawer()) {
        return;
    }
    document.getElementById("mobileDrawer")?.classList.add("open");
    document.getElementById("mobileDrawerOverlay")?.classList.add("active");
    document.body.style.overflow = "hidden";
    _refreshDrawerNotifs();
};

window.closeMobileDrawer = function() {
    if (typeof window.closeRxSidebarDrawer === "function" && document.getElementById("rxSidebarNav")) {
        window.closeRxSidebarDrawer();
    }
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

    const rBranchSelect = document.getElementById("rxSidebarMobileBranchSelect");
    if (rBranchSelect) rBranchSelect.value = val;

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
    const isAr = (document.documentElement.lang || window.currentSystemLang || "ar") === "ar";
    return Number(val).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + (isAr ? " ج.م" : " EGP");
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
    const query = val || "";
    if (typeof window.searchPOSProducts === 'function') {
        const posInput = document.getElementById("posSearchInput");
        if (posInput && posInput.value !== query) posInput.value = query;
        window.searchPOSProducts(query);
    } else if (typeof window.renderInventoryTable === 'function') {
        const input = document.getElementById("inventorySearchInput");
        if (input) {
            input.value = query;
            window.renderInventoryTable();
        }
    }
};

// 7. Notification Manager
window.fetchHeaderNotifications = async function() {
    try {
        const response = await fetch('/notifications/data', {
            headers: {
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            }
        });
        if (response.ok) {
            const data = await response.json();
            if (data.success && Array.isArray(data.notifications)) {
                window.notifications = data.notifications;
                window.renderNotifications(data.unread_count);
                return;
            }
        }
    } catch (e) {
        console.warn("Server notifications fetch skipped, using local state", e);
    }
    window.renderNotifications();
};

window.toggleNotificationDropdown = function(e) {
    if (e) e.stopPropagation();
    const dropdown = document.getElementById("notificationsDropdown");
    if (dropdown) {
        const isActive = dropdown.classList.toggle("active");
        if (isActive) {
            window.fetchHeaderNotifications();
        }
    }
};

document.addEventListener("click", function(e) {
    const dropdown = document.getElementById("notificationsDropdown");
    const bellBtn = document.getElementById("notificationBellBtn");
    if (dropdown && dropdown.classList.contains("active")) {
        if (!dropdown.contains(e.target) && bellBtn && !bellBtn.contains(e.target)) {
            dropdown.classList.remove("active");
        }
    }
});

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
    window.renderNotifications(0);
    const isAr = (window.currentSystemLang === "ar");
    if (typeof window.showToast === "function") {
        window.showToast(isAr ? "تم تحديد جميع التنبيهات كمقروءة" : "All notifications marked as read");
    }
};

window.renderNotifications = function(forcedUnreadCount) {
    const list = document.getElementById("notificationsList");
    const badge = document.getElementById("notificationBadgeCount");
    const notifs = window.notifications || [];
    const unread = notifs.filter(n => !n.read);
    const count = (typeof forcedUnreadCount === 'number') ? forcedUnreadCount : unread.length;
    
    if (badge) {
        if (count > 0) {
            badge.innerText = count > 99 ? '99+' : count;
            badge.style.display = "flex";
        } else {
            badge.style.display = "none";
        }
    }

    if (!list) return;
    
    list.innerHTML = "";
    
    if (notifs.length === 0) {
        const isAr = (window.currentSystemLang === "ar");
        list.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.82rem;">${isAr ? "لا توجد تنبيهات حالياً." : "No notifications currently."}</div>`;
        return;
    }
    
    notifs.forEach(n => {
        const item = document.createElement("div");
        item.className = `notification-item ${n.read ? 'read' : 'unread'}`;
        
        let iconHtml = '<i class="fas fa-info-circle text-info" style="color: var(--primary);"></i>';
        if (n.type === 'expiry') iconHtml = '<i class="fas fa-exclamation-circle text-danger" style="color: var(--danger);"></i>';
        if (n.type === 'stock') iconHtml = '<i class="fas fa-arrow-down text-warning" style="color: var(--warning, #f59e0b);"></i>';
        
        item.innerHTML = `
            ${iconHtml}
            <div class="notification-content">
                <div class="notification-title" style="display: flex; justify-content: space-between; font-weight: 700; font-size: 0.82rem; color: var(--text-main);">
                    <span>${n.title || 'تنبيه'}</span>
                    <span class="notification-time" style="font-size: 0.7rem; color: var(--text-muted); font-weight: 400;">${n.time || ''}</span>
                </div>
                <div class="notification-text" style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">${n.text || n.content || ''}</div>
            </div>
        `;
        list.appendChild(item);
    });
};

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
    
    // Add thinking bubble
    chatHistory.push({ sender: "bot", msg: '<i class="fas fa-spinner fa-spin"></i> جاري التفكير...' });
    renderAIChatMessages();
    
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    
    fetch('/chatbot/send', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        },
        body: JSON.stringify({ message: val })
    })
    .then(response => {
        if (!response.ok) throw new Error("Server error");
        return response.json();
    })
    .then(data => {
        // Remove thinking bubble
        chatHistory.pop();
        
        if (data.status === 'success') {
            chatHistory.push({ sender: "bot", msg: data.reply });
        } else {
            fallbackLocalAI(val);
        }
        renderAIChatMessages();
    })
    .catch(error => {
        // Remove thinking bubble
        chatHistory.pop();
        
        fallbackLocalAI(val);
        renderAIChatMessages();
    });
};

function fallbackLocalAI(val) {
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
}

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
