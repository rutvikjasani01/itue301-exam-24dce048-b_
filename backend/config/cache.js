const NodeCache = require('node-cache');

// 60-second TTL for clinic doctor listings
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
