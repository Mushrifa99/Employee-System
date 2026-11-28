import {redirect} from "next/navigation";import {getUser} from "@/lib/auth";import PayrollClient from "./ui";
export default async function Payroll(){const u=await getUser();if(!u)redirect("/login");if(!["admin","hr"].includes(u.role))redirect("/dashboard");return <PayrollClient/>}
