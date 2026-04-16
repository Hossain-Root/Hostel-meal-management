const { MongoClient } = require('mongodb');

async function checkNasir() {
    const uri = "mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0";
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const user = await db.collection('users').findOne({ $or: [{ name: /nasir/i }, { roll: /nasir/i }, { email: /nasir/i }] });
        console.log('User nasir:', JSON.stringify(user, null, 2));
    } finally {
        await client.close();
    }
}

checkNasir();
