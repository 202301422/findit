import mongoose from "mongoose";
import dns from "node:dns";

if (dns.setDefaultResultOrder) {
    dns.setDefaultResultOrder("ipv4first");
}

let connectionPromise = null;

const connectWithFallback = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            tls: true,
            serverSelectionTimeoutMS: 5000
        });
    } catch (firstError) {
        if (firstError.message && (firstError.message.includes("querySrv") || firstError.message.includes("ECONNREFUSED") || firstError.message.includes("ENOTFOUND"))) {
            console.warn("[MongoDB DNS Fallback]: Retrying connection with public DNS resolvers (8.8.8.8, 1.1.1.1)...");
            try {
                dns.setServers(["8.8.8.8", "1.1.1.1"]);
            } catch (dnsErr) {
                console.warn("[MongoDB DNS Warning]: Could not set custom DNS servers:", dnsErr.message);
            }
            await mongoose.connect(process.env.MONGO_URI, {
                tls: true,
                serverSelectionTimeoutMS: 10000
            });
        } else {
            throw firstError;
        }
    }
};

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is not defined in environment variables");
    }

    if (!connectionPromise) {
        connectionPromise = connectWithFallback()
            .then(() => {
                console.log("MongoDB connected");
                return mongoose.connection;
            })
            .catch((error) => {
                connectionPromise = null;
                console.error("Database connection error:", error.message);
                throw error;
            });
    }

    return connectionPromise;
};

export default connectDB;
