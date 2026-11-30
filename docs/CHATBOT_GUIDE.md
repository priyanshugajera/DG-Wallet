# DG Assistant — Chatbot Guide

DG Assistant is a rule-based wallet helper. It does not call an external AI API and does not invent wallet numbers. Express reads the authenticated user's wallet and ledger to answer supported intents.

## Supported prompts

- “What is my balance?” — returns the current wallet balance.
- “Show my last 5 transactions” — returns the signed-in user's latest ledger rows.
- “What is my account number?” — returns the signed-in user's public DG account number.
- “I want to transfer money” — provides a safe link to the transfer screen. It does not transfer money in chat.
- “Help” — shows example questions.

## Security rules

- The API requires login.
- The backend determines user identity from the signed auth cookie.
- The user ID supplied in a chat message is ignored.
- The assistant only queries the signed-in user's wallet and ledger entries.
- Transfers require the normal transfer page, recipient review, and explicit confirmation.
- Never ask a user for password, OTP, PIN, card details, or bank credentials.

## Extending it

Add a new intent in `backend/src/services/assistantService.js`, retrieve data with the authenticated user's wallet ID, and return a safe response. Do not let the assistant modify balances directly. If an AI provider is added in a later version, wallet actions must still use the same validated backend services and explicit user confirmation.
