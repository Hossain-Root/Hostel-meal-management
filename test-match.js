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
        
        const now = new Date();
        const month = now.getUTCMonth() + 1;
        const year = now.getUTCFullYear();
        
        const meals = await mealsCol.find({ month, year }).toArray();
        console.log(`Found ${meals.length} meals for ${month}/${year}`);
        
        for (const meal of meals) {
            console.log(`Meal studentId: "${meal.studentId}"`);
            const user = await usersCol.findOne({ _id: meal.studentId });
            console.log(`Match by string: ${user ? 'FOUND (' + user.name + ')' : 'NOT FOUND'}`);
            
            if (String(meal.studentId).length === 24) {
               const userByObj = await usersCol.findOne({ _id: new ObjectId(meal.studentId) });
               console.log(`Match by ObjectId: ${userByObj ? 'FOUND (' + userByObj.name + ')' : 'NOT FOUND'}`);
            }
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
