import { MongoClient, Db } from 'mongodb';

/**
 * MongoDB Connection Singleton for Next.js App Router
 */

if (!process.env.MONGODB_URI) {
    throw new Error('Invalid/Missing environment variable: "MONGODB_URI"');
}

const uri = process.env.MONGODB_URI;
const options = {};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === 'development') {
    // In development mode, use a global variable so that the value
    // is preserved across module reloads caused by HMR (Hot Module Replacement).
    let globalWithMongo = global as typeof globalThis & {
        _mongoClientPromise?: Promise<MongoClient>;
    };

    if (!globalWithMongo._mongoClientPromise) {
        client = new MongoClient(uri, options);
        globalWithMongo._mongoClientPromise = client.connect()
            .catch(err => {
                console.error('❌ Failed to connect to MongoDB:', err);
                throw err;
            });
    }
    clientPromise = globalWithMongo._mongoClientPromise;
} else {
    // In production mode, it's best to not use a global variable.
    client = new MongoClient(uri, options);
    clientPromise = client.connect()
        .catch(err => {
            console.error('❌ Production MongoDB Connection Error:', err);
            throw err;
        });
}

/**
 * Returns the Database instance
 * @param dbName Optional database name
 */
export async function getDB(dbName?: string): Promise<Db> {
    try {
        const mongoClient = await clientPromise;
        return mongoClient.db(dbName);
    } catch (error) {
        console.error('❌ Error getting database instance:', error);
        throw new Error('Database connection failed');
    }
}

// Export the client promise for use in other parts of the app if needed
export default clientPromise;
