const VehicleCategory = require("../models/VehicleCategory");
const { escapeRegex, parsePagination, paginationMeta } = require("../utils/pagination");
const { toDocumentMeta, removeLocalFile } = require("../config/upload");

const slugify = (value) =>
    String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

const parseJsonField = (raw, fallback) => {
    if (raw == null || raw === "") return fallback;
    if (typeof raw === "object") return raw;
    try {
        return JSON.parse(raw);
    } catch {
        return fallback;
    }
};

const normalizeStringList = (raw) => {
    const list = parseJsonField(raw, Array.isArray(raw) ? raw : []);
    if (!Array.isArray(list)) return [];
    return list.map((item) => String(item || "").trim()).filter(Boolean);
};

const ensureUniqueSlug = async (baseSlug, excludeId = null) => {
    let slug = slugify(baseSlug) || `vehicle-${Date.now()}`;
    let n = 0;
    while (true) {
        const candidate = n === 0 ? slug : `${slug}-${n}`;
        const filter = { slug: candidate };
        if (excludeId) filter._id = { $ne: excludeId };
        const exists = await VehicleCategory.exists(filter);
        if (!exists) return candidate;
        n += 1;
    }
};

const createVehicleCategory = async (req, res, next) => {
    try {
        const {
            name,
            slug,
            shortDescription,
            description,
            seats,
            luggage,
            features,
            sampleFareNote,
            sortOrder,
            metaTitle,
            metaDescription,
            status,
        } = req.body;

        if (!name || !String(name).trim()) {
            return res.status(400).json({ success: false, message: "Name is required" });
        }

        const imageFile = req.files?.image?.[0] || req.files?.mainImage?.[0];
        const finalSlug = await ensureUniqueSlug(slug || name);

        const category = await VehicleCategory.create({
            name: String(name).trim(),
            slug: finalSlug,
            shortDescription: shortDescription ? String(shortDescription).trim() : "",
            description: description ? String(description).trim() : "",
            image: imageFile ? toDocumentMeta(imageFile, "vehicle-categories") : null,
            seats: Number.isFinite(Number(seats)) ? Number(seats) : 0,
            luggage: luggage ? String(luggage).trim() : "",
            features: normalizeStringList(features),
            sampleFareNote: sampleFareNote ? String(sampleFareNote).trim() : "",
            sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
            metaTitle: metaTitle ? String(metaTitle).trim() : "",
            metaDescription: metaDescription ? String(metaDescription).trim() : "",
            status: ["DRAFT", "PUBLISHED", "INACTIVE"].includes(status) ? status : "DRAFT",
            createdBy: req.user._id,
        });

        res.status(201).json({
            success: true,
            message: "Vehicle category created successfully",
            data: category,
        });
    } catch (error) {
        next(error);
    }
};

