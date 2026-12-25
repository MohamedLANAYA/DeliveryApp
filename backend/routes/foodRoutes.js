import express from 'express';
import { addFood ,listFood,removeFood} from '../controllers/foodControllers.js';
import multer from "multer";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();
// Image Storage Engine

const storage = multer.diskStorage({
  destination:"upload",
  filename: (req,file,cb)=>{
    return cb(null,`${Date.now()} ${ file.originalname }`);
  }
});

const upload = multer({ storage:storage});
router.post("/add",adminAuth,upload.single("image"),addFood)
router.get("/list",listFood);
router.post("/remove",adminAuth,removeFood);

export default  router;