import mongoose from "mongoose";
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  pet: { type: mongoose.Schema.Types.ObjectId, ref: "Pet", required: true },
  type: { type: String, enum: ["Prescription", "Medical History"], required: true },
  title: { type: String, required: true },
  details: { type: String, required: true },
  date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  veterinarian: String
}, { timestamps: true });
export default mongoose.model("Record", schema);
