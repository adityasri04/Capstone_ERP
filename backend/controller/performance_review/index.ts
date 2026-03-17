import { Router } from "express";
import asyncHandler from "express-async-handler";
import {
  get_performance_reviews_handler,
  get_performance_review_by_id_handler,
  create_performance_review_handler,
  update_performance_review_handler,
  delete_performance_review_handler,
} from "./handler";
import preAuthorize from "../../common/preAuthorize";
import { entities } from "../../constants/entities";
import { rights } from "../../constants/rights";

let router = Router();

router.get(
  "/",
  preAuthorize(entities.PERFORMANCE_REVIEWS.code, rights.VIEW.code),
  asyncHandler(get_performance_reviews_handler)
);

router.get(
  "/:id",
  preAuthorize(entities.PERFORMANCE_REVIEWS.code, rights.VIEW.code),
  asyncHandler(get_performance_review_by_id_handler)
);

router.post(
  "/",
  preAuthorize(entities.PERFORMANCE_REVIEWS.code, rights.CREATE.code),
  asyncHandler(create_performance_review_handler)
);

router.put(
  "/:id",
  preAuthorize(entities.PERFORMANCE_REVIEWS.code, rights.UPDATE.code),
  asyncHandler(update_performance_review_handler)
);

router.delete(
  "/:id",
  preAuthorize(entities.PERFORMANCE_REVIEWS.code, rights.DELETE.code),
  asyncHandler(delete_performance_review_handler)
);

export default router;

