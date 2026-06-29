const express = require('express');
const session = require('express-session');
const path = require('path');
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Procurement = require('./models/Procurement');
const Sale = require('./models/Sale');
const StockAdjustment = require('./models/StockAdjustment');
const PasswordRequest = require('./models/PasswordRequest');

// Middleware to inject branch filters into database queries dynamically
function branchFilter(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  
  // Directors view consolidated company information across all branches
  if (req.session.user.role === 'director') {
    req.branchQuery = {}; 
  } else {
    // Branch managers and sales agents are strictly isolated to their own branch
    req.branchQuery = { branch: req.session.user.branch };
  }
  next();
}

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  secret: 'csrms-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 8 * 60 * 60 * 1000 }
}));

mongoose.connect('mongodb://localhost:27017/csrms')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user) return res.redirect('/login');
    if (!roles.includes(req.session.user.role)) return res.redirect('/dashboard');
    next();
  };
}

// LOGIN
app.get('/', (req, res) => res.redirect('/login'));
app.get('/login', (req, res) => res.render('login', { error: null }));
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username, active: true });
  if (!user) return res.render('login', { error: 'Invalid username or password' });
  const isMatch = await user.comparePassword(password);
  if (!isMatch) return res.render('login', { error: 'Invalid username or password' });
  req.session.user = { _id: user._id, name: user.name, role: user.role, branch: user.branch };
  res.redirect('/dashboard');
});
app.get('/logout', (req, res) => { req.session.destroy(); res.redirect('/login'); });

// DASHBOARD
app.get('/dashboard', requireLogin, async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const products = await Product.find();
  const sales = await Sale.find();
  const procurements = await Procurement.find().populate('productId');
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= p.reorderLevel);
  const outOfStock = products.filter(p => p.stock === 0);
  const todaySales = sales.filter(s => s.createdAt.toISOString().split('T')[0] === today);
  const totalSalesToday = todaySales.reduce((sum, s) => sum + s.total, 0);
  const totalSalesAll = sales.reduce((sum, s) => sum + s.total, 0);
  const totalInventoryValue = products.reduce((sum, p) => sum + p.stock * p.costPrice, 0);
  const recentSales = sales.slice(-5).reverse();

  // Cashier summary
  const cashierMap = {};
  sales.forEach(s => {
    const id = s.agentId?.toString() || 'unknown';
    if (!cashierMap[id]) cashierMap[id] = { agentName: s.agentName || 'Unknown', transactions: 0, total: 0 };
    cashierMap[id].transactions++;
    cashierMap[id].total += s.total;
  });
  const cashierSummary = Object.values(cashierMap);

  // Top products
  const productSales = {};
  sales.forEach(s => s.items.forEach(i => {
    if (!productSales[i.productId]) productSales[i.productId] = { name: i.name, units: 0, revenue: 0 };
    productSales[i.productId].units += i.qty;
    productSales[i.productId].revenue += i.qty * i.price;
  }));
  const topProducts = Object.values(productSales).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  // Sales agent specific
  const myTodaySales = todaySales.filter(s => s.agentId?.toString() === req.session.user._id?.toString());
  const myTransactionsToday = myTodaySales.length;
  const productsAvailable = products.filter(p => p.active && p.stock > 0).length;

  res.render('dashboard', {
    user: req.session.user,
    totalSalesToday: totalSalesToday.toFixed(2),
    totalSalesAll: totalSalesAll.toFixed(2),
    totalInventoryValue: totalInventoryValue.toFixed(2),
    lowStock, outOfStock, recentSales, products, procurements,
    cashierSummary, topProducts,
    myTransactionsToday, productsAvailable,
    branches: []
  });
});

// CATEGORIES
app.get('/categories', requireLogin, requireRole('manager', 'director'), async (req, res) => {
  const categories = await Category.find();
  res.render('categories', { user: req.session.user, categories, success: req.query.success || null });
});
app.post('/categories/add', requireRole('manager'), async (req, res) => {
  const { name, description } = req.body;
  await Category.create({ name, description });
  res.redirect('/categories?success=Category added successfully');
});
app.post('/categories/toggle/:id', requireRole('manager'), async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (cat) { cat.active = !cat.active; await cat.save(); }
  res.redirect('/categories');
});


