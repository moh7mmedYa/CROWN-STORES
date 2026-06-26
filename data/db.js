const users = [
  { id: 1, name: 'Mohammed Yasir', username: 'director', password: '1234', role: 'director',   branch: null },
  { id: 2, name: 'Mazin Ahmed',    username: 'manager',  password: '1234', role: 'manager',    branch: 'Kampala Main' },
  { id: 3, name: 'Malik Hassan',   username: 'sales',    password: '1234', role: 'salesAgent', branch: 'Kampala Main' }
];
const branches = [
  { id: 1, name: 'Kampala Main',   location: 'Kampala', manager: 'Mazin Ahmed',  active: true },
  { id: 2, name: 'Khartoum Branch', location: 'Khartoum', manager: 'Ahmed Salah', active: true },
  { id: 3, name: 'Portsudan Branch', location: 'Portsudan', manager: 'Abd-Elhalem', active: true }
];
const categories = [
  { id: 1, name: 'Refreshments',  description: 'Soft drinks and juices',       active: true  },
  { id: 2, name: 'Dairy Products',description: 'Milk, cheese, and yogurt',     active: true  },
  { id: 3, name: 'Bakery',        description: 'Bread and baked goods',        active: true  },
  { id: 4, name: 'Snacks',        description: 'Chips and biscuits',           active: true  },
  { id: 5, name: 'Cleaning',      description: 'Household cleaning products',  active: false }
];
let products = [
  { id: 1, name: 'Coca-Cola 500ml',    categoryId: 1, costPrice: 3.00, sellPrice: 5.00,  stock: 8,  reorderLevel: 20, barcode: '6281000050014', active: true },
  { id: 2, name: 'Fanta Orange 500ml', categoryId: 1, costPrice: 2.50, sellPrice: 4.50,  stock: 56, reorderLevel: 20, barcode: '6281000050021', active: true },
  { id: 3, name: 'Brookside Milk 1L',  categoryId: 2, costPrice: 7.00, sellPrice: 12.00, stock: 0,  reorderLevel: 15, barcode: '6281000050038', active: true },
  { id: 4, name: 'Whole Wheat Bread',  categoryId: 3, costPrice: 4.00, sellPrice: 8.50,  stock: 30, reorderLevel: 10, barcode: '6281000050045', active: true },
  { id: 5, name: 'Pepsi 500ml',        categoryId: 1, costPrice: 2.80, sellPrice: 4.50,  stock: 12, reorderLevel: 25, barcode: '6281000050052', active: true },
  { id: 6, name: 'Lays Chips 50g',     categoryId: 4, costPrice: 2.00, sellPrice: 3.50,  stock: 80, reorderLevel: 30, barcode: '6281000050069', active: true },
  { id: 7, name: 'Oreo Cookies 133g',  categoryId: 4, costPrice: 5.00, sellPrice: 8.00,  stock: 45, reorderLevel: 20, barcode: '6281000050076', active: true }
];
let procurements = [
  { id: 1, productId: 1, quantity: 100, supplier: 'NADA Trading',    date: '2024-12-01', cost: 300, managerId: 2 },
  { id: 2, productId: 3, quantity: 50,  supplier: 'Al-Marai Co.',    date: '2024-11-28', cost: 350, managerId: 2 },
  { id: 3, productId: 4, quantity: 60,  supplier: 'Kampala Bakeries', date: '2024-12-05', cost: 240, managerId: 2 },
  { id: 4, productId: 6, quantity: 200, supplier: 'PepsiCo KSA',     date: '2024-12-03', cost: 400, managerId: 2 }
];
let sales = [
  { id: 1,   agentId: 3, agentName: 'Malik Hassan', items: [{ productId: 1, name: 'Coca-Cola 500ml',    qty: 2, price: 5.00  }], total: 10.00, vat: 1.50, date: '2024-12-07', time: '14:32' },
  { id: 2,   agentId: 3, agentName: 'Malik Hassan', items: [{ productId: 3, name: 'Brookside Milk 1L', qty: 1, price: 12.00 }], total: 12.00, vat: 1.80, date: '2024-12-07', time: '14:18' },
  { id: 3,   agentId: 3, agentName: 'Malik Hassan', items: [{ productId: 1, name: 'Coca-Cola 500ml',    qty: 6, price: 5.00  }], total: 30.00, vat: 4.50, date: '2024-12-07', time: '13:55' },
  { id: 4,   agentId: 3, agentName: 'Malik Hassan', items: [{ productId: 4, name: 'Whole Wheat Bread', qty: 2, price: 8.50  }], total: 17.00, vat: 2.55, date: '2024-12-07', time: '13:40' },
  { id: 143, agentId: 3, agentName: 'Malik Hassan', items: [{ productId: 7, name: 'Oreo Cookies 133g', qty: 1, price: 8.00  }], total: 8.00,  vat: 1.20, date: '2024-12-07', time: '09:05' }
];
let cashierBalances = [
  { id: 1, agentName: 'Malik Hassan',  transactions: 58, systemTotal: 3240, cashSubmitted: 3240, date: '2024-12-07', approved: true  },
  { id: 2, agentName: 'Omar Salih',    transactions: 49, systemTotal: 2980, cashSubmitted: 2960, date: '2024-12-07', approved: false },
  { id: 3, agentName: 'Khalid Ali',transactions: 36, systemTotal: 2200, cashSubmitted: 2200, date: '2024-12-07', approved: true  }
];
let carts = {};
let nextSaleId = 200;
let nextProductId = 8;
let nextCategoryId = 6;
let nextProcurementId = 5;
module.exports = { users, branches, categories, products, procurements, sales, cashierBalances, carts, get nextSaleId(){ return nextSaleId; }, incSaleId(){ nextSaleId++; }, get nextProductId(){ return nextProductId; }, incProductId(){ nextProductId++; }, get nextCategoryId(){ return nextCategoryId; }, incCategoryId(){ nextCategoryId++; }, get nextProcurementId(){ return nextProcurementId; }, incProcurementId(){ nextProcurementId++; } };
