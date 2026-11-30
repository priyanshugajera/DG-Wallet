# Database Design

DG Wallet uses four main collections.

## 1. users

| Field | Purpose |
|---|---|
| `fullName` | Name displayed in DG Wallet |
| `username` | Unique lowercase username |
| `email` | Unique lowercase email |
| `passwordHash` | bcrypt hash only; never plain password |
| `walletAccountNumber` | Unique public DG account identifier |
| `accountStatus` | `ACTIVE` or `INACTIVE` |
| timestamps | Creation and last update |

## 2. wallets

| Field | Purpose |
|---|---|
| `user` | Reference to the owning user |
| `balancePaise` | Virtual balance stored as integer paise |
| `currency` | `INR` for display/formatting |
| `status` | `ACTIVE` or `INACTIVE` |

For example, ₹125.50 is stored as `12550` paise. Integer arithmetic prevents floating-point rounding errors.

## 3. transfers

One document represents the complete transfer operation. It stores the sender wallet, receiver wallet, amount in paise, unique human-readable reference, description, status, and idempotency key. A unique compound index on sender wallet + idempotency key makes retrying the same request safe.

## 4. ledgerentries

Each successful peer transfer creates two entries in the same MongoDB transaction:

- `DEBIT` for the sender wallet.
- `CREDIT` for the receiver wallet.

Both entries point to the same transfer. Each entry also stores the other wallet as the counterparty. This makes each user's private history efficient to query.

A user-initiated demo top-up creates one `DEMO_CREDIT` entry with a unique per-wallet idempotency key and no counterparty. It is an educational virtual credit, not a real payment deposit.

## Relationship overview

```mermaid
erDiagram
  USER ||--|| WALLET : owns
  WALLET ||--o{ TRANSFER : sends
  WALLET ||--o{ TRANSFER : receives
  TRANSFER ||--|{ LEDGER_ENTRY : creates
  WALLET ||--o{ LEDGER_ENTRY : owns
```

## Consistency rule

The sender's wallet decrement, receiver's wallet increment, transfer record, debit entry, and credit entry are committed in one MongoDB transaction. If any operation fails, the MongoDB transaction is aborted and none of its writes are committed.
