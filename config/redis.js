
import "dotenv/config";
import Redis from "ioredis";

if (process.env.NODE_ENV === "production" && !process.env.REDIS_URL) {
    throw new Error("REDIS_URL is missing in production");
}

export const redisClient = new Redis(
    process.env.REDIS_URL || "redis://127.0.0.1:6379",
    {
        lazyConnect: true,
        maxRetriesPerRequest: 1,

        // Automatically reconnect if the connection is lost.
        retryStrategy(times) {
            const delay = Math.min(times * 500, 5000);

            console.log(`Redis reconnecting in ${delay}ms`);

            return delay;
        }
    }
);

redisClient.on("ready", () => {
    console.log("Redis is ready to accept commands");
});

redisClient.on("error", (error) => {
    console.error("Redis connection error:", error.message);
});

redisClient.on("end", () => {
    console.error("Redis connection has ended");
});
