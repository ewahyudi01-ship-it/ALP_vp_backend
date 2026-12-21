import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";

import {
  getPagesByTopic,
  getPageById,
  createPage,
  updatePage,
  deletePage
} from "../controllers/pageController";

const router = Router();

router.get("/topik/:topikId", authMiddleware, getPagesByTopic);
router.get("/:id", getPageById);

router.post("/", authMiddleware, createPage);
router.put("/:id", authMiddleware, updatePage);
router.delete("/:id", authMiddleware, deletePage);

export default router;
