import { pg } from '../db/postgres';
import { Order } from './order.types';

export async function saveFinalOrder(
  order: Order,
  data: {
    dex?: string;
    executedPrice?: number;
    txHash?: string;
    error?: string;
  }
) {
  await pg.query(
    `
    INSERT INTO orders_history
    (id, token_in, token_out, amount, status, dex, executed_price, tx_hash, error)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    `,
    [
      order.id,
      order.tokenIn,
      order.tokenOut,
      order.amount,
      order.status,
      data.dex ?? null,
      data.executedPrice ?? null,
      data.txHash ?? null,
      data.error ?? null
    ]
  );
}

export async function getLatestOrders(limit = 10) {
  const result = await pg.query(
    `
    SELECT
      id,
      token_in     AS "tokenIn",
      token_out    AS "tokenOut",
       amount,
      status,
      error,
      created_at   AS "createdAt"
    FROM orders_history
    ORDER BY created_at DESC
    LIMIT $1
    `,
    [limit]
  );

  return result.rows;
}

