import { Router } from 'express';
import {
  generateSpeech,
  getSpeechHistory,
  getVoices,
} from '../controllers/ttsController.js';
import { validateTtsRequest } from '../middleware/validateTtsRequest.js';

const router = Router();

router.get('/voices', getVoices);
router.post('/tts', validateTtsRequest, generateSpeech);
router.get('/tts/history', getSpeechHistory);

export default router;
