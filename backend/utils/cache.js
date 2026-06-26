const cache = new Map();
const TTL = 60 * 1000;

const cacheGet = (key) => {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > TTL) {
    cache.delete(key);
    return null;
  }
  return entry.data;
};

const cacheSet = (key, data) => {
  cache.set(key, { data, ts: Date.now() });
};

const cacheDelete = (key) => cache.delete(key);

module.exports = { cacheGet, cacheSet, cacheDelete };