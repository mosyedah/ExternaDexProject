import { Order } from './order.types';
//in memory storage of subscribers
export const orderSubscribers = new Map<string, Set<WebSocket>>();