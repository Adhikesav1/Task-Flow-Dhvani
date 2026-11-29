const User = require('../models/user');

const listUsers = async () => {
  const users = await User.find({ isVerified: true })
    .select('name email role')
    .sort('name');

  return users.map((u) => ({
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
  }));
};

module.exports = {
  listUsers,
};