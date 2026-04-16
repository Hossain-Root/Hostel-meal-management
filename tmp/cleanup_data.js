const { MongoClient } = require('mongodb');
const uri = 'mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0';

async function cleanup() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const mealsCol = db.collection('meals');

        const allMeals = await mealsCol.find({}).toArray();
        console.log(`Analyzing ${allMeals.length} total meal records...`);

        const seen = new Set();
        const duplicates = [];

        for (const meal of allMeals) {
            const id = meal.studentId || meal.studentRoll || meal.studentName;
            const key = `${id}_${meal.date}`;

            if (seen.has(key)) {
                duplicates.push(meal._id);
            } else {
                seen.add(key);
            }
        }

        if (duplicates.length > 0) {
            console.log(`Found ${duplicates.length} duplicate records. Deleting...`);
            const result = await mealsCol.deleteMany({ _id: { $in: duplicates } });
            console.log(`Deleted ${result.deletedCount} duplicates.`);
        } else {
            console.log('No duplicates found.');
        }

        // Also, let's specifically look for any records that might match multiple students because they only have names
        // But with the aggregation fix, those records will just be ignored by the join now.
        // To be safe, let's ensure all records have studentId
        console.log('Checking for records without studentId...');
        const missing = await mealsCol.find({ studentId: { $exists: false } }).toArray();
        console.log(`Found ${missing.length} records missing studentId.`);

    } finally {
        await client.close();
    }
}

cleanup();
