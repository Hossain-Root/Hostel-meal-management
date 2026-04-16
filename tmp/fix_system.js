const { MongoClient, ObjectId } = require('mongodb');
const uri = 'mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0';

async function fixSystem() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const mealsCol = db.collection('meals');
        const usersCol = db.collection('users');
        const closuresCol = db.collection('hostel_closures');

        console.log('--- Phase 1: Reconstructing Closure Master List ---');
        // Find all unique dates that have been marked as bulk closure
        const bulkDates = await mealsCol.distinct("date", { isBulkClosure: true });
        console.log('Detected closure dates:', bulkDates);

        if (bulkDates.length > 0) {
            // Group dates into ranges (continous dates)
            const sortedDates = bulkDates.sort();
            let ranges = [];
            let currentRange = { from: sortedDates[0], to: sortedDates[0] };

            for (let i = 1; i < sortedDates.length; i++) {
                const prev = new Date(sortedDates[i-1]);
                const curr = new Date(sortedDates[i]);
                const diff = (curr - prev) / (1000 * 60 * 60 * 24);

                if (diff === 1) {
                    currentRange.to = sortedDates[i];
                } else {
                    ranges.push(currentRange);
                    currentRange = { from: sortedDates[i], to: sortedDates[i] };
                }
            }
            ranges.push(currentRange);

            for (const r of ranges) {
                console.log(`Syncing master record: ${r.from} to ${r.to}`);
                await closuresCol.updateOne(
                    { fromDate: r.from, toDate: r.to },
                    { $set: { fromDate: r.from, toDate: r.to, createdAt: new Date() } },
                    { upsert: true }
                );
            }
        }

        console.log('\n--- Phase 2: Applying Closures to All Students (including Hasan & Sowrob) ---');
        const students = await usersCol.find({ role: 'student', status: 'active' }).toArray();
        console.log(`Found ${students.length} active students.`);

        const bulkOps = [];
        for (const dateStr of bulkDates) {
            const dateObj = new Date(dateStr);
            const month = dateObj.getUTCMonth() + 1;
            const year = dateObj.getUTCFullYear();

            for (const student of students) {
                bulkOps.push({
                    updateOne: {
                        filter: { studentId: student._id.toString(), date: dateStr },
                        update: {
                            $set: {
                                breakfast: 0, lunch: 0, dinner: 0, total: 0,
                                month, year,
                                studentId: student._id.toString(),
                                studentRole: student.role,
                                studentName: student.name,
                                studentRoll: student.roll,
                                isBulkClosure: true,
                                updatedAt: new Date()
                            }
                        },
                        upsert: true
                    }
                });
            }
        }

        if (bulkOps.length > 0) {
            const result = await mealsCol.bulkWrite(bulkOps);
            console.log(`Success! Applied ${result.upsertedCount + result.modifiedCount} closure records across ${students.length} students.`);
        } else {
            console.log('No bulk operations needed.');
        }

    } catch (err) {
        console.error('ERROR:', err);
    } finally {
        await client.close();
    }
}

fixSystem();
