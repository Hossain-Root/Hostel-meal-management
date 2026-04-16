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
        
        const polas = await usersCol.findOne({ name: /Polas/i });
        if (!polas) {
            console.log('Polas not found');
            return;
        }
        
        console.log(`Polas ID: ${polas._id}`);
        
        const allMeals = await mealsCol.find({ studentId: String(polas._id) }).toArray();
        console.log(`Found ${allMeals.length} total meal records for Polas (as string)`);
        let total = 0;
        allMeals.forEach(m => {
            console.log(`Date: ${m.date}, Total: ${m.total}`);
            total += (m.total || 0);
        });
        console.log(`Calculated Total (string match): ${total}`);

        const allMealsObj = await mealsCol.find({ studentId: polas._id }).toArray();
        console.log(`Found ${allMealsObj.length} total meal records for Polas (as ObjectId)`);
        let totalObj = 0;
        allMealsObj.forEach(m => {
            totalObj += (m.total || 0);
        });
        console.log(`Calculated Total (ObjectId match): ${totalObj}`);

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
