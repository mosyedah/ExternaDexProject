import { Order } from './order.types';
import type WebSocket from 'ws';

//in memory storage of subscribers
export const orderSubscribers = new Map<string, Set<WebSocket>>();