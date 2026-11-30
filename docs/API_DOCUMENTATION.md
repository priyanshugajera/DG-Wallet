# API Documentation

Base URL: `http://localhost:5000/api`

All private routes require the DG Wallet login cookie. Mutating requests also require the CSRF cookie/header created by `GET /auth/csrf`. Axios handles this automatically in the frontend.

## Health

- `GET /health` — API and database status.

## Authentication

- `GET /auth/csrf` — create/read CSRF token cookie.
- `POST /auth/register` — `{ fullName, username, email, password }`.
- `POST /auth/login` — `{ identifier, password }`.
- `POST /auth/logout` — clears the login cookie.
- `GET /auth/me` — current signed-in profile.
- `PATCH /auth/change-password` — `{ currentPassword, newPassword }`.

## User

- `GET /users/me` — current profile and public account number.
- `PATCH /users/me` — `{ fullName }`.

## Wallet

- `GET /wallet/me` — account number and current virtual balance.
- `GET /wallet/summary?period=month` — credits, debits, transaction count.
- `POST /wallet/recipients/lookup` — `{ identifier }`; returns safe recipient display data.
- `POST /wallet/top-up` — `{ amount, password }`; adds demo-only virtual funds after password verification. Send an `Idempotency-Key` header.
- `POST /wallet/transfer` — `{ recipientIdentifier, amount, description, password }`; password is required and verified on the server. Send an `Idempotency-Key` header.
- `GET /wallet/transactions?page=1&limit=10&direction=ALL&search=&from=&to=` — paginated private ledger history with date filters.
- `GET /wallet/statement?limit=10&from=&to=` — statement rows.
- `GET /wallet/transactions/:reference` — receipt details for a transaction owned by the signed-in user.

## Assistant

- `POST /assistant/message` — `{ message }`; requires authentication. The assistant can look up only the signed-in user's own wallet and ledger.

## Transfer example

```json
{
  "recipientIdentifier": "aarav",
  "amount": "100.00",
  "description": "Lunch",
  "password": "YourAccountPassword123"
}
```

Success response includes `reference`, `amount`, `direction`, `status`, and updated sender balance. A transfer is successful only after the MongoDB transaction commits. Demo top-ups are recorded with direction `DEMO_CREDIT`; they are virtual balances, not payment deposits.

## Error format

```json
{
  "success": false,
  "message": "Insufficient virtual balance."
}
```

HTTP status codes are used for validation (`400`), authentication (`401`), authorization (`403`), missing resources (`404`), conflicts (`409`), rate limiting (`429`), and server/transaction errors (`500`/`503`).
