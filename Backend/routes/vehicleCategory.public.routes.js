const express = require("express");
const router = express.Router();
const {
    getPublishedVehicleCategories,
    getPublishedVehicleCategoryBySlug,
} = require("../controllers/vehicleCategory.controller");

router.get("/list", getPublishedVehicleCategories);
router.get("/slug/:slug", getPublishedVehicleCategoryBySlug);

module.exports = router;
