const { MongoClient, ObjectId } = require('mongodb');
const uri = 'mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0';

async function calculateHasanDetails() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const mealsCol = db.collection('meals');

        // Search for Hasan by name
        const records = await mealsCol.find({
            month: 3, year: 2026,
            $or: [
                { studentName: 'hasan' },
                { studentRoll: '782233' }
            ]
        }).toArray();

        console.log(`Found ${records.length} records for Hasan.`);
        records.forEach(r => {
            console.log(`- ${r.date} | Bulk: ${r.isBulkClosure || false} | ID: ${r.studentId} | Roll: ${r.studentRoll} | Name: ${r.studentName}`);
        });

    } finally {
        await client.close();
    }
}
calculateHasanDetails();
