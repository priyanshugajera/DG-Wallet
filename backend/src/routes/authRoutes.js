import { Router } from 'express';
import { changePassword, login, logout, me, register } from '../controllers/authController.js';
import { issueCsrfToken } from '../middleware/csrf.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validators.js';
import { changePasswordRules, loginRules, registerRules } from '../validators/authValidators.js';

const router = Router();
router.get('/csrf', issueCsrfToken);
router.post('/register', registerRules, validateRequest, register);
router.post('/login', loginRules, validateRequest, login);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, me);
router.patch('/change-password', requireAuth, changePasswordRules, validateRequest, changePassword);
export default router;
