const { MongoClient } = require('mongodb');
const uri = 'mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0';

async function listUsers() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const users = await db.collection('users').find({}).toArray();
        users.forEach(u => {
            if (u.name.toLowerCase().includes('hasan') || u.name.toLowerCase().includes('sowrob')) {
                console.log(`FOUND: ${u._id} | ${u.name} | ${u.roll}`);
            }
        });
    } finally {
        await client.close();
    }
}
listUsers();
