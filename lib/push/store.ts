import { put, list } from "@vercel/blob";

const PATHNAME = "push-subscriptions.json";

export interface StoredSubscription {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

async function readAll(): Promise<StoredSubscription[]> {
  const { blobs } = await list({ prefix: PATHNAME });
  const blob = blobs.find((b) => b.pathname === PATHNAME);
  if (!blob) return [];

  // Vercel's CDN caches blob downloads even for private stores (observed
  // ~1 minute of staleness); a unique query param busts that per read.
  const bustedUrl = `${blob.downloadUrl}&v=${Date.now()}`;
  const response = await fetch(bustedUrl, {
    headers: { Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}` },
    cache: "no-store",
  });
  if (!response.ok) return [];

  try {
    const data = await response.json();
    return Array.isArray(data) ? (data as StoredSubscription[]) : [];
  } catch {
    return [];
  }
}

async function writeAll(subscriptions: StoredSubscription[]): Promise<void> {
  await put(PATHNAME, JSON.stringify(subscriptions), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

export async function getAllSubscriptions(): Promise<StoredSubscription[]> {
  return readAll();
}

export async function addSubscription(subscription: StoredSubscription): Promise<void> {
  const all = await readAll();
  const deduped = all.filter((s) => s.endpoint !== subscription.endpoint);
  deduped.push(subscription);
  await writeAll(deduped);
}

export async function removeSubscription(endpoint: string): Promise<void> {
  const all = await readAll();
  await writeAll(all.filter((s) => s.endpoint !== endpoint));
}
