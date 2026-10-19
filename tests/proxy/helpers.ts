import { expect } from "vitest";
import { NextRequest } from "next/server";

export const BASE_URL = "http://localhost:3000";

export function makeRequest(path: string, cookie?: string) {
  return new NextRequest(new URL(path, BASE_URL), {
    headers: cookie ? { cookie } : undefined,
  });
}

// NextResponse.redirect defaults to 307 with an absolute Location header
export function expectRedirect(res: Response, path: string) {
  expect(res.status).toBe(307); 
  // Location header gives the path that the user is being redirected to which enables testing that proxy
  // sends to user to the intended endpoint 
  const location = res.headers.get("location");
  expect(location).not.toBeNull();
  expect(new URL(location!).pathname).toBe(path);
}

// NextResponse.next(): request continues to the route unchanged
export function expectPassThrough(res: Response) {
  expect(res.status).toBe(200);
  expect(res.headers.get("location")).toBeNull(); //Location header shouldn't be present if a redirect did not occur.
}
