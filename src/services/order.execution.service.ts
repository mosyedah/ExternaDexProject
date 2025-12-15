import { Order, OrderStatus } from './order.types';
import { MockDexRouter } from '../dex/mock.dex.router';
import { updateOrder } from './order.redis';
import { OrderNotifier } from './order.notifier';



const router = new MockDexRouter();


async function emit(
  orderId: string,
  status: OrderStatus,
  message: string,
  data?: any
) {
  await updateOrder(orderId, {
    status,
    ...(data ?? {})
  });

  OrderNotifier.notify(orderId, status, message, data);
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
	// Slippage protection, 5% or less is okay
if (order.expectedPrice !== undefined) { // if user dont give expected price, any price is okay
const slippagePct =
  (Math.abs(best.price - order.expectedPrice) / order.expectedPrice) * 100;


  if (slippagePct > 5) {
    throw new Error(
      `Slippage tolerance exceeded (${slippagePct.toFixed(2)}%)`
    );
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
    } catch (e: any) {
      await emit(order.id, 'building', 'Some Error occurred, may retry');
	throw e;
    }
  }
}
