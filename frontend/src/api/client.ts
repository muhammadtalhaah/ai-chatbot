import { create } from "apisauce";
import { getAccessToken } from "@/services/authSession";

const apiClient = create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000",
  timeout: 30000,
});

apiClient.addRequestTransform((request) => {
  const token = getAccessToken();
  if (token) {
    request.headers = request.headers ?? {};
    request.headers.Authorization = `Bearer ${token}`;
  }
});

export default apiClient;

