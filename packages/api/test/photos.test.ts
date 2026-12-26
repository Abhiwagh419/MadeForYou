import { describe, expect, it } from "vitest";
import { readPhoto, removePhotos, savePhoto } from "../src/photos";
import { makeEnv } from "../src/testing";

const store = async () => {
  const db = makeEnv().DB;
  await db.prepare("DROP TABLE asset_blobs").run();
  await db.prepare("CREATE TABLE asset_blobs (id TEXT PRIMARY KEY, data BLOB NOT NULL)").run();
  return db;
};
const bytes = new Uint8Array([1, 2, 3]).buffer;
const count = async (db: ReturnType<typeof makeEnv>["DB"]) => (await db.prepare("SELECT COUNT(*) AS n FROM asset_blobs").first<{ n: number }>())!.n;

describe("separate photo storage", () => {
  it("writes to the photo store, reads it back and removes it", async () => {
    const env = makeEnv();
    env.PHOTOS = await store();
    await savePhoto(env, "a", bytes);
    expect(await count(env.PHOTOS)).toBe(1);
    expect(await count(env.DB)).toBe(0);
    expect([...(await readPhoto(env, "a"))!]).toEqual([1, 2, 3]);
    await removePhotos(env, ["a"]);
    expect(await readPhoto(env, "a")).toBeNull();
  });

  it("passes over a store that has no table yet", async () => {
    const env = makeEnv();
    env.PHOTOS = makeEnv().DB;
    await env.PHOTOS.prepare("DROP TABLE asset_blobs").run();
    env.PHOTOS9 = await store();
    await savePhoto(env, "b", bytes);
    expect(await count(env.PHOTOS9)).toBe(1);
    expect([...(await readPhoto(env, "b"))!]).toEqual([1, 2, 3]);
  });
});
