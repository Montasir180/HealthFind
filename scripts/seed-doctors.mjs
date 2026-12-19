import { config } from "dotenv";
import { MongoClient } from "mongodb";

config({ path: ".env.local" });

const uri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB;

if (!uri || !databaseName) {
  throw new Error("Missing MONGODB_URI or MONGODB_DB in .env.local");
}

// Sample doctor records for development
const doctors = [
  {
    slug: "sarah-ahmed",
    name: "Dr. Sarah Ahmed",
    specialty: "Cardiologist",
    department: "Cardiology",
    qualification: "MBBS, MD (Cardiology)",
    experience: 12,
    location: "Dhaka",
    hospital: "City Heart Medical Center",
    consultationFee: 1200,
    rating: 4.9,
    reviewCount: 124,
    image: "/images/doctors/doctor-1.png",
    about:
      "Sample cardiology profile for HealthFind development.",
    verificationStatus: "pending",
    isActive: true,
    isDemo: true,
  },
  {
    slug: "rahman-khan",
    name: "Dr. Rahman Khan",
    specialty: "Neurologist",
    department: "Neurology",
    qualification: "MBBS, FCPS (Neurology)",
    experience: 10,
    location: "Chittagong",
    hospital: "Neuro Care Hospital",
    consultationFee: 1000,
    rating: 4.8,
    reviewCount: 98,
    image: "/images/doctors/doctor-2.png",
    about:
      "Sample neurology profile for HealthFind development.",
    verificationStatus: "pending",
    isActive: true,
    isDemo: true,
  },
  {
    slug: "nusrat-jahan",
    name: "Dr. Nusrat Jahan",
    specialty: "Pediatrician",
    department: "Pediatrics",
    qualification: "MBBS, FCPS (Pediatrics)",
    experience: 8,
    location: "Dhaka",
    hospital: "Children's Care Hospital",
    consultationFee: 800,
    rating: 4.7,
    reviewCount: 86,
    image: "/images/doctors/doctor-3.png",
    about:
      "Sample pediatrics profile for HealthFind development.",
    verificationStatus: "pending",
    isActive: true,
    isDemo: true,
  },
  {
    slug: "mahmud-hasan",
    name: "Dr. Mahmud Hasan",
    specialty: "Orthopedic Surgeon",
    department: "Orthopedics",
    qualification: "MBBS, MS (Orthopedics)",
    experience: 15,
    location: "Sylhet",
    hospital: "Advanced Orthopedic Center",
    consultationFee: 1500,
    rating: 4.9,
    reviewCount: 156,
    image: "/images/doctors/doctor-4.png",
    about:
      "Sample orthopedic profile for HealthFind development.",
    verificationStatus: "pending",
    isActive: true,
    isDemo: true,
  },
];

async function seedDoctors() {
  const client = new MongoClient(uri);

  try {
    await client.connect();

    console.log("Connected to MongoDB!");

    const database = client.db(databaseName);
    const collection = database.collection("doctors");

    // Prevent duplicate doctor slugs
    await collection.createIndex(
      { slug: 1 },
      { unique: true }
    );

    let inserted = 0;
    let updated = 0;

    for (const doctor of doctors) {
      const result = await collection.updateOne(
        { slug: doctor.slug },
        {
          $set: {
            ...doctor,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            createdAt: new Date(),
          },
        },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        inserted++;
      } else if (result.modifiedCount > 0) {
        updated++;
      }
    }

    console.log("--------------------------------");
    console.log("HealthFind Doctor Seeding Complete!");
    console.log(`Inserted: ${inserted}`);
    console.log(`Updated: ${updated}`);
    console.log(`Total processed: ${doctors.length}`);
    console.log("--------------------------------");
  } catch (error) {
    console.error("Doctor seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

seedDoctors();
