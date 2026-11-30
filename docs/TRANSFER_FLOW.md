# Internal Transfer Flow

Example: Priya sends ₹100.00 to Aarav.

Before transfer:

- Priya wallet: `₹25,000.00` (`2500000` paise)
- Aarav wallet: `₹12,500.00` (`1250000` paise)
- Requested amount: `₹100.00` (`10000` paise)

## Steps

1. React asks the backend to look up Aarav using a wallet number or username.
2. User reviews the recipient name and enters ₹100.00.
3. React sends the transfer request with an idempotency key. It does not send a trusted sender ID; the backend gets the sender from the authenticated HttpOnly session cookie.
4. Backend validates amount and recipient again.
5. Backend starts a MongoDB session and transaction.
6. It conditionally decrements Priya's wallet only if the balance is at least `10000` paise.
7. It increments Aarav's wallet by `10000` paise.
8. It inserts one `Transfer` record.
9. It inserts Priya's `DEBIT` ledger entry and Aarav's `CREDIT` ledger entry, linked to that transfer.
10. MongoDB commits all operations together.
11. The backend returns the receipt reference and updated balances.

After transfer:

- Priya wallet: `₹24,900.00`
- Aarav wallet: `₹12,600.00`
- Priya history: `DEBIT ₹100.00`
- Aarav history: `CREDIT ₹100.00`

## Failure behavior

- Insufficient balance: reject before credit; no ledger entries are committed.
- Unknown/inactive recipient: reject; no balances change.
- Self-transfer: reject.
- Duplicate request with the same sender + idempotency key: return the original transfer result instead of processing a second transfer.
- MongoDB transaction support unavailable: return a clear server error; do not use a non-atomic fallback.

The demo balance is virtual and exists only inside the DG Wallet database.


## Password confirmation and demo top-ups

Before a peer transfer changes balances, the backend loads the authenticated user's password hash and verifies the password submitted at the final confirmation step. An incorrect password prevents any wallet or ledger update.

The authenticated `POST /wallet/top-up` endpoint provides demo-only virtual credits. It also verifies the account password, updates the wallet and creates a `DEMO_CREDIT` ledger row in one MongoDB transaction. Top-ups are idempotent. No real payment, bank, card, UPI, or payment gateway is involved.
