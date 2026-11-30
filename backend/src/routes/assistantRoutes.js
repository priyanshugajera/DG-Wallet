import { Router } from 'express';
import { sendMessage } from '../controllers/assistantController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validators.js';
import { assistantRules } from '../validators/walletValidators.js';

const router = Router();
router.use(requireAuth);
router.post('/message', assistantRules, validateRequest, sendMessage);
export default router;
