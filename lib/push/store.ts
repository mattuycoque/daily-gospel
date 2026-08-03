import { put, list } from "@vercel/blob";
import { unstable_noStore as noStore } from "next/cache";

const PATHNAME = "push-subscriptions.json";

export interface StoredSubscription {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

async function readAll(): Promise<StoredSubscription[]> {
  // @vercel/blob's list()/fetch calls don't set their own cache options, so
  // Next.js can otherwise cache them across warm serverless invocations —
  // this opts the whole call out of that.
  noStore();

  const { blobs } = await list({ prefix: PATHNAME });
  const blob = blobs.find((b) => b.pathname === PATHNAME);
  if (!blob) return [];

  // Vercel's CDN also caches blob downloads for private stores; a unique
  // query param busts that per read.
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
  noStore();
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
