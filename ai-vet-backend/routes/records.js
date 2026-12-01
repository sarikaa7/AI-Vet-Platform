import { Router } from "express";
import Record from "../models/Record.js";
import Pet from "../models/Pet.js";
import auth from "../middleware/auth.js";
const router=Router();router.use(auth);
router.get("/",async(req,res,next)=>{try{res.json(await Record.find({owner:req.user.id}).populate("pet","name species").sort({date:-1}));}catch(e){next(e);}});
router.post("/",async(req,res,next)=>{try{
 const {pet,type,title,details}=req.body;
 const owned=await Pet.findOne({_id:pet,owner:req.user.id});
 if(!owned)return res.status(400).json({message:"Choose one of your registered pets."});
 if(!["Prescription","Medical History"].includes(type)||!title||!details)return res.status(400).json({message:"Valid type, title and details are required."});
 res.status(201).json(await Record.create({...req.body,owner:req.user.id}));
}catch(e){next(e);}});
export default router;
