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

        const highest = await mealsCol.find({}).sort({ total: -1 }).limit(5).toArray();
        console.log('Highest meals:', JSON.stringify(highest, null, 2));

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
