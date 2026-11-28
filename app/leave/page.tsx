import {redirect} from "next/navigation";import {getUser} from "@/lib/auth";import LeaveClient from "./ui";
export default async function Leave(){const u=await getUser();if(!u)redirect("/login");return <LeaveClient role={u.role}/>}
