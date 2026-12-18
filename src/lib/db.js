import clientPromise, { databaseName } from "./mongodb";

export async function getDatabase() {
  const client = await clientPromise;

  return client.db(databaseName);
}

export async function getCollection(collectionName) {
  const database = await getDatabase();

  return database.collection(collectionName);
}