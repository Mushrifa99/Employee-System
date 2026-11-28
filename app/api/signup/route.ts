
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import pool from "@/lib/db";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let conn;

  try {
    const body = await req.json();

    const firstName = String(body.firstName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (
      !firstName ||
      !lastName ||
      firstName.length > 100 ||
      lastName.length > 100 ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      email.length > 190 ||
      password.length < 10 ||
      password.length > 128
    ) {
      return NextResponse.json(
        { error: "Enter valid details. Password must be at least 10 characters." },
        { status: 400 }
      );
    }

    conn = await pool.getConnection();

    const [existing] = await conn.execute<RowDataPacket[]>(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "This email is already registered." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const employeeCode =
      "PEND-" + randomBytes(5).toString("hex").toUpperCase();

    await conn.beginTransaction();

    const [userResult] = await conn.execute<ResultSetHeader>(
      `INSERT INTO users
       (email, password_hash, role, approval_status, is_active)
       VALUES (?, ?, 'employee', 'pending', 1)`,
      [email, passwordHash]
    );

    await conn.execute(
      `INSERT INTO employees
       (user_id, employee_code, first_name, last_name, email, phone)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userResult.insertId,
        employeeCode,
        firstName,
        lastName,
        email,
        phone || null
      ]
    );

    await conn.commit();

    return NextResponse.json(
      {
        ok: true,
        message: "Registration submitted. Please wait for HR approval."
      },
      { status: 201 }
    );

  } catch (error) {
    if (conn) {
      try {
        await conn.rollback();
      } catch {}
    }

    console.error("Signup error:", error);

    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );

  } finally {
    conn?.release();
  }
}
