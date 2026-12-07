'use client';
import { create } from 'zustand';
import type { ChapterId } from '@/content/formulas';
import type { SubjectId } from '@/content/sets';

/** One-shot hand-over between pages, e.g. "practice this chapter" from the formula library. */
export const useIntent = create<{ chapter: ChapterId | null; view: string | null; subject: SubjectId | null }>(() => ({ chapter: null, view: null, subject: null }));
