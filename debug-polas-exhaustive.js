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

        console.log(`Polas _id: ${polas._id}`);

        // Find all meals where studentId matches Polas in any way
        const meals = await mealsCol.find({
            $or: [
                { studentId: polas._id },
                { studentId: String(polas._id) },
                { studentId: polas.roll }
            ]
        }).toArray();

        console.log(`Total records for Polas: ${meals.length}`);
        
        const summary = {};
        meals.forEach(m => {
            const key = `${m.month}/${m.year}`;
            if (!summary[key]) summary[key] = 0;
            summary[key] += (m.total || 0);
            console.log(`Date: ${m.date}, Month: ${m.month}, Year: ${m.year}, Total: ${m.total}`);
        });

        console.log('Summary per month:', summary);

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
        process.exit(0);
    }
}

debug();
