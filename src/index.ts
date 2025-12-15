import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import dotenv from 'dotenv';

dotenv.config();

const app = Fastify({ logger: true });

app.register(websocket);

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
