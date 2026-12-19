import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";

const PAYMENT_STATUSES = ["paid", "failed", "refunded"];
const PAGE_SIZE = 15;

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function transactionSources() {
  return [
    {
      $match: {
        paymentStatus: { $in: PAYMENT_STATUSES },
        $or: [
          { stripeCheckoutSessionId: { $type: "string" } },
          { stripePaymentIntentId: { $type: "string" } },
        ],
      },
    },
    {
      $project: {
        _id: { $toString: "$_id" },
        transactionId: {
          $ifNull: ["$transactionId", { $ifNull: ["$stripePaymentIntentId", "$stripeCheckoutSessionId"] }],
        },
        stripeCheckoutSessionId: 1,
        stripePaymentIntentId: 1,
        appointmentId: 1,
        patientId: 1,
        patientName: 1,
        patientEmail: 1,
        doctorId: 1,
        doctorName: 1,
        amount: 1,
        currency: 1,
        paymentMethod: 1,
        paymentStatus: 1,
        transactionDate: { $ifNull: ["$transactionDate", "$createdAt"] },
      },
    },
    {
      $unionWith: {
        coll: "appointments",
        pipeline: [
          {
            $match: {
              paymentStatus: { $in: PAYMENT_STATUSES },
              $or: [
                { stripeCheckoutSessionId: { $type: "string" } },
                { stripePaymentIntentId: { $type: "string" } },
              ],
            },
          },
          {
            $lookup: {
              from: "transactions",
              localField: "stripeCheckoutSessionId",
              foreignField: "stripeCheckoutSessionId",
              as: "transactionRecord",
            },
          },
          { $match: { $expr: { $eq: [{ $size: "$transactionRecord" }, 0] } } },
          {
            $project: {
              _id: { $concat: ["legacy:", { $toString: "$_id" }] },
              transactionId: { $ifNull: ["$stripePaymentIntentId", "$stripeCheckoutSessionId"] },
              stripeCheckoutSessionId: 1,
              stripePaymentIntentId: 1,
              appointmentId: { $toString: "$_id" },
              patientId: 1,
              doctorId: 1,
              amount: { $ifNull: ["$stripeAmountTotal", { $multiply: ["$consultationFee", 100] }] },
              currency: { $ifNull: ["$stripeCurrency", "bdt"] },
              paymentMethod: { $ifNull: ["$stripePaymentMethod", "Unknown"] },
              paymentStatus: 1,
              transactionDate: { $ifNull: ["$paidAt", "$updatedAt"] },
            },
          },
        ],
      },
    },
  ];
}

export async function GET(request) {
  await connection();
  const { response } = await requireApiRole(["admin"]);
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const status = searchParams.get("status") || "";
  const query = searchParams.get("q")?.trim().slice(0, 100) || "";
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";

  if (status && !PAYMENT_STATUSES.includes(status)) {
    return jsonError("Invalid payment status filter", 400);
  }
  if ((from && !isDate(from)) || (to && !isDate(to))) {
    return jsonError("Dates must use YYYY-MM-DD format", 400);
  }
  if (from && to && from > to) {
    return jsonError("The start date must not be after the end date", 400);
  }

  const filter = {};
  if (status) filter.paymentStatus = status;
  if (from || to) {
    filter.transactionDate = {};
    if (from) filter.transactionDate.$gte = new Date(`${from}T00:00:00.000Z`);
    if (to) {
      const exclusiveEnd = new Date(`${to}T00:00:00.000Z`);
      exclusiveEnd.setUTCDate(exclusiveEnd.getUTCDate() + 1);
      filter.transactionDate.$lt = exclusiveEnd;
    }
  }
  if (query) {
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = { $regex: escaped, $options: "i" };
    filter.$or = [
      { transactionId: regex },
      { stripeCheckoutSessionId: regex },
      { stripePaymentIntentId: regex },
      { appointmentId: regex },
      { patientName: regex },
      { patientEmail: regex },
      { doctorName: regex },
    ];
  }

  try {
    const db = await getDatabase();
    const transactions = db.collection("transactions");
    const [summary, results] = await Promise.all([
      transactions
        .aggregate([
          ...transactionSources(),
          { $group: {
            _id: null,
            totalTransactions: { $sum: 1 },
            totalPaidAmount: {
              $sum: {
                $cond: [
                  { $eq: ["$paymentStatus", "paid"] },
                  { $ifNull: ["$amount", 0] },
                  0,
                ],
              },
            },
          } },
        ])
        .toArray(),
      transactions
        .aggregate([
          ...transactionSources(),
          {
            $lookup: {
              from: "user",
              let: { patientId: "$patientId" },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: [{ $toString: "$_id" }, { $toString: "$$patientId" }],
                    },
                  },
                },
                { $project: { _id: 0, name: 1, email: 1 } },
              ],
              as: "patient",
            },
          },
          {
            $lookup: {
              from: "doctors",
              localField: "doctorId",
              foreignField: "userId",
              pipeline: [{ $project: { _id: 0, name: 1 } }],
              as: "doctor",
            },
          },
          {
            $addFields: {
              patientName: {
                $ifNull: ["$patientName", { $ifNull: [{ $arrayElemAt: ["$patient.name", 0] }, "Patient"] }],
              },
              patientEmail: {
                $ifNull: ["$patientEmail", { $ifNull: [{ $arrayElemAt: ["$patient.email", 0] }, ""] }],
              },
              doctorName: {
                $ifNull: ["$doctorName", { $ifNull: [{ $arrayElemAt: ["$doctor.name", 0] }, "Doctor"] }],
              },
            },
          },
          { $match: filter },
          {
            $facet: {
              transactions: [
                { $sort: { transactionDate: -1, _id: -1 } },
                { $skip: (page - 1) * PAGE_SIZE },
                { $limit: PAGE_SIZE },
                {
                  $project: {
                    _id: 0,
                    transactionId: 1,
                    stripeCheckoutSessionId: 1,
                    stripePaymentIntentId: 1,
                    appointmentId: 1,
                    patientName: 1,
                    patientEmail: 1,
                    doctorName: 1,
                    amount: 1,
                    currency: 1,
                    paymentMethod: 1,
                    paymentStatus: 1,
                    transactionDate: 1,
                  },
                },
              ],
              pagination: [{ $count: "total" }],
            },
          },
        ])
        .toArray(),
    ]);

    const data = results[0] || { transactions: [], pagination: [] };
    const total = data.pagination[0]?.total || 0;
    const totals = summary[0] || { totalTransactions: 0, totalPaidAmount: 0 };

    return jsonOk({
      transactions: data.transactions.map((transaction) => ({
        ...transaction,
        amount: Number(transaction.amount || 0) / 100,
      })),
      pagination: {
        page,
        limit: PAGE_SIZE,
        total,
        totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      },
      summary: {
        totalTransactions: totals.totalTransactions,
        totalPaidAmount: totals.totalPaidAmount / 100,
      },
    });
  } catch (error) {
    console.error("Admin transactions GET error:", error);
    return jsonError("Failed to load transaction records", 500);
  }
}
