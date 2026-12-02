const express = require("express");
const router = express.Router();
const { requirePermission } = require("../middlewares/auth.middleware");
const {
    createCustomerFromLead,
    getCustomers,
    getCustomerTypeCounts,
    getCustomerById,
    updateCustomer,
    changeCustomerType,
    deleteCustomer,
} = require("../controllers/customer.controller");

/**
 * @swagger
 * tags:
 *   name: Admin - Customers
 *   description: Customers are created only by converting a lead (Unverified / Verified / B2B)
 */

/** Only path to create a customer — convert an existing lead */
router.post(
    "/from-lead/:leadId",
    requirePermission("customers.create"),
    createCustomerFromLead
);
router.get("/list", requirePermission("customers.view"), getCustomers);
router.get("/type-counts", requirePermission("customers.view"), getCustomerTypeCounts);
router.get("/details/:id", requirePermission("customers.view"), getCustomerById);
router.patch("/update/:id", requirePermission("customers.edit"), updateCustomer);
router.patch("/type/:id", requirePermission("customers.verify"), changeCustomerType);
router.delete("/:id", requirePermission("customers.delete"), deleteCustomer);

module.exports = router;
