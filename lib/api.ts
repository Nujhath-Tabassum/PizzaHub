const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  const tokenResponse = await fetch("/api/auth/token", {
    credentials: "include",
  });

  if (!tokenResponse.ok) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const { token } = await tokenResponse.json();

  const headers = new Headers(options.headers);

  headers.set("Authorization", `Bearer ${token}`);

  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return response;
}