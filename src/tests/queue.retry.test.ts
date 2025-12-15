import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { OrderExecutionService } from '../services/order.execution.service';

jest.mock('../services/order.execution.service');

describe('BullMQ retry behaviour (integration)', () => {
  const queueName = 'order-retry-test-queue';

  let redis: IORedis;
  let queue: Queue;
  let worker: Worker;

  beforeAll(async () => {
    redis = new IORedis({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      username: process.env.REDIS_USERNAME,
      password: process.env.REDIS_PASSWORD,
      maxRetriesPerRequest: null
    });

    queue = new Queue(queueName, { connection: redis });

    worker = new Worker(
      queueName,
      async (job: Job) => {
        await OrderExecutionService.start(job.data);
      },
      { connection: redis }
    );
  });

  afterAll(async () => {
    if (worker) await worker.close();
    if (queue) {
      await queue.obliterate({ force: true });
      await queue.close();
    }
    if (redis) await redis.quit();
  });

  test('retries job when execution throws', async () => {
    (OrderExecutionService.start as jest.Mock)
      .mockRejectedValueOnce(new Error('fail 1'))
      .mockRejectedValueOnce(new Error('fail 2'))
      .mockResolvedValueOnce(undefined);

    await queue.add(
      'retry-job',
      { orderId: 'order-1' },
      {
        attempts: 3,
        backoff: { type: 'fixed', delay: 100 }
      }
    );

    // wait until job completes
    await new Promise<void>(resolve => {
      worker.on('completed', () => resolve());
    });

    expect(OrderExecutionService.start).toHaveBeenCalledTimes(3);
  });
});
