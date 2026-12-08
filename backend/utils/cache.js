const NodeCache = require('node-cache');

// 60-second TTL for in-memory caching of hubs
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

module.exports = cache;
