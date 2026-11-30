import { Router } from 'express';
import { addMoney, overview, recipientLookup, receipt, statement, summary, transactions, transfer } from '../controllers/walletController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validators.js';
import { recipientLookupRules, topUpRules, transferRules } from '../validators/walletValidators.js';

const router = Router();
router.use(requireAuth);
router.get('/me', overview);
router.get('/summary', summary);
router.post('/recipients/lookup', recipientLookupRules, validateRequest, recipientLookup);
router.post('/top-up', topUpRules, validateRequest, addMoney);
router.post('/transfer', transferRules, validateRequest, transfer);
router.get('/transactions', transactions);
router.get('/statement', statement);
router.get('/transactions/:reference', receipt);
export default router;
