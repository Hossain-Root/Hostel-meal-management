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
        const mealsCol = db.collection('meals');

        const students = await usersCol.find({ role: 'student' }).toArray();
        console.log('--- STUDENTS ---');
        for (const s of students) {
            const count = await mealsCol.countDocuments({ studentId: String(s._id) });
            const countObj = await mealsCol.countDocuments({ studentId: s._id });
            const sum = await mealsCol.aggregate([
                { $match: { $or: [{ studentId: String(s._id) }, { studentId: s._id }] } },
                { $group: { _id: null, total: { $sum: '$total' } } }
            ]).toArray();
            
            console.log(`Name: ${s.name}, ID: ${s._id}, Records: ${count + countObj}, Lifetime Total: ${sum[0]?.total || 0}`);
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

debug();
