const { MongoClient } = require('mongodb');

async function checkMeals() {
    const uri = "mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0";
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const meal = await db.collection('meals').findOne({});
        console.log('Sample meal structure:');
        console.log(JSON.stringify(meal, null, 2));
    } finally {
        await client.close();
    }
}

checkMeals();
