const NodeCache = require('node-cache');

// Create cache with 10 minute TTL
const cache = new NodeCache({ stdTTL: 600, checkperiod: 120 });

// Cache middleware
const cacheMiddleware = (duration = 600) => {
  return (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    const key = `${req.method}:${req.originalUrl}`;
    const cachedResponse = cache.get(key);

    if (cachedResponse) {
      console.log(`📦 Cache HIT: ${key}`);
      return res.json(cachedResponse);
    }

    // Override res.json to cache the response
    const originalJson = res.json;
    res.json = function(data) {
      cache.set(key, data, duration);
      console.log(`💾 Cache STORED: ${key}`);
      res.json = originalJson;
      return res.json(data);
    };

    next();
  };
};

// Get cache statistics
const getCacheStats = (req, res) => {
  const keys = cache.keys();
  const stats = {
    totalKeys: keys.length,
    keys: keys,
    stats: cache.getStats()
  };
  res.json(stats);
};

// Clear specific cache entry
const clearCache = (pattern) => {
  const keys = cache.keys();
  const matchingKeys = keys.filter(key => key.includes(pattern));
  matchingKeys.forEach(key => cache.del(key));
  console.log(`🗑️  Cleared ${matchingKeys.length} cache entries`);
  return matchingKeys.length;
};

// Clear all cache
const clearAllCache = (req, res) => {
  cache.flushAll();
  res.json({ message: 'All cache cleared' });
};

module.exports = {
  cache,
  cacheMiddleware,
  getCacheStats,
  clearCache,
  clearAllCache
};
