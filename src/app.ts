// src/app.ts
import 'dotenv/config';
import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import { orderRoutes } from './api/orders.controller';
import { orderSocket } from './websocket/orders.socket';

export const app = Fastify({ logger: true });

app.register(websocket);
app.register(orderRoutes);
app.register(orderSocket);

app.get('/health', async () => {
  return { status: 'ok' };
});
