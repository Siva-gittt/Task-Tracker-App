require("dotenv").config();
const mongoose = require("mongoose");
const mongouri = process.env.MONGOURI;
const connectdb = async () => {
  try {
    await mongoose.connect(mongouri);
    console.log("DB Successfully Successfully");
  } catch (error) {
    console.log("Failed To Connect DB", error);
    process.exit(1);
  }
};

module.exports = connectdb;
