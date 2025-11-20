// backend/src/middleware/authMiddleware.js
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

// Ambil JWT Secret dari .env
const JWT_SECRET = process.env.SUPABASE_JWT_SECRET;

const protect = (req, res, next) => {
  let token;

  // Cek jika header Authorization ada dan berawalan 'Bearer'
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      // Ambil token dari header (Bearer [token])
      token = req.headers.authorization.split(" ")[1];

      if (!JWT_SECRET) {
         console.error("SUPABASE_JWT_SECRET is missing in .env");
         return res.status(500).send("Server configuration error.");
      }
      
      // Verifikasi token
      const decoded = jwt.verify(token, JWT_SECRET);

      // Jika valid, simpan payload user dan lanjutkan
      req.user = decoded; 
      next();
    } catch (error) {
      console.error("JWT Verification Error:", error.message);
      res.status(401).send("Not authorized. Token invalid or expired."); // 401 Unauthorized
    }
  }

  if (!token) {
    res.status(401).send("Not authorized. No token provided."); // 401 Unauthorized
  }
};

export { protect };