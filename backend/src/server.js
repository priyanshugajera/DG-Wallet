import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';

const port = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error('JWT_SECRET must contain at least 32 characters. Configure backend/.env first.');
    }
    await connectDatabase();
    app.listen(port, '0.0.0.0', () => console.log(`DG Wallet API listening on port ${port}`));
  } catch (error) {
    console.error('Could not start DG Wallet API:', error.message);
    process.exit(1);
  }
}

startServer();
