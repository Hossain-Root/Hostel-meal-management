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
        
        console.log(`User for "69b2ce9c1fc06d01b45cfbb6": ${u1 ? u1.name : (u2 ? u2.name + ' (as ObjId)' : 'NOT FOUND')}`);

        const u3 = await usersCol.findOne({ _id: "69b2cfa91fc06d01b45cfbb4" });
        const u4 = await usersCol.findOne({ _id: new ObjectId("69b2cfa91fc06d01b45cfbb4") });
        
        console.log(`User for "69b2cfa91fc06d01b45cfbb4": ${u3 ? u3.name : (u4 ? u4.name + ' (as ObjId)' : 'NOT FOUND')}`);

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
