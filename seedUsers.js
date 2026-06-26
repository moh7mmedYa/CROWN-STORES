const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/csrms');

async function seed() {

  await User.deleteMany({});

  await User.create({
    name: 'Mohammed Yasir',
    username: 'director',
    password: '1234',
    role: 'director',
    active: true
  });

  await User.create({
    name: 'Mazin Ahmed',
    username: 'manager',
    password: '1234',
    role: 'manager',
    branch: 'Kampala Main',
    active: true
  });

  await User.create({
    name: 'Malik Hassan',
    username: 'sales',
    password: '1234',
    role: 'salesAgent',
    branch: 'Kampala Main',
    active: true
  });

  console.log('Users created');
  process.exit();
}

seed();