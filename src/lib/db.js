import clientPromise from "./mongodb";

export async function getDatabase() {
  const client = await clientPromise;

  const databaseName = process.env.MONGODB_DB;

  if (!databaseName) {
    throw new Error("Please add MONGODB_DB to your .env.local file");
  }

  return client.db(databaseName);
}

export async function getCollection(collectionName) {
  const database = await getDatabase();

  return database.collection(collectionName);
}