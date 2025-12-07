const mongoose = require("mongoose");

const CattleSchema = new mongoose.Schema({
    breed: { type: String, required: true },   // Cattle breed (e.g., Jersey, Holstein)
    weight: { type: Number, required: true },  // Weight in kg
    age: { type: Number, required: true },     // Age in years
    health: { type: String, required: true },  // Health condition (e.g., "Healthy", "Needs Care")
    imageId: { type: String, required: true }, // Stores GridFS image ID
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "userdata" } // Reference to the seller (user)
}, { timestamps: true }); // Adds createdAt and updatedAt fields

const Cattle = mongoose.model("Cattle", CattleSchema);
module.exports = Cattle;
