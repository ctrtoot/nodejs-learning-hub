const EventEmitter = require('events');

class AppEmitter extends EventEmitter {
    constructor() {
        super();
        this.count = 0;
    }

    triggerEvent(data) {
        this.count++;
        this.emit('log', data);
    }
}

module.exports = new AppEmitter();