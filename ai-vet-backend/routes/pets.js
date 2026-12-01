import { Router } from "express";
import Pet from "../models/Pet.js";
import auth from "../middleware/auth.js";
const router = Router();
router.use(auth);
router.get("/", async (req, res, next) => { try { res.json(await Pet.find({ owner: req.user.id }).sort({ createdAt: -1 })); } catch(e){next(e);} });
router.post("/", async (req, res, next) => {
  try { const { name, species } = req.body; if(!name || !species) return res.status(400).json({message:"Pet name and species are required."}); res.status(201).json(await Pet.create({ ...req.body, owner:req.user.id })); } catch(e){next(e);}
});
router.put("/:id", async (req,res,next)=>{try{const pet=await Pet.findOneAndUpdate({_id:req.params.id,owner:req.user.id},req.body,{new:true,runValidators:true});if(!pet)return res.status(404).json({message:"Pet not found"});res.json(pet);}catch(e){next(e);}});
router.delete("/:id", async(req,res,next)=>{try{const pet=await Pet.findOneAndDelete({_id:req.params.id,owner:req.user.id});if(!pet)return res.status(404).json({message:"Pet not found"});res.json({message:"Pet deleted"});}catch(e){next(e);}});
export default router;
