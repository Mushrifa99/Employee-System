
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";
import { createSession } from "@/lib/auth";
import type { RowDataPacket } from "mysql2";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT id, email, password_hash, role, approval_status
       FROM users
       WHERE email = ? AND is_active = 1
       LIMIT 1`,
      [email]
    );

    const user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.approval_status === "pending") {
      return NextResponse.json(
        { error: "Your account is waiting for HR approval." },
        { status: 403 }
      );
    }

    if (user.approval_status === "rejected") {
      return NextResponse.json(
        { error: "Your registration was rejected. Please contact HR." },
        { status: 403 }
      );
    }

    await createSession({
      id: Number(user.id),
      email: user.email,
      role: user.role
    });

    return NextResponse.json({ ok: true });

  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { error: "Sign-in failed." },
      { status: 500 }
    );
  }
}
