const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema(
    {
        url: { type: String, required: true },
        originalName: { type: String, default: "" },
        mimeType: { type: String, default: "" },
        size: { type: Number, default: 0 },
        uploadedAt: { type: Date, default: Date.now },
    },
    { _id: false }
);

const vehicleCategorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        slug: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        shortDescription: { type: String, trim: true, default: "" },
        description: { type: String, trim: true, default: "" },
        image: { type: imageSchema, default: null },
        seats: { type: Number, default: 0, min: 0 },
        luggage: { type: String, trim: true, default: "" },
        features: { type: [String], default: [] },
        sampleFareNote: { type: String, trim: true, default: "" },
        sortOrder: { type: Number, default: 0 },
        metaTitle: { type: String, trim: true, default: "" },
        metaDescription: { type: String, trim: true, default: "" },
        status: {
            type: String,
            enum: ["DRAFT", "PUBLISHED", "INACTIVE"],
            default: "DRAFT",
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    },
    { timestamps: true }
);

vehicleCategorySchema.index({ status: 1, sortOrder: 1, createdAt: -1 });
vehicleCategorySchema.index({ name: "text", shortDescription: "text", slug: "text" });

module.exports = mongoose.model("VehicleCategory", vehicleCategorySchema);
