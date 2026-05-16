import type { Offer, OfferStatus } from '@/lib/types/offer';

const STORAGE_KEY = 'gappy_offers_v1';

function safeStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readAll(): Offer[] {
  const s = safeStorage();
  if (!s) return [];
  try {
    const raw = s.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Offer[]) : [];
  } catch {
    return [];
  }
}

function writeAll(offers: Offer[]): void {
  const s = safeStorage();
  if (!s) return;
  s.setItem(STORAGE_KEY, JSON.stringify(offers));
}

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `offer_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function getAllOffers(): Offer[] {
  return readAll().sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
}

export function getOfferById(id: string): Offer | null {
  return readAll().find((o) => o.id === id) ?? null;
}

export type NewOfferInput = Omit<Offer, 'id' | 'created_at' | 'updated_at'>;

export function createOffer(input: NewOfferInput): Offer {
  const now = new Date().toISOString();
  const offer: Offer = {
    ...input,
    id: uuid(),
    created_at: now,
    updated_at: now,
  };
  const all = readAll();
  all.push(offer);
  writeAll(all);
  return offer;
}

export function updateOffer(id: string, partial: Partial<Offer>): Offer | null {
  const all = readAll();
  const idx = all.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  const updated: Offer = {
    ...all[idx],
    ...partial,
    id: all[idx].id,
    created_at: all[idx].created_at,
    updated_at: new Date().toISOString(),
  };
  all[idx] = updated;
  writeAll(all);
  return updated;
}

export function deleteOffer(id: string): void {
  const all = readAll().filter((o) => o.id !== id);
  writeAll(all);
}

export function duplicateOffer(id: string): Offer | null {
  const original = getOfferById(id);
  if (!original) return null;
  const now = new Date().toISOString();
  const copy: Offer = {
    ...original,
    id: uuid(),
    title: `${original.title} (コピー)`,
    status: 'draft',
    inventory_consumed: 0,
    created_at: now,
    updated_at: now,
  };
  const all = readAll();
  all.push(copy);
  writeAll(all);
  return copy;
}

export function setOfferStatus(id: string, status: OfferStatus): Offer | null {
  return updateOffer(id, { status });
}

export function emptyOffer(): NewOfferInput {
  const today = new Date();
  const future = new Date();
  future.setMonth(future.getMonth() + 6);
  return {
    title: '',
    subtitle: '',
    description: '',
    main_image_url: '',
    sub_image_urls: [],
    price: 0,
    currency: 'JPY',
    payment_mode: 'hotel_side',
    stripe_payment_link_url: '',
    tag_ids: [],
    custom_tags: [],
    approval_mode: 'manual',
    inventory_cap: 10,
    inventory_consumed: 0,
    valid_from: today.toISOString().slice(0, 10),
    valid_to: future.toISOString().slice(0, 10),
    status: 'draft',
  };
}

// Deterministic pseudo-random stats for an offer ID (for the list view)
export function getStubStats(id: string): { requests: number; cvr: number } {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) & 0xffffffff;
  const requests = Math.abs(hash) % 31;
  const cvr = (Math.abs(hash >> 5) % 81) / 10;
  return { requests, cvr };
}
