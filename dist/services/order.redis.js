"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveOrder = saveOrder;
exports.getOrder = getOrder;
exports.updateOrder = updateOrder;
exports.deleteOrder = deleteOrder;
const redis_1 = require("../db/redis");
const key = (id) => `order:${id}`;
async function saveOrder(order) {
    await redis_1.redis.set(key(order.id), JSON.stringify(order));
}
async function getOrder(id) {
    const data = await redis_1.redis.get(key(id));
    return data ? JSON.parse(data) : null;
}
async function updateOrder(id, patch) {
    const existing = await getOrder(id);
    if (!existing)
        return;
    await saveOrder({ ...existing, ...patch });
}
async function deleteOrder(id) {
    await redis_1.redis.del(key(id));
}
