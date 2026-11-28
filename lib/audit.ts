import pool from "@/lib/db";
export async function audit(userId:number|null,action:string,entityType?:string,entityId?:string,details?:unknown) {
 await pool.execute("INSERT INTO audit_logs(actor_user_id,action,entity_type,entity_id,details) VALUES(?,?,?,?,?)",
 [userId,action,entityType||null,entityId||null,details?JSON.stringify(details):null]);
}
