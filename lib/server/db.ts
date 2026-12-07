import { MongoClient, ObjectId, type Db } from 'mongodb';
import bcrypt from 'bcryptjs';
import { env } from './env';
import type { LoginAttemptDoc, PlanDoc, SeatDoc, SettingsDoc, ShiftDoc, UserDoc } from './models';
import { BRAND } from '@/lib/brand';

/**
 * One MongoDB client per server instance, reused across requests (serverless functions keep it
 * between warm invocations). Kept on globalThis so dev hot-reloads do not open new connections.
 */
const g = globalThis as unknown as { __l4sClient?: Promise<MongoClient>; __l4sReady?: Promise<void> };

export async function getDb(): Promise<Db> {
  const { MONGODB_URI, MONGODB_DB } = env();
  if (!g.__l4sClient) {
    g.__l4sClient = new MongoClient(MONGODB_URI, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000, appName: 'l4s-library' })
      .connect()
      .catch((e) => {
        g.__l4sClient = undefined;
        throw e;
      });
  }
  const db = (await g.__l4sClient).db(MONGODB_DB);
  if (!g.__l4sReady) {
    g.__l4sReady = prepare(db).catch((e) => {
      g.__l4sReady = undefined;
      throw e;
    });
  }
  await g.__l4sReady;
  return db;
}

export function collections(db: Db) {
  return {
    users: db.collection<UserDoc>('users'),
    loginAttempts: db.collection<LoginAttemptDoc>('loginAttempts'),
    settings: db.collection<SettingsDoc>('settings'),
    shifts: db.collection<ShiftDoc>('shifts'),
    seats: db.collection<SeatDoc>('seats'),
    plans: db.collection<PlanDoc>('plans'),
    /* filled from phase 2 on; declared here so indexes and safety checks exist from the start */
    students: db.collection('students'),
    admissions: db.collection('admissions'),
    payments: db.collection('payments'),
    attendance: db.collection('attendance'),
    reminders: db.collection('reminders'),
  };
}

export async function cols() {
  return collections(await getDb());
}

export const DEFAULT_SETTINGS: Omit<SettingsDoc, 'updatedAt'> = {
  _id: 'library',
  library: { name: `${BRAND.name} Library`, address: '', phone: '', whatsapp: '', upiId: '', upiPayee: BRAND.name },
  admissionFeePaise: 0,
  rulesText: [
    'Keep silence in the study hall. Phones on silent.',
    'Sit only on your own seat and in your own shift.',
    'Pay the fee before the due date.',
    'Keep the library clean. No food at the desks.',
  ].join('\n'),
  defaultLang: 'en',
  zones: ['AC', 'Non-AC'],
};

/** First start on a fresh database: indexes, the settings document and the owner account. */
async function prepare(db: Db) {
  const c = collections(db);
  await Promise.all([
    c.users.createIndex({ phone: 1 }, { unique: true }),
    c.loginAttempts.createIndex({ updatedAt: 1 }, { expireAfterSeconds: 24 * 60 * 60 }),
    c.seats.createIndex({ number: 1 }, { unique: true }),
    c.shifts.createIndex({ sort: 1 }),
    c.plans.createIndex({ sort: 1 }),
    c.students.createIndex({ phone: 1 }),
    c.students.createIndex({ status: 1 }),
    c.students.createIndex({ validTill: 1 }),
    c.admissions.createIndex({ phone: 1, status: 1 }),
    c.payments.createIndex({ studentId: 1, date: -1 }),
    c.attendance.createIndex({ studentId: 1, day: 1 }, { unique: true }),
    // reminder logs are trimmed after about 6 months
    c.reminders.createIndex({ at: 1 }, { expireAfterSeconds: 183 * 24 * 60 * 60 }),
  ]);

  await c.settings.updateOne({ _id: 'library' }, { $setOnInsert: { ...DEFAULT_SETTINGS, updatedAt: new Date() } }, { upsert: true });

  if (!(await c.users.findOne({ role: 'owner' }, { projection: { _id: 1 } }))) {
    const { OWNER_PHONE, OWNER_INITIAL_PASSWORD } = env();
    const now = new Date();
    try {
      await c.users.insertOne({
        _id: new ObjectId(),
        role: 'owner',
        phone: OWNER_PHONE,
        passwordHash: await bcrypt.hash(OWNER_INITIAL_PASSWORD, 10),
        mustChangePassword: true,
        tokenVersion: 0,
        active: true,
        createdAt: now,
        updatedAt: now,
      });
    } catch (e) {
      // another server instance created it at the same moment
      if ((e as { code?: number }).code !== 11000) throw e;
    }
  }
}
