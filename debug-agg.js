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
        
        const now = new Date();
        const month = now.getUTCMonth() + 1;
        const year = now.getUTCFullYear();
        
        console.log(`Aggregating for ${month}/${year}`);
        const result = await mealsCol.aggregate([
            { $match: { month, year } },
            {
                $group: {
                    _id: '$studentId',
                    totalMeal: { $sum: '$total' }
                }
            }
        ]).toArray();
        
        console.log('Aggregation result:', JSON.stringify(result, null, 2));

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
