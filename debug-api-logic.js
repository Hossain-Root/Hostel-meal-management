const { MongoClient, ObjectId } = require('mongodb');
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const mongoUriMatch = envContent.match(/MONGODB_URI=(.*)/);
const MONGODB_URI = mongoUriMatch ? mongoUriMatch[1].trim() : null;

async function debug() {
    const client = new MongoClient(MONGODB_URI);
    try {
        await client.connect();
        const db = client.db();
        const now = new Date();
        const m = now.getUTCMonth() + 1;
        const y = now.getUTCFullYear();
        
        console.log(`Checking for Month: ${m}, Year: ${y}`);

        const users = await db.collection('users').aggregate([
            {
                $lookup: {
                    from: 'meals',
                    let: { uid: '$_id' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $or: [
                                        { $eq: ['$studentId', { $toString: '$$uid' }] },
                                        { $eq: ['$studentId', '$$uid'] }
                                    ]
                                }
                            }
                        }
                    ],
                    as: 'meals'
                }
            },
            {
                $addFields: {
                    cm: {
                        $sum: {
                            $map: {
                                input: {
                                    $filter: {
                                        input: '$meals',
                                        as: 'm',
                                        cond: {
                                            $and: [
                                                { $eq: ['$$m.month', m] },
                                                { $eq: ['$$m.year', y] }
                                            ]
                                        }
                                    }
                                },
                                as: 'f',
                                in: '$$f.total'
                            }
                        }
                    }
                }
            }
        ]).toArray();

        users.forEach(u => {
            console.log(`User: ${u.name}, CurrentMonthMeals: ${u.cm}`);
        });

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
        process.exit(0);
    }
}

debug();
