const userService = require('../service/userService');

const listUsers = async (req, res, next) => {
  try {
    const users = await userService.listUsers();
    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listUsers,
};