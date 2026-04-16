const { MongoClient } = require('mongodb');
const uri = 'mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0';

async function investigate() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        
        console.log('--- Students ---');
        const students = await db.collection('users').find({ name: { $regex: /hasan|sowrob/i } }).toArray();
        console.log(JSON.stringify(students, null, 2));

        console.log('\n--- Hostel Closures ---');
        const closures = await db.collection('hostel_closures').find({}).toArray();
        console.log(JSON.stringify(closures, null, 2));

        if (students.length > 0) {
            const studentIds = students.map(s => s._id.toString());
            console.log('\n--- Meal Records for these students ---');
            const meals = await db.collection('meals').find({ studentId: { $in: studentIds } }).toArray();
            console.log(JSON.stringify(meals, null, 2));
        }

    } finally {
        await client.close();
    }
}

investigate();
