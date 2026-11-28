
import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireRoles } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import type { RowDataPacket } from "mysql2";

export async function GET() {
  try {
    await requireRoles("admin", "hr");

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT
        u.id AS userId,
        u.email,
        u.created_at AS registeredAt,
        e.first_name AS firstName,
        e.last_name AS lastName,
        e.employee_code AS employeeCode,
        e.phone
       FROM users u
       JOIN employees e ON e.user_id = u.id
       WHERE u.approval_status = 'pending'
       ORDER BY u.created_at ASC`
    );

    return NextResponse.json({ registrations: rows });

  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(req: NextRequest) {
  let conn;

  try {
    const actor = await requireRoles("admin", "hr");
    const body = await req.json();

    const userId = Number(body.userId);
    const decision = String(body.decision || "");

    if (
      !Number.isSafeInteger(userId) ||
      userId <= 0 ||
      !["approved", "rejected"].includes(decision)
    ) {
      return NextResponse.json(
        { error: "Invalid approval request." },
        { status: 400 }
      );
    }

    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [result] = await conn.execute(
      `UPDATE users
       SET approval_status = ?
       WHERE id = ?
       AND role = 'employee'
       AND approval_status = 'pending'`,
      [decision, userId]
    );

    const affected = (result as { affectedRows: number }).affectedRows;

    if (!affected) {
      await conn.rollback();

      return NextResponse.json(
        { error: "Registration not found or already reviewed." },
        { status: 404 }
      );
    }

    await conn.execute(
      `INSERT INTO audit_logs
       (actor_user_id, action, entity_type, entity_id)
       VALUES (?, ?, 'user', ?)`,
      [actor.id, `registration_${decision}`, String(userId)]
    );

    await conn.commit();

    return NextResponse.json({
      ok: true,
      message: `Registration ${decision}.`
    });

  } catch (error) {
    if (conn) {
      try {
        await conn.rollback();
      } catch {}
    }

    return errorResponse(error);

  } finally {
    conn?.release();
  }
}
