import { orders, orderSubscribers } from './order.store';

const sendUpdate = (orderId: string, status: string, message: string) => {
  orders.get(orderId)!.status = status as any;

  const payload = JSON.stringify({
    orderId,
    status,
    message,
    timestamp: Date.now()
  });

  orderSubscribers.get(orderId)?.forEach(ws => {
    
      ws.send(payload);
    
  });
};

export function startFakeExecution(orderId: string) {
  sendUpdate(orderId, 'pending', 'Order received');

  setTimeout(() => sendUpdate(orderId, 'routing', 'Comparing DEX prices'), 1000);
  setTimeout(() => sendUpdate(orderId, 'building', 'Building transaction'), 2000);
  setTimeout(() => sendUpdate(orderId, 'submitted', 'Transaction submitted'), 3000);
  setTimeout(() => sendUpdate(orderId, 'confirmed', 'Order executed successfully'), 4000);
}
