
const { MongoClient } = require('mongodb');
const fs = require('fs');
const path = require('path');

// Manually read .env.local
const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const mongoUriMatch = envContent.match(/MONGODB_URI=(.*)/);
const MONGODB_URI = mongoUriMatch ? mongoUriMatch[1].trim() : null;

if (!MONGODB_URI) {
    console.error('MONGODB_URI not found in .env.local');
    process.exit(1);
}


async function testConnection() {
    const uri = MONGODB_URI;
    console.log('Testing connection to:', uri.replace(/:([^@]+)@/, ':****@'));
    
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('✅ Connected successfully to MongoDB');
        const db = client.db();
        const collections = await db.listCollections().toArray();
        console.log('Collections:', collections.map(c => c.name));
    } catch (err) {
        console.error('❌ Connection failed:');
        console.dir(err, { depth: null });
        if (err.stack) console.error(err.stack);
    } finally {

        await client.close();
    }
}

testConnection();
