const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

// Export a single shared EventEmitter instance
module.exports = new ParcelEventEmitter();
