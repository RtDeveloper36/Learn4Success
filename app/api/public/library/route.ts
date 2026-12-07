import { NextResponse } from 'next/server';
import { cols, DEFAULT_SETTINGS } from '@/lib/server/db';
import { route } from '@/lib/server/http';

export const runtime = 'nodejs';

/** Public library contact details (name, address, phone, WhatsApp), e.g. for "forgot password". */
export const GET = route(async () => {
  const { settings } = await cols();
  const s = (await settings.findOne({ _id: 'library' })) ?? DEFAULT_SETTINGS;
  const { name, address, phone, whatsapp } = s.library;
  return NextResponse.json(
    { name, address, phone, whatsapp: whatsapp || phone, defaultLang: s.defaultLang },
    { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } },
  );
});
