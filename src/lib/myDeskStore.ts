// IndexedDB persistence for the user's own desk photo (original Blob, no size cap other than browser quota)
import type { Pin } from './types';

const DB = 'kream-tech';
const STORE = 'my-desk';
const KEY = 'current';

export interface MyDeskRecord {
  blob: Blob;
  fileName: string;
  width: number;
  height: number;
  title: string;
  pins: Pin[];
  updatedAt: string;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then((db) => new Promise<T>((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    t.oncomplete = () => db.close();
  }));
}

export async function loadMyDesk(): Promise<MyDeskRecord | null> {
  try {
    return (await tx<MyDeskRecord | undefined>('readonly', (s) => s.get(KEY))) ?? null;
  } catch {
    return null;
  }
}

export function saveMyDesk(rec: MyDeskRecord): Promise<IDBValidKey> {
  return tx('readwrite', (s) => s.put(rec, KEY));
}

export function clearMyDesk(): Promise<undefined> {
  return tx('readwrite', (s) => s.delete(KEY));
}