const getVehicleCategories = async (req, res, next) => {
    try {
        const { search, status, page = 1, limit = 12 } = req.query;
        const { pageNum, limitNum, skip } = parsePagination(page, limit);
        const filter = {};

        if (status && ["DRAFT", "PUBLISHED", "INACTIVE"].includes(status)) {
            filter.status = status;
        }
        if (search) {
            const safe = escapeRegex(search);
            filter.$or = [
                { name: { $regex: safe, $options: "i" } },
                { slug: { $regex: safe, $options: "i" } },
                { shortDescription: { $regex: safe, $options: "i" } },
            ];
        }

        const [total, data] = await Promise.all([
            VehicleCategory.countDocuments(filter),
            VehicleCategory.find(filter)
                .sort({ sortOrder: 1, createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
        ]);

        res.status(200).json({
            success: true,
            data,
            pagination: paginationMeta(total, pageNum, limitNum),
        });
    } catch (error) {
        next(error);
    }
};

const getVehicleCategoryById = async (req, res, next) => {
    try {
        const category = await VehicleCategory.findById(req.params.id).lean();
        if (!category) {
            return res.status(404).json({ success: false, message: "Vehicle category not found" });
        }
        res.status(200).json({ success: true, data: category });
    } catch (error) {
        next(error);
    }
};

const updateVehicleCategory = async (req, res, next) => {
    try {
        const category = await VehicleCategory.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ success: false, message: "Vehicle category not found" });
        }

        const {
            name,
            slug,
            shortDescription,
            description,
            seats,
            luggage,
            features,
            sampleFareNote,
            sortOrder,
            metaTitle,
            metaDescription,
            status,
            removeImage,
        } = req.body;

        if (name != null) {
            if (!String(name).trim()) {
                return res.status(400).json({ success: false, message: "Name cannot be empty" });
            }
            category.name = String(name).trim();
        }
        if (slug != null || name != null) {
            category.slug = await ensureUniqueSlug(slug || category.name, category._id);
        }
        if (shortDescription != null) category.shortDescription = String(shortDescription).trim();
        if (description != null) category.description = String(description).trim();
        if (seats != null) category.seats = Number.isFinite(Number(seats)) ? Number(seats) : category.seats;
        if (luggage != null) category.luggage = String(luggage).trim();
        if (features != null) category.features = normalizeStringList(features);
        if (sampleFareNote != null) category.sampleFareNote = String(sampleFareNote).trim();
        if (sortOrder != null) {
            category.sortOrder = Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : category.sortOrder;
        }
        if (metaTitle != null) category.metaTitle = String(metaTitle).trim();
        if (metaDescription != null) category.metaDescription = String(metaDescription).trim();
        if (status && ["DRAFT", "PUBLISHED", "INACTIVE"].includes(status)) {
            category.status = status;
        }

        const imageFile = req.files?.image?.[0] || req.files?.mainImage?.[0];
        if (imageFile) {
            if (category.image) removeLocalFile(category.image);
            category.image = toDocumentMeta(imageFile, "vehicle-categories");
        } else if (String(removeImage) === "true" || removeImage === true) {
            if (category.image) removeLocalFile(category.image);
            category.image = null;
        }

        await category.save();

        res.status(200).json({
            success: true,
            message: "Vehicle category updated successfully",
            data: category,
        });
    } catch (error) {
        next(error);
    }
};

const changeVehicleCategoryStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!["DRAFT", "PUBLISHED", "INACTIVE"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }
        const category = await VehicleCategory.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!category) {
            return res.status(404).json({ success: false, message: "Vehicle category not found" });
        }
        res.status(200).json({
            success: true,
            message: `Marked ${status}`,
            data: category,
        });
    } catch (error) {
        next(error);
    }
};

const deleteVehicleCategory = async (req, res, next) => {
    try {
        const category = await VehicleCategory.findByIdAndDelete(req.params.id);
        if (!category) {
            return res.status(404).json({ success: false, message: "Vehicle category not found" });
        }
        if (category.image) removeLocalFile(category.image);
        res.status(200).json({ success: true, message: "Vehicle category deleted successfully" });
    } catch (error) {
        next(error);
    }
};

const getPublishedVehicleCategories = async (req, res, next) => {
    try {
        const { search, page = 1, limit = 48 } = req.query;
        const { pageNum, limitNum, skip } = parsePagination(page, limit);
        const filter = { status: "PUBLISHED" };

        if (search) {
            const safe = escapeRegex(search);
            filter.$or = [
                { name: { $regex: safe, $options: "i" } },
                { slug: { $regex: safe, $options: "i" } },
                { shortDescription: { $regex: safe, $options: "i" } },
            ];
        }

        const [total, data] = await Promise.all([
            VehicleCategory.countDocuments(filter),
            VehicleCategory.find(filter)
                .sort({ sortOrder: 1, createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
        ]);

        res.status(200).json({
            success: true,
            data,
            pagination: paginationMeta(total, pageNum, limitNum),
        });
    } catch (error) {
        next(error);
    }
};

const getPublishedVehicleCategoryBySlug = async (req, res, next) => {
    try {
        const slug = slugify(req.params.slug);
        if (!slug) {
            return res.status(400).json({ success: false, message: "Invalid slug" });
        }
        const category = await VehicleCategory.findOne({ slug, status: "PUBLISHED" }).lean();
        if (!category) {
            return res.status(404).json({ success: false, message: "Vehicle category not found" });
        }
        res.status(200).json({ success: true, data: category });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createVehicleCategory,
    getVehicleCategories,
    getVehicleCategoryById,
    updateVehicleCategory,
    changeVehicleCategoryStatus,
    deleteVehicleCategory,
    getPublishedVehicleCategories,
    getPublishedVehicleCategoryBySlug,
};
