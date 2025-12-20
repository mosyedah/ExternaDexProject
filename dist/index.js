"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/index.ts
const app_1 = require("./app");
require("./queue/order.worker");
const start = async () => {
    try {
        await app_1.app.listen({ port: Number(process.env.PORT) || 3000, host: '0.0.0.0' });
        console.log('Server running');
    }
    catch (err) {
        app_1.app.log.error(err);
        process.exit(1);
    }
};
start();