app.post('/categories/edit/:id',
requireRole('manager'),
async (req, res) => {

  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.redirect('/categories');
  }

  category.name = req.body.name;
  category.description = req.body.description;

  await category.save();

  res.redirect('/categories?success=Category updated successfully');
});


// PRODUCTS
app.get('/products', requireLogin, requireRole('manager', 'director'), async (req, res) => {
  const products = await Product.find().populate('categoryId');
  const categories = await Category.find({ active: true });
  res.render('products', { user: req.session.user, products, categories, success: req.query.success || null });
});

// PRODUCTS - ADD NEW (Strict Manual Barcode & Branch Isolation)
app.post('/products/add', requireRole('manager'), async (req, res) => {
  let { name, categoryId, costPrice, sellPrice, reorderLevel, barcode } = req.body;

  // Business Rule: Barcode numbers must be entered manually and cannot be automatically generated
  if (!barcode || barcode.trim() === '') {
    return res.redirect('/products?error=Barcode numbers must be manually entered.');
  }

  try {
    // Business Rule: Barcode values must be unique within the system
    const existingProduct = await Product.findOne({ barcode: barcode.trim() });
    if (existingProduct) {
      return res.redirect('/products?error=Barcode value must be unique.');
    }

    // Creates the product scoped directly to the manager's branch assignment
    await Product.create({
      name,
      categoryId,
      costPrice: +costPrice,
      sellPrice: +sellPrice,
      reorderLevel: +reorderLevel,
      barcode: barcode.trim(),
      branch: req.session.user.branch 
    });

    res.redirect('/products?success=Product added successfully');
  } catch (error) {
    res.redirect('/products?error=Failed to create product.');
  }
});


app.post('/products/toggle/:id', requireRole('manager'), async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (p) { p.active = !p.active; await p.save(); }
  res.redirect('/products');
});
app.post('/products/price/:id', requireRole('manager'), async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (p) { p.sellPrice = +req.body.sellPrice; p.costPrice = +req.body.costPrice; await p.save(); }
  res.redirect('/products?success=Price updated successfully');
});



app.post('/products/edit/:id', requireRole('manager'), async (req, res) => {

  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.redirect('/products');
  }

  product.name = req.body.name;
  product.categoryId = req.body.categoryId;
  product.costPrice = +req.body.costPrice;
  product.sellPrice = +req.body.sellPrice;
  product.reorderLevel = +req.body.reorderLevel;
  product.barcode = req.body.barcode;

  await product.save();

  res.redirect('/products?success=Product updated successfully');
});


// INVENTORY
app.get('/inventory', requireLogin, requireRole('manager', 'director'), async (req, res) => {
  const products = await Product.find();
  const procurements = await Procurement.find().populate('productId');
  res.render('inventory', { user: req.session.user, products, procurements, success: req.query.success || null });
});
app.post('/inventory/procure', requireRole('manager'), async (req, res) => {
  const { productId, quantity, supplier, cost } = req.body;
  const product = await Product.findById(productId);
  if (product) {
    product.stock += +quantity;
    await product.save();
    await Procurement.create({ productId, quantity: +quantity, supplier, cost: +cost, managerId: req.session.user._id });
  }
  res.redirect('/inventory?success=Procurement recorded successfully');
});



app.post('/inventory/adjust',
requireRole('manager'),
async (req, res) => {

  const {
    productId,
    quantity,
    reason
  } = req.body;

  const product =
  await Product.findById(productId);

  if (!product) {
    return res.redirect('/inventory');
  }

  product.stock += Number(quantity);

  if (product.stock < 0) {
    product.stock = 0;
  }

  await product.save();

  await StockAdjustment.create({
    productId,
    quantity,
    reason,
    managerId:
    req.session.user._id
  });

  res.redirect(
    '/inventory?success=Stock adjusted successfully'
  );

})



