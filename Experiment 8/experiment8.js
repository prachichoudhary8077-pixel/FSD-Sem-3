const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    name: String,
    age: Number,
    course: String
});

const Student = mongoose.model("Student", studentSchema, "students");

async function main() {
    try {
        await mongoose.connect(
            "mongodb://127.0.0.1:27017/studentDB_Exp8"
        );

        console.log("MongoDB Connected Successfully");

        // 1. Insert 5 student records
        const records = [
            {name: "Anjali", age: 21, course: "BTech CSE"},
            {name: "Rahul", age: 19, course: "BCA"},
            {name: "Simran", age: 22, course: "MCA"},
            {name: "Karan", age: 20, course: "BSc IT"},
            {name: "Riya", age: 23, course: "BTech IT"}
        ];

        for (const student of records) {
            await Student.updateOne(
                {name: student.name},
                {$set: student},
                {upsert: true}
            );
        }

        console.log("\n1. Five Student Records:");
        console.table(await Student.find().select("-_id -__v").lean());


        // 2. Find students older than 20
        console.log("\n2. Students Older Than 20:");

        console.table(await Student.find({
            age: {$gt: 20}
        }).select("-_id -__v").lean());

        
        // 3. Update student's age using $set
        await Student.updateOne(
            {name: "Anjali"},
            {$set: {age: 24}}
        );

        console.log("\n3. Updated Student:");

        console.table(await Student.find({
            name: "Anjali"
        }).select("-_id -__v").lean());

        // 4. Delete one student
        const result = await Student.deleteOne({name: "Rahul"});

        console.log("\n4. Deleted Records:", result.deletedCount);

        // Final output
        console.log("\n5. Final Student Records:");

        console.table(await Student.find().select("-_id -__v").lean());

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

main();