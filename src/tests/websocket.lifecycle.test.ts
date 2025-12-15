import WebSocket from 'ws';
import request from 'supertest';
import { app } from '../app';

describe('WebSocket lifecycle', () => {
  let port: number;

  beforeAll(async () => {
    await app.listen({ port: 0 }); // dynamic port
    const address = app.server.address();

    if (typeof address === 'object' && address) {
      port = address.port;
    } else {
      throw new Error('Failed to get server port');
    }
  });

  afterAll(async () => {
    await app.close();
  });

 test(
  'receives lifecycle updates for an order',
  done => {
    request(app.server)
      .post('/api/orders/execute')
      .send({
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amount: 1,
        expectedPrice: 100
      })
      .end((_, res) => {
        const { orderId } = res.body;

        const ws = new WebSocket(
          `ws://localhost:${port}/ws/orders/${orderId}`
        );

        const statuses: string[] = [];

        const failTimer = setTimeout(() => {
          ws.close();
          done(new Error('Timed out waiting for WebSocket events'));
        }, 15000);

        ws.on('message', msg => {
          const data = JSON.parse(msg.toString());
          statuses.push(data.status);

          // minimal assertion: lifecycle started
          if (data.status) {
            clearTimeout(failTimer);
            ws.close();
            expect(statuses).toContain('pending');
            done();
          }
        });

        ws.on('error', err => {
          clearTimeout(failTimer);
          done(err);
        });
      });
  },
  18000
);

});
