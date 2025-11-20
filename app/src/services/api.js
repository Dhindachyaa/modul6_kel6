// app/src/services/api.js
import { BACKEND_URL } from "./config.js";

async function request(path, options = {}) {
  if (!BACKEND_URL) {
    throw new Error("BACKEND_URL is not set in app.json");
  }

  // Ambil token dari options jika tersedia
  const token = options.token; 
  delete options.token; 

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  // Tambahkan Authorization header jika token ada
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BACKEND_URL}${path}`, {
    headers: headers, // <-- Gunakan headers yang sudah dimodifikasi
    ...options,
  });

  if (!response.ok) {
    const message = await response.text();
    // Tambahkan penanganan khusus untuk 401 Unauthorized
    if (response.status === 401) {
       throw new Error("Unauthorized (401). Silakan login untuk melakukan aksi ini.");
    }
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return response.status === 204 ? null : response.json();
}

export const Api = {
  getSensorReadings() {
    return request("/api/readings");
  },
  getThresholds() {
    return request("/api/thresholds");
  },
  // Tambahkan parameter token ke fungsi createThreshold
  createThreshold(payload, token) { // <-- MODIFIKASI: Tambah token
    return request("/api/thresholds", {
      method: "POST",
      body: JSON.stringify(payload),
      token: token, // <-- Kirim token ke fungsi request
    });
  },
};