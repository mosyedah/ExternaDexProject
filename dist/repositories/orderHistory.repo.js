"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderHistoryRepository = void 0;
// repositories/orderHistory.repo.ts
const postgres_1 = require("../db/postgres");
class OrderHistoryRepository {
    async insert(row) {
        await postgres_1.pg.query(`
      INSERT INTO orders_history
      (id, token_in, token_out, amount, status, dex, executed_price, tx_hash, error)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      `, [
            row.id,
            row.tokenIn,
            row.tokenOut,
            row.amount,
            row.status,
            row.dex ?? null,
            row.executedPrice ?? null,
            row.txHash ?? null,
            row.error ?? null
        ]);
    }
    async getLatest(limit) {
        const result = await postgres_1.pg.query(`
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
      `, [limit]);
        return result.rows;
    }
}
exports.OrderHistoryRepository = OrderHistoryRepository;
