const express = require("express");
const router = express.Router();
const {
    createVehicleCategory,
    getVehicleCategories,
    getVehicleCategoryById,
    updateVehicleCategory,
    changeVehicleCategoryStatus,
    deleteVehicleCategory,
} = require("../controllers/vehicleCategory.controller");
const { receiveVehicleCategoryMedia } = require("../config/upload");
const { requirePermission } = require("../middlewares/auth.middleware");

router.post(
    "/create",
    requirePermission("vehicle_categories.create", "vehicle_categories.manage"),
    receiveVehicleCategoryMedia,
    createVehicleCategory
);
router.get(
    "/list",
    requirePermission("vehicle_categories.view", "vehicle_categories.manage"),
    getVehicleCategories
);
router.get(
    "/details/:id",
    requirePermission("vehicle_categories.view", "vehicle_categories.manage"),
    getVehicleCategoryById
);
router.patch(
    "/update/:id",
    requirePermission("vehicle_categories.edit", "vehicle_categories.manage"),
    receiveVehicleCategoryMedia,
    updateVehicleCategory
);
router.patch(
    "/status/:id",
    requirePermission("vehicle_categories.status", "vehicle_categories.manage"),
    changeVehicleCategoryStatus
);
router.delete(
    "/:id",
    requirePermission("vehicle_categories.delete", "vehicle_categories.manage"),
    deleteVehicleCategory
);

module.exports = router;
