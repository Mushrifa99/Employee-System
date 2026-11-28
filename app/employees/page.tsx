import {redirect} from "next/navigation";import {getUser} from "@/lib/auth";import EmployeesClient from "./ui";
export default async function Employees(){const u=await getUser();if(!u)redirect("/login");return <EmployeesClient role={u.role}/>}
