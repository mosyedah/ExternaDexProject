import { Order } from '../services/order.types';

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const basePrice = 100; // arbitrary base

export class MockDexRouter {
  async getRaydiumQuote(order: Order) {
    await sleep(20000);
    return {
      dex: 'raydium',
      price: basePrice * (0.98 + Math.random() * 0.04),
      fee: 0.003
    };
  }

  async getMeteoraQuote(order: Order) {
    await sleep(20000);
    return {
      dex: 'meteora',
      price: basePrice * (0.98 + Math.random() * 0.04),
      fee: 0.002
    };
  }

  async executeSwap(dex: string) {
if (process.env.ENABLE_RANDOM_FAIL === 'true') { // random dex side failures
  if (Math.random() < 0.1) {
    throw new Error('Random DEX execution failure');
  }
}

    await sleep(2000 + Math.random() * 1000);
    return {
      txHash: `0x${Math.random().toString(16).slice(2)}`,
    };
  }
}
