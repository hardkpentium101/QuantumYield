import mongoose from 'mongoose';

const MONGO_URI = 'mongodb://mongodb:27017/investment_platform';

async function checkDb() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');
  const collections = await mongoose.connection.db.listCollections().toArray();
  const usersCollection = collections.find(c => c.name === 'users');
  if (usersCollection) {
    const users = await mongoose.connection.db.collection('users').find().toArray();
    console.log('--- REGISTERED USERS ---');
    users.forEach(u => {
      console.log(`Name: ${u.fullName} | Email: ${u.email} | RefCode: ${u.referralCode} | ReferredBy: ${u.referredBy}`);
    });
    console.log('------------------------');
  } else {
    console.log('No users collection found');
  }
  await mongoose.disconnect();
}

checkDb().catch(console.error);
