import { Queue } from 'bullmq';
import { redis } from '../db/redis';

export const orderQueue = new Queue('order-execution', {
  connection: redis
});
