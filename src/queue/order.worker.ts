import { Worker } from 'bullmq';
import { redisWorker } from '../db/redis';
import { OrderExecutionService } from '../services/order.execution.service';
import { getOrder, deleteOrder } from '../services/order.redis';
import { saveFinalOrder } from '../services/order.history';
import { updateOrder } from '../services/order.redis';

const worker = new Worker(
  'order-execution',
  async job => {
    console.log('Worker picked job:', job.data.orderId);

    // initial read
    const order = await getOrder(job.data.orderId);
    if (!order) throw new Error('Order not found');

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
    concurrency: 10
  }
);

worker.on('failed', async (job, err) => {
  const orderId = job.data.orderId;
  const order = await getOrder(orderId);
  if (!order) return;

  await updateOrder(orderId, { status: 'failed' });

  await saveFinalOrder(order, {
    error: err.message
  });
// remove from rdis after 3 fails
  await deleteOrder(orderId);
});

worker.on('error', err => {
  console.error('Worker error:', err);
});
