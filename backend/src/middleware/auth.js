import User from '../models/User.js';
import { HttpError } from './errorHandler.js';

/**
 * Ensures the request has an active authenticated session and attaches req.user.
 */
export async function requireAuth(req, res, next) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      throw new HttpError(401, 'Prijava je obavezna.');
    }

    const user = await User.findById(userId);
    if (!user) {
      req.session.destroy(() => {});
      throw new HttpError(401, 'Sesija je istekla ili korisnik više ne postoji.');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
