
const { MongoClient } = require('mongodb');

async function checkAdmin() {
    const uri = "mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0";
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db('hosteldata');
        const users = db.collection('users');
        const admin = await users.findOne({ identifier: 'SUPER_ADMIN' });

        if (admin) {
            console.log('✅ SUPER_ADMIN exists in the database.');
            console.log('Role:', admin.role);
            console.log('Status:', admin.status);
        } else {
            console.log('❌ SUPER_ADMIN does not exist in the database.');
        }
    } catch (e) {
        console.error('Error connecting to MongoDB:', e);
    } finally {
        await client.close();
    }
}

checkAdmin();
