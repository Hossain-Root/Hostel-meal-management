const { MongoClient } = require('mongodb');

async function checkMeals() {
    const uri = "mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0";
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const meal = await db.collection('meals').find({}).limit(1).toArray();
        if (meal.length > 0) {
            console.log('Sample meal details:');
            console.log('ID type:', typeof meal[0]._id);
            console.log('studentId type:', typeof meal[0].studentId);
            console.log('Keys:', Object.keys(meal[0]));
            console.log('Full record:', JSON.stringify(meal[0], null, 2));
        } else {
            console.log('No meals found.');
        }
    } finally {
        await client.close();
    }
}

checkMeals();
