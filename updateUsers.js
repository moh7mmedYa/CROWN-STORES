const mongoose = require('mongoose');
const User = require('./models/User');

async function updateUsers() {
  await mongoose.connect('mongodb://localhost:27017/csrms');
  
  await User.findOneAndUpdate({ role: 'director' },   { name: 'Mohammed Yasir', username: 'mohammed' });
  await User.findOneAndUpdate({ role: 'manager' },    { name: 'Mazin Ahmed',    username: 'mazin'    });
  await User.findOneAndUpdate({ role: 'salesAgent' }, { name: 'Malik Hassan',   username: 'malik'    });
  
  console.log('Users updated successfully');
  process.exit(0);
}

updateUsers().catch(err => { console.error(err); process.exit(1); });