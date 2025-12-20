"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
// src/app.ts
require("dotenv/config");
const path_1 = __importDefault(require("path"));
const fastify_1 = __importDefault(require("fastify"));
const websocket_1 = __importDefault(require("@fastify/websocket"));
const static_1 = __importDefault(require("@fastify/static"));
const orders_controller_1 = require("./api/orders.controller");
const orders_socket_1 = require("./websocket/orders.socket");
exports.app = (0, fastify_1.default)({ logger: true });
// 🔹 Serve static files (public/)
exports.app.register(static_1.default, {
    root: path_1.default.join(__dirname, '../public'),
    prefix: '/', // http://localhost:3000/
});
// 🔹 Plugins & routes
exports.app.register(websocket_1.default);
exports.app.register(orders_controller_1.orderRoutes);
exports.app.register(orders_socket_1.orderSocket);
// 🔹 Health check
exports.app.get('/health', async () => {
    return { status: 'ok' };
});
