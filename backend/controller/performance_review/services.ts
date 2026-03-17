import db from "../../utils/db";
import { v4 as uuidv4 } from "uuid";
import {
  CREATE_PERFORMANCE_REVIEW,
  DELETE_PERFORMANCE_REVIEW,
  GET_PERFORMANCE_REVIEW_BY_ID,
  GET_PERFORMANCE_REVIEWS,
  UPDATE_PERFORMANCE_REVIEW,
  CREATE_PERFORMANCE_REVIEW_ITEM,
  DELETE_PERFORMANCE_REVIEW_ITEMS,
  GET_PERFORMANCE_REVIEW_ITEMS,
} from "./sql";

export async function fetch_performance_reviews() {
  const reviews = ((await db.query(GET_PERFORMANCE_REVIEWS)) as any)[0];
  
  // Fetch items for each review
  for (const review of reviews) {
    const items = ((await db.query(GET_PERFORMANCE_REVIEW_ITEMS, [review.id])) as any)[0];
    review.performance = items || [];
  }
  
  return reviews;
}

export async function fetch_performance_review(id: string) {
  const result = ((await db.query(GET_PERFORMANCE_REVIEW_BY_ID, [id])) as any)[0];
  if (result.length === 0) {
    return null;
  }
  
  const review = result[0];
  
  // Fetch performance items
  const items = ((await db.query(GET_PERFORMANCE_REVIEW_ITEMS, [id])) as any)[0];
  review.performance = items || [];
  
  return review;
}

export async function create_performance_review(reviewData: any) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const reviewId = uuidv4();
    
    // Insert review
    await conn.query(CREATE_PERFORMANCE_REVIEW, [
      reviewId,
      reviewData.employeeName,
      reviewData.startDate,
      reviewData.endDate,
    ]);

    // Insert performance items
    if (reviewData.performance && Array.isArray(reviewData.performance)) {
      for (const item of reviewData.performance) {
        if (item.parameter && item.idealValue) {
          const itemId = uuidv4();
          await conn.query(CREATE_PERFORMANCE_REVIEW_ITEM, [
            itemId,
            reviewId,
            item.parameter,
            item.idealValue,
            item.valueEarned || null,
            item.comments || null,
          ]);
        }
      }
    }

    await conn.commit();
    return { id: reviewId };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function update_performance_review(reviewId: string, reviewData: any) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Update review
    await conn.query(UPDATE_PERFORMANCE_REVIEW, [
      reviewData.employeeName,
      reviewData.startDate,
      reviewData.endDate,
      reviewId,
    ]);

    // Delete existing items and re-insert
    await conn.query(DELETE_PERFORMANCE_REVIEW_ITEMS, [reviewId]);
    
    if (reviewData.performance && Array.isArray(reviewData.performance)) {
      for (const item of reviewData.performance) {
        if (item.parameter && item.idealValue) {
          const itemId = uuidv4();
          await conn.query(CREATE_PERFORMANCE_REVIEW_ITEM, [
            itemId,
            reviewId,
            item.parameter,
            item.idealValue,
            item.valueEarned || null,
            item.comments || null,
          ]);
        }
      }
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function delete_performance_review(id: string) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    // Items will be deleted automatically due to CASCADE
    await conn.query(DELETE_PERFORMANCE_REVIEW, [id]);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

