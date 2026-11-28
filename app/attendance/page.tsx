import {redirect} from "next/navigation";import {getUser} from "@/lib/auth";import AttendanceClient from "./ui";
export default async function Attendance(){const u=await getUser();if(!u)redirect("/login");return <AttendanceClient role={u.role}/>}
