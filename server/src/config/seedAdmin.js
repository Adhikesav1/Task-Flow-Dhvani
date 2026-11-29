const bcrypt = require('bcryptjs');
const User = require('../models/user');

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL || 'admin@gmail.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin@1234';
  const name = process.env.ADMIN_NAME || 'Adhikesav';

  const existingAdmin = await User.findOne({ email });
  if (existingAdmin){
    console.log('exisiting user')
    return
  }

  // const hashedPassword = await bcrypt.hash(password, 12);

  await User.create({
    name,
    email,
    password,
    role: 'admin',
    isVerified: true,
  });

  console.log(`Admin seeded: ${email}`);
};

module.exports = seedAdmin;