const { MongoClient, ObjectId } = require('mongodb');
const uri = 'mongodb://hossain:ES38xq0vVHfX1Ryy@ac-hw8j23m-shard-00-00.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-01.ayqff1t.mongodb.net:27017,ac-hw8j23m-shard-00-02.ayqff1t.mongodb.net:27017/hosteldata?ssl=true&authSource=admin&replicaSet=atlas-gfsoa1-shard-0';

async function fixPreAdmission() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hosteldata');
        const usersCol = db.collection('users');
        const mealsCol = db.collection('meals');

        const now = new Date();
        const year = now.getUTCFullYear();
        const month = now.getUTCMonth() + 1;

        // Find all students admitted THIS MONTH
        const startOfMonth = new Date(Date.UTC(year, month - 1, 1));
        const newStudents = await usersCol.find({
            role: 'student',
            approvedAt: { $gte: startOfMonth }
        }).toArray();

        console.log(`Found ${newStudents.length} students newly admitted this month.`);

        const bulkOps = [];
        for (const student of newStudents) {
            const approvalDate = new Date(student.approvedAt);
            const approvalDay = approvalDate.getUTCDate();

            if (approvalDay > 1) {
                console.log(`Fixing student: ${student.name} (Admitted on Day ${approvalDay})`);
                for (let d = 1; d < approvalDay; d++) {
                    const dateStr = new Date(Date.UTC(year, month - 1, d)).toISOString().split('T')[0];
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
                                    isPreAdmission: true,
                                    updatedAt: new Date()
                                }
                            },
                            upsert: true
                        }
                    });
                }
            }
        }

        if (bulkOps.length > 0) {
            const result = await mealsCol.bulkWrite(bulkOps);
            console.log(`Corrected ${result.upsertedCount + result.modifiedCount} records across new students.`);
        } else {
            console.log('No corrections needed.');
        }

    } finally {
        await client.close();
    }
}

fixPreAdmission();
