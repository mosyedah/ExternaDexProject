import { FastifyInstance } from 'fastify';
import { v4 as uuidv4 } from 'uuid';
import { Order } from '../services/order.types';
import { orderQueue } from '../queue/order.queue';
import { saveOrder } from '../services/order.redis';
import { getLatestOrders } from '../services/order.history';


export async function orderRoutes(app: FastifyInstance) {
  app.post('/api/orders/execute', async (req, reply) => {
    const body = req.body as Partial<Order>;

    const order: Order = {
      id: uuidv4(),
      tokenIn: body.tokenIn ?? 'SOL',
      tokenOut: body.tokenOut ?? 'USDC',
      amount: body.amount ?? 1,
	expectedPrice : body.expectedPrice ?? 0,
      status: 'pending'
    };

    await saveOrder(order);

    await orderQueue.add(
  'execute-order',
  { orderId: order.id },
  {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000
    }
  }
);

    return reply.send({ orderId: order.id });
  });

  //  completed orders API
  app.get('/api/orders/completed', async (_, reply) => {
    const orders = await getLatestOrders(10);
    return reply.send(orders);
  });
}
