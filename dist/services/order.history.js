"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveFinalOrder = saveFinalOrder;
exports.getLatestOrders = getLatestOrders;
const orderHistory_repo_1 = require("../repositories/orderHistory.repo");
const repo = new orderHistory_repo_1.OrderHistoryRepository();
async function saveFinalOrder(order, data) {
    await repo.insert({
        id: order.id,
        tokenIn: order.tokenIn,
        tokenOut: order.tokenOut,
        amount: order.amount,
        status: order.status,
        dex: data.dex,
        executedPrice: data.executedPrice,
        txHash: data.txHash,
        error: data.error
    });
}
async function getLatestOrders(limit = 10) {
    return repo.getLatest(limit);
}
