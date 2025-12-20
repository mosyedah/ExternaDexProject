"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderSocket = orderSocket;
const order_redis_1 = require("../services/order.redis");
const order_subscribers_1 = require("../services/order.subscribers");
async function orderSocket(app) {
    app.get('/ws/orders/:orderId', { websocket: true }, async (socket, req) => {
        const { orderId } = req.params;
        // ✅ Read current state from Redis
        const order = await (0, order_redis_1.getOrder)(orderId);
        if (!order) {
            socket.close();
            return;
        }
        // ✅ Send latest known state immediately
        socket.send(JSON.stringify({
            orderId,
            status: order.status,
            message: 'Current order status',
            timestamp: Date.now()
        }));
        // ✅ Register subscriber
        if (!order_subscribers_1.orderSubscribers.has(orderId)) {
            order_subscribers_1.orderSubscribers.set(orderId, new Set());
        }
        order_subscribers_1.orderSubscribers.get(orderId).add(socket);
        socket.on('close', () => {
            order_subscribers_1.orderSubscribers.get(orderId)?.delete(socket);
        });
    });
}
