import bcrypt from 'bcryptjs';
import { getSessionCookieName } from '../config/env.js';
import User from '../models/User.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  ensureJsonObject,
  parseRequiredPassword,
  parseRequiredString,
} from '../middleware/validate.js';

export async function login(req, res, next) {
  try {
    const body = ensureJsonObject(req.body);
    const email = parseRequiredString(body.email, 'email', { maxLength: 255 });
    const password = parseRequiredPassword(body.password);

    const user = await User.findByEmail(email);
    if (!user) {
      throw new HttpError(401, 'Pogrešan e-mail ili lozinka.');
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw new HttpError(401, 'Pogrešan e-mail ili lozinka.');
    }

    req.session.regenerate((regenError) => {
      if (regenError) {
        return next(regenError);
      }

      req.session.userId = user.id;
      req.session.save((saveError) => {
        if (saveError) {
          return next(saveError);
        }

        return res.status(200).json({
          id: user.id,
          name: user.name,
          email: user.email,
        });
      });
    });
  } catch (error) {
    next(error);
  }
}

export function me(req, res) {
  res.status(200).json(req.user);
}

export function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }
    res.clearCookie(getSessionCookieName(), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    return res.status(204).send();
  });
}
