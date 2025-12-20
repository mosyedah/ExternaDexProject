"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockDexRouter = void 0;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const basePrice = 100; // arbitrary base
class MockDexRouter {
    async getRaydiumQuote(order) {
        await sleep(400);
        return {
            dex: 'raydium',
            price: basePrice * (0.98 + Math.random() * 0.04),
            fee: 0.003
        };
    }
    async getMeteoraQuote(order) {
        await sleep(400);
        return {
            dex: 'meteora',
            price: basePrice * (0.98 + Math.random() * 0.04),
            fee: 0.002
        };
    }
    async executeSwap(dex) {
        if (process.env.ENABLE_RANDOM_FAIL === 'true') { // random dex side failures
            if (Math.random() < 0.1) {
                throw new Error('Random DEX execution failure');
            }
        }
        await sleep(1000 + Math.random() * 1000);
        return {
            txHash: `0x${Math.random().toString(16).slice(2)}`,
        };
    }
}
exports.MockDexRouter = MockDexRouter;
