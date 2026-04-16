const { MongoClient } = require('mongodb');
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
        
        const now = new Date();
        const month = now.getUTCMonth() + 1;
        const year = now.getUTCFullYear();
        
        console.log(`Checking meals for ${month}/${year}`);
        const meals = await mealsCol.find({ month, year }).toArray();
        console.log('Meals found:', meals.length);
        if (meals.length > 0) {
            console.log('Sample meal:', JSON.stringify(meals[0], null, 2));
        }
        
        const allMeals = await mealsCol.find({}).limit(10).toArray();
        console.log('Sample of all meals:', JSON.stringify(allMeals, null, 2));

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
