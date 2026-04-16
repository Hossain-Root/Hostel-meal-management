const { MongoClient } = require('mongodb');
const uri = 'mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0';

async function finalFix() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const mealsCol = db.collection('meals');

        // Find and delete actual physical duplicates (same studentId and date)
        const allRecords = await mealsCol.find({}).sort({ updatedAt: -1 }).toArray();
        const seen = new Set();
        const toDelete = [];

        for (const rec of allRecords) {
            // Priority for unique key: studentId + date
            const key = `${rec.studentId}_${rec.date}`;
            if (seen.has(key)) {
                toDelete.push(rec._id);
            } else {
                seen.add(key);
            }
        }

        if (toDelete.length > 0) {
            console.log(`Deleting ${toDelete.length} physical duplicates...`);
            await mealsCol.deleteMany({ _id: { $in: toDelete } });
        }

        // Also clean up any old records that don't have a studentId (only name)
        // because they cause collisions if names are same
        const orphans = await mealsCol.find({ studentId: { $exists: false } }).toArray();
        if (orphans.length > 0) {
            console.log(`Deleting ${orphans.length} orphan records without studentId...`);
            await mealsCol.deleteMany({ studentId: { $exists: false } });
        }

        console.log('Database cleanup complete.');

    } finally {
        await client.close();
    }
}

finalFix();
