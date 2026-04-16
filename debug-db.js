import { getMealsCollection, getUsersCollection } from './lib/db.js';

async function checkData() {
    try {
        const mealsCol = await getMealsCollection();
        const usersCol = await getUsersCollection();

        const meals = await mealsCol.find({}).limit(5).toArray();
        const users = await usersCol.find({ role: 'student' }).limit(5).toArray();

        console.log('--- Sample Meals ---');
        console.log(JSON.stringify(meals, null, 2));

        console.log('--- Sample Students ---');
        console.log(JSON.stringify(users.map(u => ({ _id: u._id, name: u.name, roll: u.roll })), null, 2));

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkData();
