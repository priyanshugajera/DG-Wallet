# MongoDB + MongoDB Compass Setup (Windows)

MongoDB Compass is the visual database client. MongoDB Community Server is the database service. Install both.

## A. Install MongoDB Community Server and Compass

1. Download MongoDB Community Server for Windows from the official MongoDB download page.
2. Run the MSI installer.
3. Select **Complete** installation.
4. Select **Install MongoD as a Service** so it starts with Windows.
5. Install MongoDB Compass when prompted (or install it separately).
6. Finish installation.

## B. Confirm MongoDB is running

1. Press `Win + R`, type `services.msc`, and press Enter.
2. Find the MongoDB Server service (usually named `MongoDB`).
3. Confirm its status is **Running**. If not, right-click and choose **Start**.
4. In Compass, use this connection string:

   ```text
   mongodb://127.0.0.1:27017
   ```

5. Click **Connect**. You should see the local deployment.

## C. Configure a local single-node replica set

DG Wallet uses a MongoDB transaction so debit, credit, and ledger records are all committed together. Transactions require a replica-set-capable MongoDB deployment. A single local MongoDB server can be configured as a one-member replica set for learning.

> The exact MongoDB configuration file path depends on the installation version. Common Windows location: `C:\Program Files\MongoDB\Server\<version>\bin\mongod.cfg`.

1. Open `services.msc` and stop the MongoDB service.
2. Open the `mongod.cfg` file as Administrator in Notepad.
3. Add or update these YAML sections. Keep existing `storage`, `systemLog`, and `processManagement` settings. YAML indentation matters:

   ```yaml
   replication:
     replSetName: rs0
   ```

4. Save the file.
5. Start the MongoDB service again from `services.msc`.
6. Open MongoDB Compass and connect to `mongodb://127.0.0.1:27017`.
7. Open the embedded **mongosh** (or use the MongoDB Shell application) and run:

   ```javascript
   rs.initiate()
   rs.status()
   ```

8. Wait until the node becomes `PRIMARY`. For a single-node development setup, it is normal for there to be no secondary.
9. If `rs.initiate()` says a configuration already exists, run `rs.status()` instead of initiating again.

If MongoDB Shell is not installed or cannot be found, install MongoDB Shell (`mongosh`) from the official MongoDB website. Compass may also provide an embedded shell depending on its version.

## D. DG Wallet connection string

Put this in `backend/.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/dg_wallet?replicaSet=rs0
```

The database name `dg_wallet` is created automatically when the first document is inserted.

## E. See DG Wallet data in Compass

1. Start the app and run `npm run seed` from the project root.
2. In Compass, refresh the connection.
3. Open database **dg_wallet**.
4. Collections should include:
   - `users` — user profile and password hash.
   - `wallets` — one wallet document per user; balance is integer paise.
   - `transfers` — transfer-level record and reference.
   - `ledgerentries` — a debit entry for the sender and a credit entry for the receiver.

## F. MongoDB Atlas alternative

1. Create a free learning cluster in MongoDB Atlas.
2. Create a database user and use a strong password.
3. Add your current IP address to the Atlas Network Access list.
4. Choose **Connect → Compass** and copy the connection string.
5. Replace `<password>` with your database user's password (URL-encode special characters).
6. Add `?retryWrites=true&w=majority` if it is not already present. Atlas clusters support replica-set transactions.
7. Put the full URI in `backend/.env` as `MONGODB_URI=...`.
8. Never commit or share this connection string.

## G. Verify the connection

Start the backend. Visit `http://localhost:5000/api/health`. The response should include `database: "connected"` after MongoDB connects. If it says `disconnected`, check the URI and MongoDB service.

## Safety note

Use only a local learning database or a private test cluster. Do not store real financial data. DG Wallet is a simulated wallet, not a bank or payment processor.
