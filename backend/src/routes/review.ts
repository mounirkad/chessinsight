import { Router } from 'express';
import { getReviewController } from '../controllers/review.controller.js';

export const reviewRouter = Router();

reviewRouter.get('/games/:id/review', getReviewController);
