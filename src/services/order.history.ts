// services/order.history.service.ts
import { Order } from './order.types';
import { OrderHistoryRepository } from '../repositories/orderHistory.repo';

const repo = new OrderHistoryRepository();

export async function saveFinalOrder(
  order: Order,
  data: {
    dex?: string;
    executedPrice?: number;
    txHash?: string;
    error?: string;
  }
) {
  await repo.insert({
    id: order.id,
    tokenIn: order.tokenIn,
    tokenOut: order.tokenOut,
    amount: order.amount,
    status: order.status,
    dex: data.dex,
    executedPrice: data.executedPrice,
    txHash: data.txHash,
    error: data.error
  });
}

export async function getLatestOrders(limit = 10) {
  return repo.getLatest(limit);
}
