import { asyncHandler } from '../utils/asyncHandler.js';
import { answerAssistant } from '../services/assistantService.js';

export const sendMessage = asyncHandler(async (req, res) => {
  const answer = await answerAssistant(req.user._id, req.body.message);
  res.json({ success: true, ...answer });
});
