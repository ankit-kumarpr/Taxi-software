const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const { CUSTOMER_TYPES } = require("../models/Customer");
const Lead = require("../models/Lead");
const { generateCustomerId } = require("../utils/generateCustomerId");
const { escapeRegex, parsePagination, paginationMeta } = require("../utils/pagination");

const normalizeMobileKey = (mobile) => {
    const digits = String(mobile || "").replace(/\D/g, "");
    return digits.length > 10 ? digits.slice(-10) : digits;
};

const populateCustomer = (query) =>
    query
        .populate("createdBy", "name email")
        .populate("verifiedBy", "name email")
        .populate("sourceLead", "leadId customerName mobileNumber status");

/**
 * ONLY way to create a customer — convert an existing lead (default UNVERIFIED).
 * Links lead.customerId. If mobile already a customer → link + return existing.
 */
const createCustomerFromLead = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.leadId)) {
            return res.status(400).json({ success: false, message: "Invalid lead ID format" });
        }

        const lead = await Lead.findById(req.params.leadId);
        if (!lead) {
            return res.status(404).json({ success: false, message: "Lead not found" });
        }

        if (lead.customerId) {
            const linked = await populateCustomer(Customer.findById(lead.customerId)).lean();
            if (linked) {
                return res.status(200).json({
                    success: true,
                    message: "Lead already linked to customer",
                    data: linked,
                    alreadyLinked: true,
                });
            }
        }

        const mobileKey = normalizeMobileKey(lead.mobileNumber);
        if (mobileKey.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Lead has invalid mobile number",
            });
        }

        let customer = await Customer.findOne({ mobileKey });
        let created = false;

        if (customer) {
            lead.customerId = customer._id;
            await lead.save();
        } else {
            const customerId = await generateCustomerId();
            customer = await Customer.create({
                customerId,
                name: lead.customerName,
                mobileNumber: lead.mobileNumber,
                mobileKey,
                email: lead.email || null,
                type: "UNVERIFIED",
                sourceLead: lead._id,
                createdBy: req.user?._id || null,
                notes: lead.customerRequirements
                    ? `From lead ${lead.leadId}: ${lead.customerRequirements}`
                    : `Created from lead ${lead.leadId}`,
            });
            lead.customerId = customer._id;
            await lead.save();
            created = true;
        }

        const populated = await populateCustomer(Customer.findById(customer._id)).lean();
        res.status(created ? 201 : 200).json({
            success: true,
            message: created
                ? "Customer created from lead (Unverified)"
                : "Existing customer linked to lead",
            data: populated,
            created,
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Customer with this mobile already exists",
            });
        }
        next(error);
    }
};

const getCustomers = async (req, res, next) => {
    try {
        const {
            search,
            type,
            mobileNumber,
            email,
            customerId,
            companyName,
            gstin,
            createdFrom,
            createdTo,
            sortBy = "createdAt",
            sortOrder = "desc",
            page: pageRaw,
            limit: limitRaw,
        } = req.query;

        const filter = {};

        if (type) {
            const t = String(type).trim().toUpperCase();
            if (!CUSTOMER_TYPES.includes(t)) {
                return res.status(400).json({
                    success: false,
                    message: `type must be ${CUSTOMER_TYPES.join(", ")}`,
                });
            }
            filter.type = t;
        }

        if (mobileNumber) {
            filter.mobileNumber = { $regex: escapeRegex(mobileNumber), $options: "i" };
        }
        if (email) {
            filter.email = { $regex: escapeRegex(email), $options: "i" };
        }
        if (customerId) {
            filter.customerId = { $regex: escapeRegex(customerId), $options: "i" };
        }
        if (companyName) {
            filter.companyName = { $regex: escapeRegex(companyName), $options: "i" };
        }
        if (gstin) {
            filter.gstin = { $regex: escapeRegex(gstin), $options: "i" };
        }

        if (createdFrom || createdTo) {
            filter.createdAt = {};
            if (createdFrom) {
                const from = new Date(createdFrom);
                if (!Number.isNaN(from.getTime())) filter.createdAt.$gte = from;
            }
            if (createdTo) {
                const to = new Date(createdTo);
                if (!Number.isNaN(to.getTime())) {
                    to.setHours(23, 59, 59, 999);
                    filter.createdAt.$lte = to;
                }
            }
            if (!Object.keys(filter.createdAt).length) delete filter.createdAt;
        }

        if (search && String(search).trim()) {
            const safe = escapeRegex(String(search).trim());
            filter.$or = [
                { name: { $regex: safe, $options: "i" } },
                { mobileNumber: { $regex: safe, $options: "i" } },
                { email: { $regex: safe, $options: "i" } },
                { customerId: { $regex: safe, $options: "i" } },
                { companyName: { $regex: safe, $options: "i" } },
                { gstin: { $regex: safe, $options: "i" } },
            ];
        }

        const allowedSort = new Set([
            "createdAt",
            "updatedAt",
            "name",
            "customerId",
            "type",
            "mobileNumber",
        ]);
        const sortField = allowedSort.has(String(sortBy)) ? String(sortBy) : "createdAt";
        const sortDir = String(sortOrder).toLowerCase() === "asc" ? 1 : -1;

        const { pageNum, limitNum, skip } = parsePagination(pageRaw, limitRaw);
        const [total, rows] = await Promise.all([
            Customer.countDocuments(filter),
            populateCustomer(
                Customer.find(filter)
                    .sort({ [sortField]: sortDir })
                    .skip(skip)
                    .limit(limitNum)
            ).lean(),
        ]);

        res.status(200).json({
            success: true,
            data: rows,
            pagination: paginationMeta(total, pageNum, limitNum),
            filters: {
                type: filter.type || null,
                search: search || null,
            },
        });
    } catch (error) {
        next(error);
    }
};

