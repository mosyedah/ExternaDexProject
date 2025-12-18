// src/app.ts
import 'dotenv/config';
import path from 'path';
import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import fastifyStatic from '@fastify/static';

import { orderRoutes } from './api/orders.controller';
import { orderSocket } from './websocket/orders.socket';

export const app = Fastify({ logger: true });

// 🔹 Serve static files (public/)
app.register(fastifyStatic, {
  root: path.join(__dirname, '../public'),
  prefix: '/', // http://localhost:3000/
});

// 🔹 Plugins & routes
app.register(websocket);
app.register(orderRoutes);
app.register(orderSocket);

// 🔹 Health check
app.get('/health', async () => {
  return { status: 'ok' };
});
