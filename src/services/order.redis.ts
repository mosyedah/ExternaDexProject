import { redis } from '../db/redis';
import { Order } from './order.types';

const key = (id: string) => `order:${id}`;

export async function saveOrder(order: Order) {
  await redis.set(key(order.id), JSON.stringify(order));
}

export async function getOrder(id: string): Promise<Order | null> {
  const data = await redis.get(key(id));
  return data ? JSON.parse(data) : null;
}

export async function updateOrder(id: string, patch: Partial<Order>) {
  const existing = await getOrder(id);
  if (!existing) return;
  await saveOrder({ ...existing, ...patch });
}

export async function deleteOrder(id: string) {
  await redis.del(key(id));
}
