import type { ObjectId } from 'mongodb';
import type { Role } from '@/lib/auth/token';

export interface UserDoc {
  _id: ObjectId;
  role: Role;
  /** 10-digit Indian mobile number, unique */
  phone: string;
  passwordHash: string;
  mustChangePassword: boolean;
  /** bumped on password change, reset and "log out all devices"; older sessions stop working */
  tokenVersion: number;
  studentId?: ObjectId;
  /** false = deactivated (left the library): cannot log in, history kept */
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

/** Failed login count per phone number (also for numbers with no account, so the reply never reveals which exist). */
export interface LoginAttemptDoc {
  _id: string;
  count: number;
  lockedUntil: Date | null;
  updatedAt: Date;
}

export interface ShiftDoc {
  _id: ObjectId;
  name: string;
  /** "HH:MM" 24 h, IST */
  start: string;
  end: string;
  /** open round the clock (start/end ignored) */
  allDay: boolean;
  color: string;
  sort: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SeatDoc {
  _id: ObjectId;
  /** label shown on the seat map, unique, e.g. "12" or "A-12" */
  number: string;
  zone: string;
  girlsOnly: boolean;
  /** false = out of use (broken, removed); kept for history */
  active: boolean;
  sort: number;
  createdAt: Date;
  updatedAt: Date;
}

export type PlanMonths = 1 | 3 | 6 | 12;

export interface PlanDoc {
  _id: ObjectId;
  name: string;
  /** null = any shift */
  shiftId: ObjectId | null;
  months: PlanMonths;
  pricePaise: number;
  admissionFeePaise: number;
  active: boolean;
  sort: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface LibraryProfile {
  name: string;
  address: string;
  phone: string;
  whatsapp: string;
  upiId: string;
  upiPayee: string;
}

export interface SettingsDoc {
  _id: 'library';
  library: LibraryProfile;
  /** default admission fee for new plans */
  admissionFeePaise: number;
  rulesText: string;
  defaultLang: 'en' | 'hi';
  zones: string[];
  updatedAt: Date;
}
