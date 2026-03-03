import { Router } from "express";
import {
  createAnalysis,
  getAnalyses,
  getAnalysis,
  submitRound,
  generateVerdictHandler,
  updateAnalysis,
} from "../controllers/analysisController.js";

const router = Router();

router.post("/", createAnalysis);
router.get("/", getAnalyses);
router.get("/:id", getAnalysis);
router.post("/:id/rounds", submitRound);
router.post("/:id/verdict", generateVerdictHandler);
router.patch("/:id", updateAnalysis);

export default router;