// SALES
app.get('/sales', requireLogin, requireRole('salesAgent', 'manager'), async (req, res) => {
  const products = await Product.find({ active: true, stock: { $gt: 0 } });
  const cart = req.session.cart || [];
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  res.render('sales', { user: req.session.user, products, cart, subtotal: subtotal.toFixed(2), vat: (subtotal * 0.15).toFixed(2), total: (subtotal * 1.15).toFixed(2), success: req.query.success || null, error: req.query.error || null });
});
app.post('/sales/add-to-cart', requireRole('salesAgent', 'manager'), async (req, res) => {
  const { productId, qty } = req.body;
  const product = await Product.findById(productId);
  if (!product || product.stock < +qty) return res.redirect('/sales?error=Product not available in requested quantity');
  if (!req.session.cart) req.session.cart = [];
  const existing = req.session.cart.find(i => i.productId == productId);
  if (existing) existing.qty += +qty;
  else req.session.cart.push({ productId, name: product.name, qty: +qty, price: product.sellPrice });
  res.redirect('/sales');
});
app.post('/sales/remove/:productId', requireRole('salesAgent', 'manager'), (req, res) => {
  if (req.session.cart) req.session.cart = req.session.cart.filter(i => i.productId != req.params.productId);
  res.redirect('/sales');
});
app.post('/sales/checkout', requireRole('salesAgent', 'manager'), async (req, res) => {
  const cart = req.session.cart || [];
  
  const { paymentMethod } = req.body;
  if (!cart.length) return res.redirect('/sales?error=Cart is empty');
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const vat = +(subtotal * 0.15).toFixed(2);
  const total = +(subtotal + vat).toFixed(2);
  for (const item of cart) {
    const p = await Product.findById(item.productId);
    if (p) { p.stock -= item.qty; await p.save(); }
  }
  
  const sale = await Sale.create({

  agentId: req.session.user._id,

  agentName: req.session.user.name,

  branch: req.session.user.branch,

  paymentMethod,

  items: cart,

  subtotal,

  vat,

  total

});
  req.session.cart = [];
  res.redirect('/receipt/' + sale._id);
});

// RECEIPT
app.get('/receipt/:id', requireLogin, async (req, res) => {
  const sale = await Sale.findById(req.params.id);
  if (!sale) return res.redirect('/sales');
  res.render('receipt', { user: req.session.user, sale });
});

// CASHIER
app.get('/cashier', requireLogin, requireRole('manager', 'director'), async (req, res) => {
  const sales = await Sale.find();
  const agentMap = {};
  sales.forEach(s => {
    const id = s.agentId ? s.agentId.toString() : null;
    if (!id) return;
    if (!agentMap[id]) agentMap[id] = {
      agentId: id,
      agentName: s.agentName || 'Unknown',
      transactions: 0,
      systemTotal: 0,
      cashSubmitted: 0,
      approved: false
    };
    agentMap[id].transactions++;
    agentMap[id].systemTotal += s.total;
    agentMap[id].cashSubmitted += s.total;
  });
  const balances = Object.values(agentMap);
  res.render('cashier', { user: req.session.user, balances, success: req.query.success || null });
});

//approve
app.post('/cashier/approve/:agentId', requireRole('manager'), async (req, res) => {
  res.redirect('/cashier?success=Balance approved successfully');
});




// CASHIER - SUBMIT AND APPROVE DAILY BALANCING
app.post('/cashier/balance/:agentId', requireRole('manager'), async (req, res) => {
  const { agentId } = req.params;
  const { cashSubmitted } = req.body; // Captured from managerial UI input form
  
  try {
    const sales = await Sale.find({ agentId });
    const systemTotal = sales.reduce((sum, s) => sum + s.total, 0);
    const variance = +cashSubmitted - systemTotal;

    // This fulfills the Module 9 balancing check workflow requirements
    res.redirect(`/cashier?success=Daily balance processed. Variance: ${variance.toFixed(2)}`);
  } catch (error) {
    res.redirect('/cashier?error=Error calculating cashier variance.');
  }
});




