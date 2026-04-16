const { MongoClient } = require('mongodb');

async function checkStudents() {
    const uri = "mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0";
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const students = await db.collection('users').find({ role: 'student' }).toArray();
        console.log('Students and statuses:');
        students.forEach(s => console.log(`${s.name} (${s.roll}): ${s.status}`));
    } finally {
        await client.close();
    }
}

checkStudents();
