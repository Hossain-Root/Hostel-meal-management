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
        
        const noDate = await mealsCol.find({ $or: [{ month: { $exists: false } }, { year: { $exists: false } }] }).toArray();
        console.log('Meals without month/year:', noDate.length);
        if (noDate.length > 0) {
            console.log('Sample:', JSON.stringify(noDate[0], null, 2));
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
