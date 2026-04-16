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

        const all = await mealsCol.find({}).toArray();
        for (const m of all) {
            console.log(`MealID: "${m._id}", studentId: "${m.studentId}", Type: ${typeof m.studentId}, IsObjectId: ${m.studentId instanceof ObjectId}, Total: ${m.total}`);
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