const getCustomerTypeCounts = async (req, res, next) => {
    try {
        const rows = await Customer.aggregate([
            { $group: { _id: "$type", count: { $sum: 1 } } },
        ]);
        const counts = { ALL: 0, UNVERIFIED: 0, VERIFIED: 0, B2B: 0 };
        for (const row of rows) {
            if (CUSTOMER_TYPES.includes(row._id)) {
                counts[row._id] = row.count;
                counts.ALL += row.count;
            }
        }
        res.status(200).json({ success: true, data: counts });
    } catch (error) {
        next(error);
    }
};

const getCustomerById = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid customer ID format" });
        }

        const customer = await populateCustomer(Customer.findById(req.params.id)).lean();
        if (!customer) {
            return res.status(404).json({ success: false, message: "Customer not found" });
        }

        const leads = await Lead.find({ customerId: customer._id })
            .select(
                "leadId customerName mobileNumber status travelDate pickupLocation dropLocation grandTotal paymentStatus createdAt"
            )
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        res.status(200).json({
            success: true,
            data: { ...customer, leads },
        });
    } catch (error) {
        next(error);
    }
};

const updateCustomer = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid customer ID format" });
        }

        const customer = await Customer.findById(req.params.id);
        if (!customer) {
            return res.status(404).json({ success: false, message: "Customer not found" });
        }

        const {
            name,
            mobileNumber,
            email,
            companyName,
            gstin,
            billingAddress,
            notes,
        } = req.body || {};

        if (name !== undefined) {
            if (!String(name).trim()) {
                return res.status(400).json({ success: false, message: "Name cannot be empty" });
            }
            customer.name = String(name).trim();
        }

        if (mobileNumber !== undefined) {
            const mobileKey = normalizeMobileKey(mobileNumber);
            if (mobileKey.length < 8) {
                return res.status(400).json({ success: false, message: "Enter a valid mobile number" });
            }
            const clash = await Customer.findOne({
                mobileKey,
                _id: { $ne: customer._id },
            });
            if (clash) {
                return res.status(409).json({
                    success: false,
                    message: `Mobile already used by ${clash.customerId}`,
                });
            }
            customer.mobileNumber = String(mobileNumber).trim();
            customer.mobileKey = mobileKey;
        }

        if (email !== undefined) {
            customer.email = email ? String(email).trim().toLowerCase() : null;
        }
        if (companyName !== undefined) customer.companyName = String(companyName || "").trim();
        if (gstin !== undefined) customer.gstin = String(gstin || "").trim().toUpperCase();
        if (billingAddress !== undefined) {
            customer.billingAddress = String(billingAddress || "").trim();
        }
        if (notes !== undefined) customer.notes = String(notes || "").trim();

        if (customer.type === "B2B" && !customer.companyName) {
            return res.status(400).json({
                success: false,
                message: "Company name is required for B2B customers",
            });
        }

        await customer.save();
        const populated = await populateCustomer(Customer.findById(customer._id)).lean();
        res.status(200).json({
            success: true,
            message: "Customer updated",
            data: populated,
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Customer with this mobile already exists",
            });
        }
        next(error);
    }
};

const changeCustomerType = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid customer ID format" });
        }

        const type = String(req.body?.type || "").trim().toUpperCase();
        if (!CUSTOMER_TYPES.includes(type)) {
            return res.status(400).json({
                success: false,
                message: `type must be ${CUSTOMER_TYPES.join(", ")}`,
            });
        }

        const customer = await Customer.findById(req.params.id);
        if (!customer) {
            return res.status(404).json({ success: false, message: "Customer not found" });
        }

        if (type === "B2B" && !customer.companyName && !String(req.body?.companyName || "").trim()) {
            return res.status(400).json({
                success: false,
                message: "Company name is required to mark customer as B2B",
            });
        }

        if (req.body?.companyName !== undefined) {
            customer.companyName = String(req.body.companyName || "").trim();
        }
        if (req.body?.gstin !== undefined) {
            customer.gstin = String(req.body.gstin || "").trim().toUpperCase();
        }
        if (req.body?.billingAddress !== undefined) {
            customer.billingAddress = String(req.body.billingAddress || "").trim();
        }

        customer.type = type;
        if (type === "VERIFIED") {
            customer.verifiedAt = new Date();
            customer.verifiedBy = req.user?._id || null;
        } else if (type === "UNVERIFIED") {
            customer.verifiedAt = null;
            customer.verifiedBy = null;
        }

        await customer.save();
        const populated = await populateCustomer(Customer.findById(customer._id)).lean();
        res.status(200).json({
            success: true,
            message: `Customer marked as ${type}`,
            data: populated,
        });
    } catch (error) {
        next(error);
    }
};

const deleteCustomer = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid customer ID format" });
        }

        const customer = await Customer.findById(req.params.id);
        if (!customer) {
            return res.status(404).json({ success: false, message: "Customer not found" });
        }

        await Lead.updateMany({ customerId: customer._id }, { $set: { customerId: null } });
        await customer.deleteOne();

        res.status(200).json({
            success: true,
            message: "Customer deleted",
            data: { id: req.params.id },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createCustomerFromLead,
    getCustomers,
    getCustomerTypeCounts,
    getCustomerById,
    updateCustomer,
    changeCustomerType,
    deleteCustomer,
};
