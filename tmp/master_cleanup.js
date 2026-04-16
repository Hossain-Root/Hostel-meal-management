const { MongoClient, ObjectId } = require('mongodb');
const uri = 'mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0';

async function cleanupDuplicates() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const mealsCol = db.collection('meals');
        const usersCol = db.collection('users');

        const allMeals = await mealsCol.find({ month: 3, year: 2026 }).toArray();
        const students = await usersCol.find({ role: 'student' }).toArray();

        // Create a map of Roll to Student ID for normalization
        const rollToId = {};
        students.forEach(s => {
            if (s.roll) rollToId[s.roll] = s._id.toString();
        });

        console.log(`Analyzing ${allMeals.length} meal records for March...`);

        const studentDailyRecords = {}; // Key: studentId_date, Value: array of record IDs

        for (const m of allMeals) {
            let sId = m.studentId;
            if (!sId && m.studentRoll) {
                sId = rollToId[m.studentRoll];
            }
            if (!sId) continue; // Skip if we can't identify student

            const key = `${sId}_${m.date}`;
            if (!studentDailyRecords[key]) studentDailyRecords[key] = [];
            studentDailyRecords[key].push(m._id);
        }

        const toDeleteIDs = [];
        for (const key in studentDailyRecords) {
            const ids = studentDailyRecords[key];
            if (ids.length > 1) {
                console.log(`Duplicate found for student/date ${key}: ${ids.length} records.`);
                // Keep the first one, delete the rest
                toDeleteIDs.push(...ids.slice(1));
            }
        }

        if (toDeleteIDs.length > 0) {
            console.log(`Deleting ${toDeleteIDs.length} duplicate records...`);
            const res = await mealsCol.deleteMany({ _id: { $in: toDeleteIDs } });
            console.log(`Cleanup complete. Deleted ${res.deletedCount} items.`);
        } else {
            console.log('No physical duplicates found.');
        }

    } finally {
        await client.close();
    }
}

cleanupDuplicates();
