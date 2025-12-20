import { Worker } from 'bullmq';
import { redisWorker } from '../db/redis';
import { OrderExecutionService } from '../services/order.execution.service';
import { getOrder, deleteOrder } from '../services/order.redis';
import { saveFinalOrder } from '../services/order.history';
import { updateOrder } from '../services/order.redis';
import { OrderNotifier } from '../services/order.notifier';

console.log(
  `Order worker booted | PID=${process.pid} | time=${new Date().toISOString()}`
);

const worker = new Worker(
  'order-execution',
  async job => {
    console.log('Worker picked job:', job.data.orderId);

    // initial read
    const order = await getOrder(job.data.orderId);
    if (!order) throw new Error('Order not found');

	// if a different woker pulls submitted transaction
	if (order.status === 'submitted') {
  	// In demo, i don't poll for confirmation.
 	// In production, a poller would handle this state.
  	console.log(`Order ${order.id} already submitted, skipping execution`);
  	return;
	}

    // execute (updates Redis internally)
    await OrderExecutionService.start(order);

    // reread latest state from Redis
    const finalOrder = await getOrder(order.id);
    if (!finalOrder || finalOrder.status !== 'confirmed') {
      throw new Error('Order did not reach confirmed state'); // attempt is consumed here in bullMQ
    }

    // store in postgres if confirmed order
    await saveFinalOrder(finalOrder, {
      dex: (finalOrder as any).dex,
      executedPrice: (finalOrder as any).executedPrice,
      txHash: (finalOrder as any).txHash
    });

    // remove from rdis after processing order
    await deleteOrder(order.id);
  },
  {
    connection: redisWorker,
    concurrency: 10,
    limiter: {
      max: 100,
      duration: 60_000 // 100 jobs per 60 seconds
    }
  }
);

worker.on('failed', async (job, err) => {
  if (!job) return;

  const { orderId } = job.data;
  const attemptsMade = job.attemptsMade;
  const maxAttempts = job.opts.attempts ?? 1;

  // Only act on FINAL failure
  if (attemptsMade < maxAttempts) {
    console.log(
      `Order ${orderId} failed attempt ${attemptsMade}/${maxAttempts}, retrying...`
    );
    return;
  }

  

// const orderId = job.data.orderId;
  const order = await getOrder(orderId);
  if (!order) return;

  await updateOrder(orderId, { status: 'failed' });
const failedOrder = await getOrder(orderId);
if (!failedOrder) return;

await saveFinalOrder(failedOrder, {
  error: err.message
});
  OrderNotifier.notify(
    orderId,
    'failed',
    'Order execution failed',
    { error: err.message }
  );
// remove from rdis after 3 fails
  await deleteOrder(orderId);
});

worker.on('error', err => {
  console.error('Worker error:', err);
});
