import mongoose from "mongoose";
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  pet: { type: mongoose.Schema.Types.ObjectId, ref: "Pet", required: true },
  vetName: { type: String, default: "Available Veterinarian" },
  date: { type: String, required: true },
  time: { type: String, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ["Booked", "Cancelled", "Completed"], default: "Booked" }
}, { timestamps: true });
export default mongoose.model("Appointment", schema);
