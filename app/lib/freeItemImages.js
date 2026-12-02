import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

// Reads the staff-managed free-item image library from the galaxypwa Firebase.
// Staff attach images in the harga-produk internal tool ("Gambar Free Item");
// here we match each product's bonus line to a photo by the SAME key.
//
// IMPORTANT: freeItemKey() must stay byte-for-byte identical to the copy in
// harga-produk (src/lib/freeItemLibrary.ts). If you change one, change both.

const firebaseConfig = {
  apiKey: 'AIzaSyAfREwK-3UbL1x7jeeR6L3McIsAROvZ5hU',
  authDomain: 'galaxypwa.firebaseapp.com',
  projectId: 'galaxypwa',
  storageBucket: 'galaxypwa.firebasestorage.app',
  messagingSenderId: '1035942613391',
  appId: '1:1035942613391:web:468294eff27a18ac00bbfa',
};

function getDb() {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  return getFirestore(app);
}

// Keep byte-for-byte identical to harga-produk src/lib/freeItemLibrary.ts
export function freeItemKey(line) {
  let s = (line ?? '').toLowerCase();
  s = s.replace(/\([^)]*\)/g, ' ');
  s = s.replace(/\b(free|gratis|bonus)\b/g, ' ');
  s = s.replace(/\bby\s*claim\b/g, ' ');
  s = s.replace(/\bselama\s+persediaan(\s+masih\s+ada)?\b/g, ' ');
  s = s.replace(/[=:-]?\s*\b\d+\s*(pcs|pc|buah|unit|set|lembar)\b/g, ' ');
  s = s.replace(/\b\d+\s*x\b/g, ' ');
  s = s.replace(/=\s*\d*\s*/g, ' ');
  s = s.replace(/[^a-z0-9]+/g, '-').replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '');
  return s;
}

// Cached module-level promise: the library is small and shared across product
// pages, so fetch it once per session.
let _cache = null;

export function getFreeItemImageMap() {
  if (_cache) return _cache;
  _cache = (async () => {
    try {
      const snap = await getDocs(collection(getDb(), 'freeItemLibrary'));
      const map = {};
      snap.forEach((d) => {
        const v = d.data() || {};
        const key = v.key || d.id;
        if (v.image) map[key] = v.image;
      });
      return map;
    } catch {
      return {};
    }
  })();
  return _cache;
}
