import { orders, orderSubscribers } from './order.store';
import { Order, OrderStatus } from './order.types';

function emit(orderId: string, status: OrderStatus, message: string) {
  const order = orders.get(orderId);
  if (!order) return;

  order.status = status;

  const payload = JSON.stringify({
    orderId,
    status,
    message,
    timestamp: Date.now()
  });

  orderSubscribers.get(orderId)?.forEach(ws => ws.send(payload));
}

export class OrderExecutionService {
  static start(order: Order) {
    emit(order.id, 'pending', 'Order received');

    setTimeout(() => emit(order.id, 'routing', 'Comparing DEX prices'), 1000);
    setTimeout(() => emit(order.id, 'building', 'Building transaction'), 2000);
    setTimeout(() => emit(order.id, 'submitted', 'Transaction submitted'), 3000);
    setTimeout(() => emit(order.id, 'confirmed', 'Order executed successfully'), 4000);
  }
}
