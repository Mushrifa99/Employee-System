import { NextResponse } from "next/server";
export function errorResponse(error: unknown) {
 const message=error instanceof Error?error.message:"Unexpected error";
 const status=message==="UNAUTHENTICATED"?401:message==="FORBIDDEN"?403:400;
 return NextResponse.json({error:status===400?"Request failed":message},{status});
}
