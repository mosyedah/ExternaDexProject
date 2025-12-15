import { Order } from './order.types';

export const orders = new Map<string, Order>();
export const orderSubscribers = new Map<string, Set<WebSocket>>();
