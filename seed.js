const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');

async function seed() {
  await mongoose.connect('mongodb://127.0.0.1:27017/csrms');
  console.log('Connected to MongoDB');

  await User.deleteMany();
  await Category.deleteMany();
  await Product.deleteMany();
  console.log('Old data cleared');

  await User.create([
    { name: 'Abdullah Al-Otaibi', username: 'director', password: '1234', role: 'director' },
    { name: 'Ahmed Al-Maliki',    username: 'manager',  password: '1234', role: 'manager',    branch: 'Kampala Main' },
    { name: 'Sara Al-Qahtani',   username: 'sales',    password: '1234', role: 'salesAgent', branch: 'Kampala Main' }
  ]);
  console.log('Users created');

  const categories = await Category.create([
    { name: 'Refreshments',   description: 'Soft drinks and juices' },
    { name: 'Dairy Products', description: 'Milk, cheese, and yogurt' },
    { name: 'Bakery',         description: 'Bread and baked goods' },
    { name: 'Snacks',         description: 'Chips and biscuits' }
  ]);
  console.log('Categories created');

  await Product.create([
  { name: 'Coca-Cola 500ml',    categoryId: categories[0]._id, costPrice: 3.00, sellPrice: 5.00,  stock: 8,  reorderLevel: 20, barcode: '6281000050014', branch: 'Riyadh Main' },
  { name: 'Fanta Orange 500ml', categoryId: categories[0]._id, costPrice: 2.50, sellPrice: 4.50,  stock: 56, reorderLevel: 20, barcode: '6281000050021', branch: 'Riyadh Main' },
  { name: 'Brookside Milk 1L',  categoryId: categories[1]._id, costPrice: 7.00, sellPrice: 12.00, stock: 0,  reorderLevel: 15, barcode: '6281000050038', branch: 'Riyadh Main' },
  { name: 'Whole Wheat Bread',  categoryId: categories[2]._id, costPrice: 4.00, sellPrice: 8.50,  stock: 30, reorderLevel: 10, barcode: '6281000050045', branch: 'Riyadh Main' },
  { name: 'Pepsi 500ml',        categoryId: categories[0]._id, costPrice: 2.80, sellPrice: 4.50,  stock: 12, reorderLevel: 25, barcode: '6281000050052', branch: 'Riyadh Main' },
  { name: 'Lays Chips 50g',     categoryId: categories[3]._id, costPrice: 2.00, sellPrice: 3.50,  stock: 80, reorderLevel: 30, barcode: '6281000050069', branch: 'Riyadh Main' }
]);
  console.log('Products created');

  console.log('Seed completed successfully!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed error:', err.message);
  process.exit(1);
});