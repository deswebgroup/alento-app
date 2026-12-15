import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { PUBLIC_HOME_SETTING_KEY, PUBLIC_HOME_V2_KEY, normalizePublicHomeSettings, publicVisualId, publicVisualValues, type PublicHomeSettings, type PublicVisualMetadata } from "@/lib/publicHome";

export async function readPublicHomeSettings(db: Pick<Prisma.TransactionClient, "appSetting"> = prisma): Promise<PublicHomeSettings> {
  const row = await db.appSetting.findUnique({ where: { key: PUBLIC_HOME_V2_KEY }, select: { value: true } })
    ?? await db.appSetting.findUnique({ where: { key: PUBLIC_HOME_SETTING_KEY }, select: { value: true } });
  return normalizePublicHomeSettings(row?.value);
}
export const publicVisualMetadataSelect = { id: true, filename: true, contentType: true, sizeBytes: true, width: true, height: true } as const;
export function publicVisualMetadata(row: { id: string; filename: string; contentType: string; sizeBytes: number; width: number; height: number }): PublicVisualMetadata {
  const { id, ...rest } = row;
  return { sha256: id, ...rest };
}
export function publicVisualIds(settings: PublicHomeSettings) {
  return [...new Set(Object.values(publicVisualValues(settings)).map(publicVisualId).filter((id): id is string => id !== null))];
}
export async function readPublicVisualMetadata(settings: PublicHomeSettings) {
  const ids = publicVisualIds(settings);
  const rows = ids.length ? await prisma.publicVisualImage.findMany({ where: { id: { in: ids } }, select: publicVisualMetadataSelect }) : [];
  return Object.fromEntries(rows.map(row => [row.id, publicVisualMetadata(row)]));
}
