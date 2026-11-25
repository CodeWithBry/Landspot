import dns from "node:dns";

// Configure DNS before initializing the database
dns.setDefaultResultOrder("ipv4first");

import { app } from "./app";
import { pool } from "./db";

const PORT = Number(process.env.PORT) || 4000;

async function start() {
    try {
        await pool.query("SELECT 1");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error("Failed to connect to database:", err);
        process.exit(1);
    }
}

start();