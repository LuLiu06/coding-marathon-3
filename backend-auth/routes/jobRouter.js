const express = require("express");

const {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} = require("../controllers/jobControllers");

const protect=require ("../middleware/requireAuth");
const router = express.Router();

router.get("/", getAllJobs);
router.post("/",protect, createJob);
router.get("/:jobId", getJobById);
router.put("/:jobId",protect, updateJob);
router.delete("/:jobId", protect,deleteJob);

module.exports = router;
