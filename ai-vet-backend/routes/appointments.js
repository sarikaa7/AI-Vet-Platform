import { Router } from "express";
import Appointment from "../models/Appointment.js";
import Pet from "../models/Pet.js";
import auth from "../middleware/auth.js";
const router=Router(); router.use(auth);
router.get("/",async(req,res,next)=>{try{res.json(await Appointment.find({owner:req.user.id}).populate("pet","name species").sort({date:1,time:1}));}catch(e){next(e);}});
router.post("/",async(req,res,next)=>{try{
 const {pet,date,time,reason}=req.body;
 const owned=await Pet.findOne({_id:pet,owner:req.user.id});
 if(!owned)return res.status(400).json({message:"Choose one of your registered pets."});
 if(!date||!time||!reason)return res.status(400).json({message:"Date, time and reason are required."});
 res.status(201).json(await Appointment.create({owner:req.user.id,pet,date,time,reason,vetName:req.body.vetName||"Available Veterinarian"}));
}catch(e){next(e);}});
router.patch("/:id/cancel",async(req,res,next)=>{try{const a=await Appointment.findOneAndUpdate({_id:req.params.id,owner:req.user.id},{status:"Cancelled"},{new:true});if(!a)return res.status(404).json({message:"Appointment not found"});res.json(a);}catch(e){next(e);}});
export default router;
