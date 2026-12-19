import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

import { client, databaseName } from "@/lib/mongodb";

const ADMIN_EMAIL = "montasirislam@admin.com";

export const auth = betterAuth({
  database: mongodbAdapter(client.db(databaseName), {
    client,
  }),

  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },

  // Google OAuth (server-side only — these values never reach the client).
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },

  account: {
    accountLinking: {
      enabled: true,
      // A verified Google address may be linked to an existing email/password
      // account with the same email, so signing in both ways never creates a
      // second user record.
      trustedProviders: ["google"],
      // Local email/password accounts are created without email verification;
      // Google asserts ownership of the address itself, so linking is allowed.
      requireLocalEmailVerified: false,
    },
  },

  user: {
    additionalFields: {
      // Registration selection
      accountType: {
        type: "string",
        required: false,
        defaultValue: "patient",
        input: true,
      },

      // Actual authorization role
      role: {
        type: "string",
        required: false,
        defaultValue: "patient",
        input: false,
      },

      // Doctor or Clinic
      operatorType: {
        type: "string",
        required: false,
        defaultValue: "none",
        input: false,
      },

      // Operator approval
      operatorStatus: {
        type: "string",
        required: false,
        defaultValue: "not_applicable",
        input: false,
      },

      // Admin-controlled account state ("active" | "disabled").
      // Must be declared here or Better Auth strips it from the session,
      // which would make the disabled-account checks in auth-guard/api inert.
      accountStatus: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },

      // Doctor information
      specialization: {
        type: "string",
        required: false,
        input: true,
      },

      qualification: {
        type: "string",
        required: false,
        input: true,
      },

      medicalLicense: {
        type: "string",
        required: false,
        input: true,
      },

      experience: {
        type: "number",
        required: false,
        input: true,
      },

      hospitalName: {
        type: "string",
        required: false,
        input: true,
      },

      // Clinic information
      clinicRegistrationNumber: {
        type: "string",
        required: false,
        input: true,
      },

      clinicAddress: {
        type: "string",
        required: false,
        input: true,
      },

      clinicPhone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },

  // Server-side role assignment
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const email = user.email?.trim().toLowerCase();

          // Admin account
          if (email === ADMIN_EMAIL) {
            return {
              data: {
                ...user,
                accountType: "admin",
                role: "admin",
                operatorType: "none",
                operatorStatus: "not_applicable",
              },
            };
          }

          const accountType = user.accountType;

          // Social sign-ups (Google) do not carry a registration selection, so
          // they are created as patients. Never infer a privileged role here.
          const resolvedAccountType =
            accountType === undefined || accountType === null || accountType === ""
              ? "patient"
              : accountType;

          if (!["patient", "doctor", "clinic"].includes(resolvedAccountType)) {
            throw new Error("Invalid registration type.");
          }

          if (resolvedAccountType === "patient") {
            return {
              data: {
                ...user,
                accountType: "patient",
                role: "patient",
                operatorType: "none",
                operatorStatus: "not_applicable",
              },
            };
          }

          return {
            data: {
              ...user,
              accountType: resolvedAccountType,
              role: "operator",
              operatorType: resolvedAccountType,
              operatorStatus: "pending",
            },
          };
        },

        after: async (user) => {
          const db = client.db(databaseName);
          const now = new Date();

          // Doctor registration
          if (user.operatorType === "doctor") {
            await db.collection("doctors").updateOne(
              { userId: user.id },
              {
                $set: {
                  userId: user.id,
                  name: user.name,
                  email: user.email,
                  specialization: user.specialization || "",
                  qualification: user.qualification || "",
                  medicalLicense: user.medicalLicense || "",
                  experience: user.experience || 0,
                  hospitalName: user.hospitalName || "",
                  verificationStatus: "pending",
                  isActive: false,
                  updatedAt: now,
                },
                $setOnInsert: {
                  createdAt: now,
                },
              },
              { upsert: true }
            );
          }

          // Clinic registration
          if (user.operatorType === "clinic") {
            await db.collection("clinics").updateOne(
              { userId: user.id },
              {
                $set: {
                  userId: user.id,
                  name: user.name,
                  email: user.email,
                  registrationNumber: user.clinicRegistrationNumber || "",
                  address: user.clinicAddress || "",
                  phone: user.clinicPhone || "",
                  verificationStatus: "pending",
                  isActive: false,
                  updatedAt: now,
                },
                $setOnInsert: {
                  createdAt: now,
                },
              },
              { upsert: true }
            );
          }
        },
      },
    },
  },
});
