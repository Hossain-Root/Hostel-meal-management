const { MongoClient, ObjectId } = require('mongodb');
const uri = 'mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0';

async function normalizeRecords() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const mealsCol = db.collection('meals');
        const usersCol = db.collection('users');

        const students = await usersCol.find({ role: 'student' }).toArray();
        const allMeals = await mealsCol.find({ studentId: { $exists: false } }).toArray();

        console.log(`Analyzing ${allMeals.length} meal records missing studentId...`);

        const bulkOps = [];
        for (const m of allMeals) {
            // Find student by (Roll + Name) if possible
            const student = students.find(s => 
                s.roll === m.studentRoll && 
                s.name.toLowerCase() === (m.studentName || "").toLowerCase()
            ) || students.find(s => s.roll === m.studentRoll);

            if (student) {
                bulkOps.push({
                    updateOne: {
                        filter: { _id: m._id },
                        update: { $set: { studentId: student._id.toString() } }
                    }
                });
            }
        }

        if (bulkOps.length > 0) {
            console.log(`Fixing ${bulkOps.length} records...`);
            await mealsCol.bulkWrite(bulkOps);
        }

        console.log('ID Normalization complete.');

    } finally {
        await client.close();
    }
}
normalizeRecords();
