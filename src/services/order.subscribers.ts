import { Order } from './order.types';
import type WebSocket from 'ws';

//in memory storage of subscribers as for this demo project only one instance is active
// in prod can use redis pubsub
export const orderSubscribers = new Map<string, Set<WebSocket>>();