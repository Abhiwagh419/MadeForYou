// Photo bytes, kept apart from pages so they cannot fill the main database.
// Bind extra D1 databases as PHOTOS, PHOTOS2 ... PHOTOS9. They fill in that order.
// With none bound, photos stay in the main database as before.
import { LIMITS } from "@madeforyou/schema";
import type { D1Like, Env } from "./types";

export const extraStores = (env: Env): D1Like[] =>
  [env.PHOTOS, env.PHOTOS2, env.PHOTOS3, env.PHOTOS4, env.PHOTOS5, env.PHOTOS6, env.PHOTOS7, env.PHOTOS8, env.PHOTOS9].filter((d): d is D1Like => !!d);
const targets = (env: Env) => (extraStores(env).length ? extraStores(env) : [env.DB]);

export async function sizeOf(db: D1Like): Promise<number | null> {
  try {
    const r = await db.prepare("SELECT 1 AS size_probe").run();
    return typeof r.meta?.size_after === "number" ? r.meta.size_after : null;
  } catch {
    return null;
  }
}

async function writable(env: Env): Promise<D1Like | null> {
  for (const db of targets(env)) {
    const size = await sizeOf(db);
    if (size === null || size <= LIMITS.databaseSoftBytes) return db;
  }
  return null;
}

export const hasRoom = async (env: Env) => !!(await writable(env));

/** Fills the stores in order. A store that is full or refuses the write is passed over. */
export async function savePhoto(env: Env, id: string, buf: ArrayBuffer) {
  let failure: unknown;
  const full: D1Like[] = [];
  // Stores with room first. Full ones are a last resort, so replacing an existing photo still works.
  for (const db of [...targets(env), null]) {
    if (db) {
      const size = await sizeOf(db);
      if (size !== null && size > LIMITS.databaseSoftBytes) { full.push(db); continue; }
    }
    const target = db ?? full[0];
    if (!target) break;
    try {
      await target.prepare("INSERT INTO asset_blobs (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data").bind(id, buf).run();
      return;
    } catch (e) {
      failure = e;
      console.error("photo store refused a write:", (e as Error).message);
    }
  }
  throw failure;
}

/** Asks every store at once. The main database holds photos from before the split. */
export async function readPhoto(env: Env, id: string): Promise<Uint8Array | null> {
  const rows = await Promise.all(
    [...extraStores(env), env.DB].map((db) =>
      db.prepare("SELECT data FROM asset_blobs WHERE id = ?").bind(id).first<{ data: ArrayLike<number> }>().catch((e: Error) => {
        console.error("photo store could not be read:", e.message);
        return null;
      }),
    ),
  );
  const row = rows.find((r) => !!r);
  return row ? new Uint8Array(row.data) : null;
}

/** The main database rows are deleted by the caller; this clears the extra stores. */
export async function removePhotos(env: Env, ids: string[]) {
  for (const db of extraStores(env))
    for (let i = 0; i < ids.length; i += 90) {
      const part = ids.slice(i, i + 90);
      await db.prepare(`DELETE FROM asset_blobs WHERE id IN (${part.map(() => "?").join(",")})`).bind(...part).run();
    }
}
