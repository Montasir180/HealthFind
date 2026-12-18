import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB;

if (!uri) {
  throw new Error("MONGODB_URI is missing from .env.local");
}

if (!databaseName) {
  throw new Error("MONGODB_DB is missing from .env.local");
}

const globalForMongo = globalThis;

const client =
  globalForMongo.mongoClient || new MongoClient(uri);

const clientPromise =
  globalForMongo.mongoClientPromise || client.connect();

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = client;
  globalForMongo.mongoClientPromise = clientPromise;
}

export { client, clientPromise, databaseName };

export default clientPromise;