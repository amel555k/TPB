import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ensureJsonObject,
  parseDueDate,
  parseOptionalDescription,
  parsePositiveInt,
  parseRequiredPassword,
  parseRequiredString,
  parseTaskStatus,
} from '../src/middleware/validate.js';
import { HttpError } from '../src/middleware/errorHandler.js';

describe('validate middleware helpers', () => {
  it('ensures request body is a plain JSON object', () => {
    assert.deepEqual(ensureJsonObject({ a: 1 }), { a: 1 });
    assert.throws(() => ensureJsonObject(null), HttpError);
    assert.throws(() => ensureJsonObject([]), HttpError);
    assert.throws(() => ensureJsonObject('text'), HttpError);
  });

  it('parses valid positive 32-bit integers and rejects invalid or oversized ones', () => {
    assert.equal(parsePositiveInt('1', 'id'), 1);
    assert.equal(parsePositiveInt(42, 'id'), 42);
    assert.equal(parsePositiveInt(2147483647, 'id'), 2147483647);
    assert.throws(() => parsePositiveInt('0', 'id'), HttpError);
    assert.throws(() => parsePositiveInt('-5', 'id'), HttpError);
    assert.throws(() => parsePositiveInt('abc', 'id'), HttpError);
    assert.throws(() => parsePositiveInt(1.5, 'id'), HttpError);
    assert.throws(() => parsePositiveInt(2147483648, 'id'), HttpError);
    assert.throws(() => parsePositiveInt('99999999999', 'id'), HttpError);
  });

  it('validates required non-empty strings and enforces maxLength', () => {
    assert.equal(parseRequiredString('  TPB  ', 'name'), 'TPB');
    assert.throws(() => parseRequiredString('', 'name'), HttpError);
    assert.throws(() => parseRequiredString('   ', 'name'), HttpError);
    assert.throws(() => parseRequiredString(null, 'name'), HttpError);
    assert.throws(
      () => parseRequiredString('a'.repeat(201), 'name', { maxLength: 200 }),
      HttpError
    );
  });

  it('validates required passwords without trimming whitespace', () => {
    assert.equal(parseRequiredPassword(' secret '), ' secret ');
    assert.throws(() => parseRequiredPassword(''), HttpError);
    assert.throws(() => parseRequiredPassword('   '), HttpError);
    assert.throws(() => parseRequiredPassword(null), HttpError);
  });

  it('normalizes optional descriptions to empty string', () => {
    assert.equal(parseOptionalDescription(undefined), '');
    assert.equal(parseOptionalDescription(null), '');
    assert.equal(parseOptionalDescription('  Opis  '), 'Opis');
    assert.throws(() => parseOptionalDescription(123), HttpError);
  });

  it('validates strict YYYY-MM-DD calendar dates', () => {
    assert.equal(parseDueDate('2027-01-08'), '2027-01-08');
    assert.throws(() => parseDueDate('2027-1-8'), HttpError);
    assert.throws(() => parseDueDate('2027-02-30'), HttpError);
    assert.throws(() => parseDueDate('2027-13-01'), HttpError);
    assert.throws(() => parseDueDate('08-01-2027'), HttpError);
  });

  it('validates task status with default TODO only when undefined', () => {
    assert.equal(parseTaskStatus(undefined, { required: false }), 'TODO');
    assert.equal(parseTaskStatus('IN_PROGRESS', { required: true }), 'IN_PROGRESS');
    assert.equal(parseTaskStatus('DONE', { required: true }), 'DONE');
    assert.throws(() => parseTaskStatus(undefined, { required: true }), HttpError);
    assert.throws(() => parseTaskStatus('', { required: false }), HttpError);
    assert.throws(() => parseTaskStatus(null, { required: false }), HttpError);
    assert.throws(() => parseTaskStatus('INVALID', { required: false }), HttpError);
  });
});
