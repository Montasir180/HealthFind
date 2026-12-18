import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth } from "@/lib/auth";

export function jsonOk(data = {}, { status = 200, message } = {}) {
  return NextResponse.json(
    { success: true, data, ...(message ? { message } : {}) },
    { status }
  );
}

export function jsonError(message, status = 500) {
  return NextResponse.json({ success: false, message }, { status });
}

export function isAccountDisabled(user) {
  return user?.accountStatus === "disabled";
}

/**
 * Returns { session, user } for an authenticated, enabled user whose role
 * is in allowedRoles. Otherwise returns { response } (a ready-to-return
 * error Response). Never trusts client-supplied roles or user IDs.
 */
export async function requireApiRole(allowedRoles) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { response: jsonError("Unauthorized", 401) };
  }

  if (isAccountDisabled(session.user)) {
    return { response: jsonError("Account disabled", 403) };
  }

  if (!allowedRoles.includes(session.user.role)) {
    return { response: jsonError("Forbidden", 403) };
  }

  return { session, user: session.user };
}

export function parsePagination(searchParams, { maxLimit = 50 } = {}) {
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(
    maxLimit,
    Math.max(1, Number.parseInt(searchParams.get("limit") || "20", 10) || 20)
  );
  return { page, limit, skip: (page - 1) * limit };
}

/** Better Auth stores user _id as ObjectId but session exposes it as string. */
export function userRefValues(id) {
  const values = [id];
  if (typeof id === "string" && ObjectId.isValid(id)) {
    values.push(new ObjectId(id));
  }
  return values;
}

export function cleanString(value, { maxLength = 500 } = {}) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}
