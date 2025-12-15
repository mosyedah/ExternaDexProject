import { FastifyInstance } from 'fastify';
import { getOrder } from '../services/order.redis';
import { orderSubscribers } from '../services/order.subscribers';
import type WebSocket from 'ws';


export async function orderSocket(app: FastifyInstance) {
  app.get(
    '/ws/orders/:orderId',
    { websocket: true },
    async (socket, req) => {
      const { orderId } = req.params as { orderId: string };

      // ✅ Read current state from Redis
      const order = await getOrder(orderId);
      if (!order) {
        socket.close();
        return;
      }

      // ✅ Send latest known state immediately
      socket.send(
        JSON.stringify({
          orderId,
          status: order.status,
          message: 'Current order status',
          timestamp: Date.now()
        })
      );

      // ✅ Register subscriber
      if (!orderSubscribers.has(orderId)) {
        orderSubscribers.set(orderId, new Set());
      }
      orderSubscribers.get(orderId)!.add(socket);

      socket.on('close', () => {
        orderSubscribers.get(orderId)?.delete(socket);
      });
    }
  );
}