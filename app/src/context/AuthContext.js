// app/src/context/AuthContext.js (File BARU)
import React, { createContext, useContext, useState } from "react";
import { Alert } from "react-native";

const AuthContext = createContext();

// Ganti nilai ini dengan JWT token yang valid (didapat dari Supabase Auth)
// Anda bisa mendapatkan token ini dari browser setelah login Supabase
const VALID_JWT_TOKEN = 'YOUR_MOCK_VALID_JWT_TOKEN_HERE'; 
const MOCK_USER = { email: 'admin@gmail.com' };

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null); // Menyimpan { access_token: string }
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fungsi Login (Simulasi)
  const signIn = async (email, password) => {
    setLoading(true);
    // --- GANTI LOGIKA INI JIKA ANDA MEMBUAT API LOGIN BACKEND SENDIRI ---
    if (email === "admin@gmail.com" && password === "123456") {
      setSession({ access_token: VALID_JWT_TOKEN }); // Simpan token
      setUser(MOCK_USER);
      setLoading(false);
      return;
    } 
    
    setLoading(false);
    throw new Error("Invalid email or password.");
  };

  const signOut = () => {
    setSession(null);
    setUser(null);
    Alert.alert("Logout Berhasil");
  };

  return (
    <AuthContext.Provider value={{ session, user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);