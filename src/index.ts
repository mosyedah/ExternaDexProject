import 'dotenv/config';
import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import { orderRoutes } from './api/orders.controller';
import { orderSocket } from './websocket/orders.socket';
import './queue/order.worker';

const app = Fastify({ logger: true });

app.register(websocket);
app.register(orderRoutes);
app.register(orderSocket);

app.get('/health', async () => {
  return { status: 'ok' };
});

const start = async () => {
  try {
    await app.listen({ port: Number(process.env.PORT) || 3000 });
    console.log('Server running');
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
