"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderNotifier = void 0;
const order_subscribers_1 = require("./order.subscribers");
class OrderNotifier {
    static notify(orderId, status, message, data) {
        // Logging socket notification
        console.log(`[ORDER ${orderId}] [${status.toUpperCase()}] ${message}`, data ?? '');
        const payload = JSON.stringify({
            orderId,
            status,
            message,
            data,
            timestamp: Date.now()
        });
        order_subscribers_1.orderSubscribers.get(orderId)?.forEach(ws => {
            if (ws.readyState === ws.OPEN) {
                ws.send(payload);
            }
        });
    }
}
exports.OrderNotifier = OrderNotifier;
