const Counter = require("../models/Counter");

/**
 * Customer IDs: TWCUS + seq
 * e.g. TWCUS001, TWCUS002
 */
const generateCustomerId = async () => {
    const counter = await Counter.findOneAndUpdate(
        { id: "TWCUSTOMER" },
        { $inc: { seq: 1 } },
        { returnDocument: "after", upsert: true }
    );

    return `TWCUS${String(counter.seq).padStart(3, "0")}`;
};

module.exports = { generateCustomerId };
