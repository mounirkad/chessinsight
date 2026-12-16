import { Router } from 'express';
import { startAnalysisController, getAnalysisController } from '../controllers/analysis.controller.js';

export const analysisRouter = Router();

analysisRouter.post('/games/:id/analyze', startAnalysisController);
analysisRouter.get('/games/:id/analysis', getAnalysisController);
