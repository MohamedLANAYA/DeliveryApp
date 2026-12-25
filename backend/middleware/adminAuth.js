import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

// Autorise uniquement les utilisateurs dont le rôle est "admin".
// Le rôle est relu en base : un admin rétrogradé perd l'accès tout de suite.
const adminAuth = async (req, res, next) => {
  const { token } = req.headers;
  if (!token) {
    return res.status(401).json({ success: false, message: "Token manquant" });
  }

  let id;
  try {
    ({ id } = jwt.verify(token, process.env.JWT_SECRET));
  } catch {
    return res.status(401).json({ success: false, message: "Token invalide" });
  }

  try {
    const user = await userModel.findById(id);
    if (user?.role !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Accès réservé aux administrateurs" });
    }
    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
};

export default adminAuth;
