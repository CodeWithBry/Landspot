// import { Pool } from "pg";

// console.log("DATABASE_URL loaded:", !!process.env.DATABASE_URL);

// export const pool = new Pool({
//     connectionString: process.env.DATABASE_URL,
//     connectionTimeoutMillis: 1000,
//     idleTimeoutMillis: 1000,
//     max: 5
// });

// pool.on("connect", () => {
//     console.log("PostgreSQL connection established!");
// });

// pool.on("error", (err) => {
//     console.error("PostgreSQL pool error:", {
//         message: err.message,
//         code: err
//     });
// });
