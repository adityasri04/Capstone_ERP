import { getBadRequest, getNotFound } from "../../utils/httpErrors";
import { getSuccess } from "../../utils/httpResponses";
import {
  fetch_performance_review,
  fetch_performance_reviews,
  create_performance_review,
  update_performance_review,
  delete_performance_review,
} from "./services";

export async function get_performance_reviews_handler(_req: any, res: any, next: any) {
  try {
    const reviews = await fetch_performance_reviews();
    res.json(getSuccess(reviews));
  } catch (err) {
    next(err);
  }
}

export async function get_performance_review_by_id_handler(req: any, res: any, next: any) {
  try {
    const review = await fetch_performance_review(req.params.id);
    if (!review) {
      return next(getNotFound("Performance review not found"));
    }
    res.json(getSuccess(review));
  } catch (err) {
    next(err);
  }
}

export async function create_performance_review_handler(req: any, res: any, next: any) {
  try {
    const reviewData = req.body;
    const result = await create_performance_review(reviewData);
    res.json(getSuccess({ id: result.id }, "Performance review created successfully"));
  } catch (err) {
    next(err);
  }
}

export async function update_performance_review_handler(req: any, res: any, next: any) {
  try {
    const { id } = req.params;
    const reviewData = req.body;
    await update_performance_review(id, reviewData);
    res.json(getSuccess("Performance review updated successfully"));
  } catch (err) {
    next(err);
  }
}

export async function delete_performance_review_handler(req: any, res: any, next: any) {
  try {
    const { id } = req.params;
    await delete_performance_review(id);
    res.json(getSuccess("Performance review deleted successfully"));
  } catch (err) {
    next(err);
  }
}