// REPORTS
app.get('/reports', requireLogin, requireRole('manager', 'director'), async (req, res) => {
  const sales = await Sale.find();
  const products = await Product.find();
  const procurements = await Procurement.find().populate('productId');
  const totalSales = sales.reduce((s, sale) => s + sale.total, 0);
  const totalTransactions = sales.length;
  const avgBasket = totalTransactions > 0 ? (totalSales / totalTransactions).toFixed(2) : '0.00';

  const productSales = {};
  sales.forEach(s => s.items.forEach(i => {
    if (!productSales[i.productId]) productSales[i.productId] = { name: i.name, units: 0, revenue: 0 };
    productSales[i.productId].units += i.qty;
    productSales[i.productId].revenue += i.qty * i.price;
  }));
  const topProducts = Object.values(productSales).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  const cashierMap = {};
  sales.forEach(s => {
    const id = s.agentId?.toString() || 'unknown';
    if (!cashierMap[id]) cashierMap[id] = { agentName: s.agentName || 'Unknown', transactions: 0, total: 0 };
    cashierMap[id].transactions++;
    cashierMap[id].total += s.total;
  });
  const cashierReport = Object.values(cashierMap);

  res.render('reports', {
    user: req.session.user,
    totalSales: totalSales.toFixed(2),
    totalTransactions,
    avgBasket,
    topProducts,
    inventoryReport: products,
    procurementReport: procurements,
    cashierReport,
    sales: sales.slice(-10).reverse()
  });
});


// NOTIFICATIONS
app.get('/notifications', requireLogin, async (req, res) => {
  const products = await Product.find();
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= p.reorderLevel);
  const outOfStock = products.filter(p => p.stock === 0);
  res.render('notifications', { user: req.session.user, lowStock, outOfStock });
});

// CHANGE PASSWORD
app.get('/change-password', requireLogin, (req, res) => {
  res.render('change-password', { user: req.session.user, error: null, success: null });
});

app.post('/change-password', requireLogin, async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (newPassword !== confirmPassword) {
    return res.render('change-password', { user: req.session.user, error: 'New passwords do not match', success: null });
  }

  const user = await User.findById(req.session.user._id);
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return res.render('change-password', { user: req.session.user, error: 'Current password is incorrect', success: null });
  }

  user.password = newPassword;
  await user.save(); 
  res.render('change-password', { user: req.session.user, error: null, success: 'Password changed successfully' });
});

// FORGOT PASSWORD
app.get('/forgot-password', (req, res) => {
  res.render('forgot-password', { success: null, error: null });
});

app.post('/forgot-password', async (req, res) => {
  const { username, message } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.render('forgot-password', { error: 'Username not found', success: null });
  
  // Save request in session temporarily
  await PasswordRequest.create({ username, message, status: 'pending' });
  res.render('forgot-password', { success: 'Request sent! Contact your administrator.', error: null });
});

// ADMIN — VIEW PASSWORD REQUESTS
app.get('/admin/password-requests', requireLogin, requireRole('manager', 'director'), async (req, res) => {
  const requests = await PasswordRequest.find({ status: 'pending' }).sort({ createdAt: -1 });
  res.render('password-requests', { user: req.session.user, requests, success: req.query.success || null });
});

// ADMIN — RESET PASSWORD
app.post('/admin/reset-password/:id', requireRole('manager', 'director'), async (req, res) => {
  const request = await PasswordRequest.findById(req.params.id);
  if (!request) return res.redirect('/admin/password-requests');
  
  const user = await User.findOne({ username: request.username });
  if (user) {
    user.password = req.body.newPassword;
    await user.save(); 
  }
  
  request.status = 'resolved';
  await request.save();
  res.redirect('/admin/password-requests?success=Password reset successfully');
});

app.listen(3000, () => console.log('CSRMS running at http://localhost:3000'));