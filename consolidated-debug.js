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

        const aggregates = await mealsCol.aggregate([
            { $group: { _id: "$studentId", total: { $sum: "$total" } } }
        ]).toArray();

        console.log('--- RESULTS ---');
        for (const agg of aggregates) {
            const user = await usersCol.findOne({ $or: [{ _id: agg._id }, { _id: new ObjectId(agg._id) }] });
            console.log(`StudentIdInMeals: ${agg._id}`);
            console.log(`  Total: ${agg.total}`);
            console.log(`  UserFound: ${user ? user.name : 'NO'}`);
            if (user) console.log(`  UserActualID: ${user._id}`);
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
        process.exit(0);
    }
}

debug();
