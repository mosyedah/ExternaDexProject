"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bullmq_1 = require("bullmq");
const redis_1 = require("../db/redis");
const order_execution_service_1 = require("../services/order.execution.service");
const order_redis_1 = require("../services/order.redis");
const order_history_1 = require("../services/order.history");
const order_redis_2 = require("../services/order.redis");
const order_notifier_1 = require("../services/order.notifier");
console.log(`Order worker booted | PID=${process.pid} | time=${new Date().toISOString()}`);
const worker = new bullmq_1.Worker('order-execution', async (job) => {
    console.log('Worker picked job:', job.data.orderId);
    // initial read
    const order = await (0, order_redis_1.getOrder)(job.data.orderId);
    if (!order)
        throw new Error('Order not found');
    // if a different woker pulls submitted transaction
    if (order.status === 'submitted') {
        // In demo, i don't poll for confirmation.
        // In production, a poller would handle this state.
        console.log(`Order ${order.id} already submitted, skipping execution`);
        return;
    }
    // execute (updates Redis internally)
    await order_execution_service_1.OrderExecutionService.start(order);
    // reread latest state from Redis
    const finalOrder = await (0, order_redis_1.getOrder)(order.id);
    if (!finalOrder || finalOrder.status !== 'confirmed') {
        throw new Error('Order did not reach confirmed state'); // attempt is consumed here in bullMQ
    }
    // store in postgres if confirmed order
    await (0, order_history_1.saveFinalOrder)(finalOrder, {
        dex: finalOrder.dex,
        executedPrice: finalOrder.executedPrice,
        txHash: finalOrder.txHash
    });
    // remove from rdis after processing order
    await (0, order_redis_1.deleteOrder)(order.id);
}, {
    connection: redis_1.redisWorker,
    concurrency: 10,
    limiter: {
        max: 100,
        duration: 60000 // 100 jobs per 60 seconds
    }
});
worker.on('failed', async (job, err) => {
    if (!job)
        return;
    const { orderId } = job.data;
    const attemptsMade = job.attemptsMade;
    const maxAttempts = job.opts.attempts ?? 1;
    // Only act on FINAL failure
    if (attemptsMade < maxAttempts) {
        console.log(`Order ${orderId} failed attempt ${attemptsMade}/${maxAttempts}, retrying...`);
        return;
    }
    // const orderId = job.data.orderId;
    const order = await (0, order_redis_1.getOrder)(orderId);
    if (!order)
        return;
    await (0, order_redis_2.updateOrder)(orderId, { status: 'failed' });
    const failedOrder = await (0, order_redis_1.getOrder)(orderId);
    if (!failedOrder)
        return;
    await (0, order_history_1.saveFinalOrder)(failedOrder, {
        error: err.message
    });
    order_notifier_1.OrderNotifier.notify(orderId, 'failed', 'Order execution failed', { error: err.message });
    // remove from rdis after 3 fails
    await (0, order_redis_1.deleteOrder)(orderId);
});
worker.on('error', err => {
    console.error('Worker error:', err);
});
