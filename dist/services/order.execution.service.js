"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderExecutionService = void 0;
const mock_dex_router_1 = require("../dex/mock.dex.router");
const order_redis_1 = require("./order.redis");
const order_notifier_1 = require("./order.notifier");
const router = new mock_dex_router_1.MockDexRouter();
async function emit(orderId, status, message, data) {
    await (0, order_redis_1.updateOrder)(orderId, {
        status,
        ...(data ?? {})
    });
    order_notifier_1.OrderNotifier.notify(orderId, status, message, data);
}
class OrderExecutionService {
    static async start(order) {
        try {
            await emit(order.id, 'pending', 'Order received');
            await emit(order.id, 'routing', 'Fetching DEX quotes');
            const [r, m] = await Promise.all([
                router.getRaydiumQuote(order),
                router.getMeteoraQuote(order)
            ]);
            const best = r.price >= m.price ? r : m;
            // Slippage protection, 5% or less is okay
            if (order.expectedPrice !== undefined) { // if user dont give expected price, any price is okay
                const slippagePct = ((best.price - order.expectedPrice) / order.expectedPrice) * 100;
                if (slippagePct > 5) {
                    throw new Error(`Slippage tolerance exceeded (${slippagePct.toFixed(2)}%)`);
                }
            }
            await emit(order.id, 'routing', `Routed to ${best.dex}`, { quotes: { r, m } });
            await emit(order.id, 'building', 'Building transaction');
            const exec = await router.executeSwap(best.dex);
            await emit(order.id, 'submitted', 'Transaction submitted', { dex: best.dex });
            await emit(order.id, 'confirmed', 'Order executed', {
                dex: best.dex,
                executedPrice: best.price,
                txHash: exec.txHash
            });
        }
        catch (e) {
            await emit(order.id, 'retrying', 'Execution failed, may retry');
            throw e;
        }
    }
}
exports.OrderExecutionService = OrderExecutionService;
