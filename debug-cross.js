const { MongoClient, ObjectId } = require('mongodb');
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const mongoUriMatch = envContent.match(/MONGODB_URI=(.*)/);
const MONGODB_URI = mongoUriMatch ? mongoUriMatch[1].trim() : null;

async function debug() {
    const client = new MongoClient(MONGODB_URI);
    try {
        await client.connect();
        const db = client.db();
        const mealsCol = db.collection('meals');
        const usersCol = db.collection('users');
        
        const allUsers = await usersCol.find({}).toArray();
        const userIds = allUsers.map(u => String(u._id));
        console.log(`Total Users: ${userIds.length}`);
        console.log('User IDs:', JSON.stringify(userIds, null, 2));

        const mealStudentIds = await mealsCol.distinct('studentId');
        console.log(`Unique Student IDs in Meals: ${mealStudentIds.length}`);
        console.log('Meal Student IDs:', JSON.stringify(mealStudentIds, null, 2));

        const missing = mealStudentIds.filter(id => !userIds.includes(String(id)));
        console.log(`Missing Users for Meal IDs: ${missing.length}`);
        console.log('Missing IDs:', JSON.stringify(missing, null, 2));

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
