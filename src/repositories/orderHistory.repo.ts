// repositories/orderHistory.repo.ts
import { pg } from '../db/postgres';

export class OrderHistoryRepository {
  async insert(row: {
    id: string;
    tokenIn: string;
    tokenOut: string;
    amount: number;
    status: string;
    dex?: string | null;
    executedPrice?: number | null;
    txHash?: string | null;
    error?: string | null;
  }) {
    await pg.query(
      `
      INSERT INTO orders_history
      (id, token_in, token_out, amount, status, dex, executed_price, tx_hash, error)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      `,
      [
        row.id,
        row.tokenIn,
        row.tokenOut,
        row.amount,
        row.status,
        row.dex ?? null,
        row.executedPrice ?? null,
        row.txHash ?? null,
        row.error ?? null
      ]
    );
  }

  async getLatest(limit: number) {
    const result = await pg.query(
      `
      SELECT
        id,
        token_in AS "tokenIn",
        token_out AS "tokenOut",
        amount,
        status,
        error,
        executed_price AS "executedPrice",
        dex,
        created_at AS "createdAt"
      FROM orders_history
      ORDER BY created_at DESC
      LIMIT $1
      `,
      [limit]
    );

    return result.rows;
  }
}
