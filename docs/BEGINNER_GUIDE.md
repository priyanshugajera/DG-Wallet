# DG Wallet — Beginner Guide (Windows)

This guide assumes this is your first MERN project. Follow the steps in order.

## 1. Install the tools

1. Install Node.js LTS (20 or newer) from the official Node.js website.
2. Open PowerShell and confirm:

   ```powershell
   node -v
   npm -v
   ```

3. Install MongoDB Community Server. During installation, choose the option to install MongoDB as a Windows Service.
4. Install MongoDB Compass. Compass is a graphical tool to view databases and collections; it does not replace the MongoDB server.
5. Install Visual Studio Code (recommended).

## 2. Open the project

Extract `DG-Wallet-MERN.zip`. In VS Code choose **File → Open Folder** and select `dg-wallet`.

## 3. Configure MongoDB

Follow `MONGODB_COMPASS_SETUP.md`. Transfers need MongoDB replica set support. For local development, configure a single-node replica set named `rs0`.

## 4. Configure backend environment

1. Open the `backend` folder.
2. Copy `.env.example` and rename the copy to `.env`.
3. Keep the local URI as:

   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/dg_wallet?replicaSet=rs0
   ```

4. Replace `JWT_SECRET` with a long random secret (at least 32 characters).
5. For the first local run, use `NODE_ENV=development` and `CLIENT_ORIGIN=http://localhost:5173`.

Do not add quote marks around values unless the value itself needs them. Never share your `.env` file.

## 5. Install packages

Open PowerShell in the root `dg-wallet` directory:

```powershell
npm install
npm run install:all
```

This downloads packages listed in the three `package.json` files. `node_modules` is intentionally not included in the ZIP because packages are platform-specific and can be recreated with these commands.

## 6. Create demo accounts

In the project root:

```powershell
npm run seed
```

The seed script creates two users only in development mode. Running it again updates the demo profile/wallet balance to the documented starting state and clears that demo wallet's previous sample ledger records. Do not run it against production data.

## 7. Run the application

In the root folder:

```powershell
npm run dev
```

Open `http://localhost:5173`. The API is available at `http://localhost:5000/api`.

If you prefer separate terminals:

```powershell
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

## 8. Try a transfer

1. Log in as Priya using the demo credentials in the README.
2. Open **Transfer**.
3. Enter Aarav's account number or username `aarav`.
4. Select the confirmed recipient.
5. Enter an amount such as `250.00` and review it.
6. Confirm the transfer.
7. Open **Transactions**. Priya should see a debit entry; Aarav should see a credit entry.
8. Log out and sign in as Aarav to verify the incoming credit.

## 9. Use MongoDB Compass

Connect using `mongodb://127.0.0.1:27017`. Open the `dg_wallet` database and inspect `users`, `wallets`, `transfers`, and `ledgerentries`. Password hashes are stored, never plain passwords. Wallet balance is stored as integer paise; ₹250.00 is `25000` paise.

## 10. Tests and build

```powershell
npm test
npm run build
```

The included tests validate money parsing and core input rules. The frontend production build is a separate check. Run the full transfer flow locally with a replica-set MongoDB instance and two demo accounts.

## Troubleshooting

- **`ECONNREFUSED 127.0.0.1:27017`**: MongoDB service is not running. Start the MongoDB Server service in Windows Services.
- **`Transaction numbers are only allowed on a replica set member`**: the local server is not configured as a replica set. Follow the replica-set steps in the Compass setup guide and restart MongoDB.
- **`MONGODB_URI is missing`**: make sure `backend/.env` exists and was copied from `.env.example`.
- **`JWT_SECRET must be set`**: add a long random `JWT_SECRET` to `backend/.env`.
- **Port 5000 already in use**: stop the other server or set another `PORT` in `backend/.env`; update frontend `VITE_API_URL` if you change the API port.
- **Port 5173 already in use**: Vite will suggest another port. If the backend CORS rejects it, update `CLIENT_ORIGIN` in `backend/.env` to match.
- **Packages fail to install**: check internet access and try `npm cache verify`, then rerun `npm run install:all`.
- **Compass shows no database**: a database appears after the application or seed script first writes data.

## Learning order

1. Read `frontend/src/App.jsx` and `frontend/src/components/AppShell.jsx` to understand page navigation.
2. Read `frontend/src/api/client.js` to see how React calls Express.
3. Read `backend/src/app.js` and `backend/src/routes` to see API routing.
4. Read `backend/src/models` to understand MongoDB collections.
5. Read `backend/src/services/walletService.js` for the money-transfer logic.
6. Read `backend/src/services/assistantService.js` for chatbot logic.
