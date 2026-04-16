const { MongoClient, ObjectId } = require('mongodb');
const uri = 'mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0';

async function calculateHasan() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const usersCol = db.collection('users');
        const mealsCol = db.collection('meals');

        const hasan = await usersCol.findOne({ name: 'hasan' });
        if (!hasan) return console.log('Hasan not found');

        const month = 3;
        const year = 2026;
        const lastDay = new Date(year, month, 0).getDate();
        const baseline = lastDay * 2.5;

        console.log(`Hasan: ${hasan.name} | Roll: ${hasan.roll} | ID: ${hasan._id}`);
        console.log(`Month: ${month} | Last Day: ${lastDay} | Baseline: ${baseline}`);

        const records = await mealsCol.find({
            month, year,
            $or: [
                { studentId: hasan._id.toString() },
                { studentId: hasan._id },
                { studentRoll: hasan.roll }
            ]
        }).toArray();

        console.log(`Found ${records.length} records for Hasan in March.`);
        let adjustment = 0;
        records.forEach(r => {
            const diff = parseFloat(r.total) - 2.5;
            adjustment += diff;
            console.log(`- Date: ${r.date} | Total: ${r.total} | Diff: ${diff} | Source: ${r.isBulkClosure ? 'Bulk' : 'Other'}`);
        });

        console.log(`Total Meal = ${baseline} + (${adjustment}) = ${baseline + adjustment}`);

    } finally {
        await client.close();
    }
}
calculateHasan();
