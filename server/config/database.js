const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI || "mongodb://syedbaid5_db_user:dbobaid@ac-xj7j4si-shard-00-00.bl7w47p.mongodb.net:27017,ac-xj7j4si-shard-00-01.bl7w47p.mongodb.net:27017,ac-xj7j4si-shard-00-02.bl7w47p.mongodb.net:27017/?replicaSet=atlas-4weuct-shard-0&ssl=true&authSource=admin";
        await mongoose.connect(uri);
        console.log('✅ MongoDB Connected Successfully');
    } catch (error) {
        console.error('❌ MongoDB Connection Failed:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
