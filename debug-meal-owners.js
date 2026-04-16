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

        const allMeals = await mealsCol.find({}).toArray();
        console.log(`Total Meals in DB: ${allMeals.length}`);
        
        const studentIdsInMeals = [...new Set(allMeals.map(m => String(m.studentId)))];
        console.log('Unique Student IDs in meals:', studentIdsInMeals);

        for (const sid of studentIdsInMeals) {
            const userById = await usersCol.findOne({ _id: sid });
            const userByObj = await usersCol.findOne({ _id: new ObjectId(sid) });
            const userByRoll = await usersCol.findOne({ roll: sid });
            
            console.log(`ID in meals: "${sid}"`);
            console.log(`  - Match by _id (string): ${userById ? userById.name : 'NO'}`);
            console.log(`  - Match by _id (ObjId): ${userByObj ? userByObj.name : 'NO'}`);
            console.log(`  - Match by roll: ${userByRoll ? userByRoll.name : 'NO'}`);
            
            const total = allMeals.filter(m => String(m.studentId) === sid).reduce((acc, m) => acc + (m.total || 0), 0);
            console.log(`  - Total Meals for this ID: ${total}`);
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
