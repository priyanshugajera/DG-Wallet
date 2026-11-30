# Project Structure

```text
dg-wallet/
├── backend/
│   ├── scripts/seed.js             # Development demo data only
│   ├── src/
│   │   ├── config/db.js            # Mongoose connection
│   │   ├── controllers/            # HTTP request handlers
│   │   ├── middleware/             # Auth, CSRF, validation, errors
│   │   ├── models/                 # MongoDB/Mongoose collections
│   │   ├── routes/                 # Express URL definitions
│   │   ├── services/               # Business rules and transfer logic
│   │   ├── utils/                  # Shared helpers
│   │   ├── validators/             # Request validation rules
│   │   ├── app.js                  # Express app configuration
│   │   └── server.js               # Starts server and database
│   └── tests/                      # Backend automated tests
├── frontend/
│   ├── src/
│   │   ├── api/                    # Axios configuration
│   │   ├── components/             # Shared UI components
│   │   ├── context/                # Auth state
│   │   ├── layouts/                # Authenticated app layout
│   │   ├── pages/                  # Page-level React components
│   │   ├── styles/                 # Global styles
│   │   ├── utils/                  # Format helpers
│   │   ├── App.jsx                 # Route definitions
│   │   └── main.jsx                # React entry point
│   └── index.html
├── docs/                           # Beginner and technical guides
├── package.json                    # Root helper scripts
└── README.md
```

## Request flow

React page → Axios client → Express route → controller → service → Mongoose model → MongoDB. The API response returns to React, which updates the visible page.

## Transfer service

`walletService.js` owns the transfer rules. Controllers should not directly change wallet balances. This keeps money logic in one place and makes it easier to test.
