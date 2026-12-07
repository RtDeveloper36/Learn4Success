import { cols, DEFAULT_SETTINGS } from '@/lib/server/db';
import { ok, readJson, route } from '@/lib/server/http';
import { requireOwner } from '@/lib/server/session';
import { settingsOut } from '@/lib/server/serialize';
import { settingsInput } from '@/lib/schemas';

export const runtime = 'nodejs';

export const GET = route(async (req) => {
  await requireOwner(req);
  const { settings } = await cols();
  return ok({ settings: settingsOut((await settings.findOne({ _id: 'library' })) ?? DEFAULT_SETTINGS) });
});

export const PUT = route(async (req) => {
  await requireOwner(req);
  const input = await readJson(req, settingsInput);
  const zones = [...new Set(input.zones)];
  const { settings } = await cols();
  const saved = await settings.findOneAndUpdate(
    { _id: 'library' },
    { $set: { ...input, zones, updatedAt: new Date() } },
    { upsert: true, returnDocument: 'after' },
  );
  return ok({ settings: settingsOut(saved ?? { ...DEFAULT_SETTINGS, ...input, zones }) });
});
