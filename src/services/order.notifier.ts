import { orderSubscribers } from './order.subscribers';
import { OrderStatus } from './order.types';

export class OrderNotifier {
  static notify(
    orderId: string,
    status: OrderStatus,
    message: string,
    data?: any
  ) 
  
  {
        // Logging socket notification
    console.log(
      `[ORDER ${orderId}] [${status.toUpperCase()}] ${message}`,
      data ?? ''
    );

    const payload = JSON.stringify({
      orderId,
      status,
      message,
      data,
      timestamp: Date.now()
    });

    orderSubscribers.get(orderId)?.forEach(ws => {
      if (ws.readyState === ws.OPEN) {
        ws.send(payload);
      }
    });
  }
}
