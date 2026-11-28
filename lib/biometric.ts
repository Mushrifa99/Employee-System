import { createHmac, timingSafeEqual } from "crypto";
export function verifyDeviceSignature(rawBody:string, signature:string| null) {
 const secret=process.env.BIOMETRIC_WEBHOOK_SECRET;
 if(!secret || !signature) return false;
 const expected=createHmac("sha256",secret).update(rawBody).digest("hex");
 try { return timingSafeEqual(Buffer.from(expected),Buffer.from(signature)); } catch { return false; }
}
// Device gateway contract: POST JSON {deviceId, employeeCode, event:"check_in"|"check_out", timestamp, verificationRef}
// Never store fingerprint images/templates in this application database.
