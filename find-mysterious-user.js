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

        const u1 = await usersCol.findOne({ _id: "69b2ce9c1fc06d01b45cfbb6" });
        const u2 = await usersCol.findOne({ _id: new ObjectId("69b2ce9c1fc06d01b45cfbb6") });
        
        console.log(`User1 (string): ${u1 ? u1.name : 'NOT FOUND'}`);
        console.log(`User2 (ObjectId): ${u2 ? u2.name : 'NOT FOUND'}`);

        const all = await usersCol.find({}).toArray();
        for (const u of all) {
            if (String(u._id).includes('69b2ce9c')) {
                console.log(`Found similar user: ${u.name} with ID ${u._id}`);
            }
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
