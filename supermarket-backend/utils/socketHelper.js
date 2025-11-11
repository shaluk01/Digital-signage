// Socket.IO helper to broadcast product updates

function broadcastProductUpdate(data) {
  // Get io from global variable set by server.js
  if (global.io) {
    global.io.emit('product:update', data);
  }
}

module.exports = {
  broadcastProductUpdate
};
