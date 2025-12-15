import { orderSubscribers } from './order.store';
import { Order, OrderStatus } from './order.types';
import { MockDexRouter } from '../dex/mock.dex.router';
import { updateOrder } from './order.redis';

const router = new MockDexRouter();

async function emit(
  orderId: string,
  status: OrderStatus,
  message: string,
  data?: any
) {
  // storing status + execution data in Redis at each step
  await updateOrder(orderId, {
    status,
    ...(data ?? {})
  });

  const payload = JSON.stringify({
    orderId,
    status,
    message,
    data,
    timestamp: Date.now()
  });

  // ✅ WS subscribers are still in memory
  orderSubscribers.get(orderId)?.forEach(ws => ws.send(payload));
}

export class OrderExecutionService {
  static async start(order: Order) {
    try {
      await emit(order.id, 'pending', 'Order received');

      await emit(order.id, 'routing', 'Fetching DEX quotes');
      const [r, m] = await Promise.all([
        router.getRaydiumQuote(order),
        router.getMeteoraQuote(order)
      ]);

      const best = r.price >= m.price ? r : m;
      await emit(order.id, 'routing', `Routed to ${best.dex}`, { quotes: { r, m } });

      await emit(order.id, 'building', 'Building transaction');
      const exec = await router.executeSwap(best.dex);

      await emit(order.id, 'submitted', 'Transaction submitted', { dex: best.dex });
      await emit(order.id, 'confirmed', 'Order executed', {
        dex: best.dex,
        executedPrice: best.price,
        txHash: exec.txHash
      });
    } catch (e: any) {
      await emit(order.id, 'building', 'Some Error occurred, may retry');
	throw e;
    }
  }
}
