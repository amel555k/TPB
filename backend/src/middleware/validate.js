import { HttpError } from './errorHandler.js';

export const ALLOWED_TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];
const MAX_PG_INT = 2147483647;

/**
 * Ensures request body is a plain JSON object (not null or an array).
 */
export function ensureJsonObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Tijelo zahtjeva mora biti JSON objekat.');
  }
  return body;
}

/**
 * Parses and validates a positive 32-bit PostgreSQL integer ID.
 */
export function parsePositiveInt(value, fieldLabel = 'ID') {
  if (typeof value === 'number') {
    if (Number.isInteger(value) && value > 0 && value <= MAX_PG_INT) {
      return value;
    }
    throw new HttpError(400, `${fieldLabel} mora biti pozitivan cijeli broj.`);
  }

  if (typeof value === 'string' && /^[1-9]\d*$/.test(value.trim())) {
    const parsed = Number(value.trim());
    if (Number.isSafeInteger(parsed) && parsed > 0 && parsed <= MAX_PG_INT) {
      return parsed;
    }
  }

  throw new HttpError(400, `${fieldLabel} mora biti pozitivan cijeli broj.`);
}

/**
 * Validates a required non-empty string with optional max length.
 */
export function parseRequiredString(value, fieldLabel, { maxLength } = {}) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new HttpError(400, `Polje "${fieldLabel}" je obavezno.`);
  }
  const trimmed = value.trim();
  if (maxLength !== undefined && trimmed.length > maxLength) {
    throw new HttpError(
      400,
      `Polje "${fieldLabel}" može imati najviše ${maxLength} znakova.`
    );
  }
  return trimmed;
}

/**
 * Validates a non-empty password without trimming spaces.
 */
export function parseRequiredPassword(value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new HttpError(400, 'Polje "password" je obavezno.');
  }
  return value;
}

/**
 * Normalizes an optional description field to a string (empty string if omitted or null).
 */
export function parseOptionalDescription(value) {
  if (value === undefined || value === null) {
    return '';
  }
  if (typeof value !== 'string') {
    throw new HttpError(400, 'Opis mora biti tekst.');
  }
  return value.trim();
}

/**
 * Validates a calendar date in strict YYYY-MM-DD format.
 */
export function parseDueDate(value) {
  if (typeof value !== 'string') {
    throw new HttpError(400, 'Rok mora biti datum u formatu YYYY-MM-DD.');
  }

  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    throw new HttpError(400, 'Rok mora biti u formatu YYYY-MM-DD.');
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(Date.UTC(year, month - 1, day));
  const isValidCalendarDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  if (!isValidCalendarDate) {
    throw new HttpError(400, 'Rok nije važeći kalendarski datum.');
  }

  return trimmed;
}

/**
 * Validates task status against allowed enum values.
 */
export function parseTaskStatus(value, { required = false } = {}) {
  if (value === undefined) {
    if (required) {
      throw new HttpError(400, 'Polje "status" je obavezno.');
    }
    return 'TODO';
  }

  if (typeof value !== 'string' || !ALLOWED_TASK_STATUSES.includes(value)) {
    throw new HttpError(
      400,
      `Status mora biti jedna od vrijednosti: ${ALLOWED_TASK_STATUSES.join(', ')}.`
    );
  }

  return value;
}
