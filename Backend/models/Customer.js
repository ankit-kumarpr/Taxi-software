const mongoose = require("mongoose");

/** Three customer buckets as requested */
const CUSTOMER_TYPES = ["UNVERIFIED", "VERIFIED", "B2B"];

const customerSchema = new mongoose.Schema(
    {
        customerId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        mobileNumber: {
            type: String,
            required: true,
            trim: true,
        },
        /** Normalized last-10 digits for uniqueness / lookup */
        mobileKey: {
            type: String,
            required: true,
            trim: true,
            index: true,
            unique: true,
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: null,
        },
        type: {
            type: String,
            enum: CUSTOMER_TYPES,
            default: "UNVERIFIED",
            index: true,
        },
        companyName: {
            type: String,
            trim: true,
            default: "",
        },
        gstin: {
            type: String,
            trim: true,
            uppercase: true,
            default: "",
        },
        billingAddress: {
            type: String,
            trim: true,
            default: "",
        },
        notes: {
            type: String,
            trim: true,
            default: "",
        },
        sourceLead: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Lead",
            default: null,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        verifiedAt: {
            type: Date,
            default: null,
        },
        verifiedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
    },
    { timestamps: true }
);

customerSchema.index({ name: "text", mobileNumber: "text", email: "text", companyName: "text", customerId: "text" });
customerSchema.index({ type: 1, createdAt: -1 });

const Customer = mongoose.model("Customer", customerSchema);

module.exports = Customer;
module.exports.CUSTOMER_TYPES = CUSTOMER_TYPES;
