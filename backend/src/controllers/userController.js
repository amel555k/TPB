import User from '../models/User.js';

export async function listUsers(req, res, next) {
  try {
    const users = await User.findAll();
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
}
