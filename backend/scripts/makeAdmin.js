// Donne le rôle admin à un compte existant :
//   npm run make-admin -- email@exemple.com
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import userModel from "../models/userModel.js";

const email = process.argv[2];
if (!email) {
  console.error("Usage : npm run make-admin -- email@exemple.com");
  process.exit(1);
}

await connectDB();
const user = await userModel.findOneAndUpdate({ email }, { role: "admin" });
console.log(user ? `${email} est maintenant admin` : `Aucun compte avec ${email}`);
await mongoose.disconnect();
