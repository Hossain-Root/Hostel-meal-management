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
        
        console.log('--- USERS ---');
        const users = await usersCol.find({ role: 'student' }).limit(3).toArray();
        users.forEach(u => {
            console.log(`Name: ${u.name}, ID: "${u._id}", Length: ${String(u._id).length}, Type: ${typeof u._id}`);
        });

        console.log('\n--- MEALS ---');
        const meals = await mealsCol.find({}).limit(5).toArray();
        meals.forEach(m => {
            console.log(`MealID: "${m._id}", StudentID: "${m.studentId}", Type: ${typeof m.studentId}, Total: ${m.total}`);
        });

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
