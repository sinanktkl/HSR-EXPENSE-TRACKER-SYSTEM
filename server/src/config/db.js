import mongoose from 'mongoose';

export async function connectDB(uri) {
  if (!uri || uri.includes('<username>')) {
    console.error(
      '\n[DB] MONGODB_URI is not configured.\n' +
        '     Open server/.env and paste your MongoDB Atlas connection string.\n' +
        '     See README.md -> "MongoDB Atlas setup".\n'
    );
    process.exit(1);
  }

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri);
    console.log('[DB] Connected to MongoDB');
  } catch (err) {
    console.error('[DB] Connection failed:', err.message);
    process.exit(1);
  }
}
