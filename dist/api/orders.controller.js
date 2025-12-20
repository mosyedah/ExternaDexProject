"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderRoutes = orderRoutes;
const uuid_1 = require("uuid");
const order_queue_1 = require("../queue/order.queue");
const order_redis_1 = require("../services/order.redis");
const order_history_1 = require("../services/order.history");
async function orderRoutes(app) {
    app.post('/api/orders/execute', async (req, reply) => {
        const body = req.body;
        const order = {
            id: (0, uuid_1.v4)(),
            tokenIn: body.tokenIn ?? 'SOL',
            tokenOut: body.tokenOut ?? 'USDC',
            amount: body.amount ?? 1,
            expectedPrice: body.expectedPrice ?? 0,
            status: 'pending'
        };
        await (0, order_redis_1.saveOrder)(order);
        await order_queue_1.orderQueue.add('execute-order', { orderId: order.id }, {
            attempts: 3,
            backoff: {
                type: 'exponential',
                delay: 1000
            }
        });
        return reply.send({ orderId: order.id });
    });
    //  completed orders API
    app.get('/api/orders/completed', async (_, reply) => {
        const orders = await (0, order_history_1.getLatestOrders)(10);
        return reply.send(orders);
    });
}
