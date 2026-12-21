const rawBaseUrl = (
  import.meta.env.VITE_BASE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export const config = {
  baseApiUrl: `${rawBaseUrl}/api/v1`,
};
