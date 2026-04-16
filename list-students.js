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
        const usersCol = db.collection('users');

        const students = await usersCol.find({ role: 'student' }).toArray();
        for (const s of students) {
            console.log(`[${s.name}] _id: ${s._id}`);
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
