"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pg = void 0;
const pg_1 = require("pg");
exports.pg = new pg_1.Pool({
    connectionString: process.env.POSTGRES_URL,
    ssl: { rejectUnauthorized: false } //  Supabase said
});
