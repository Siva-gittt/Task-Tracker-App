const mongoose = require("mongoose");

const userschema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Enter Name"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Enter Email"],
      trim: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Enter Password"],
    },
  },
  { timestamps: true },
);
const User = mongoose.model("User", userschema);

module.exports = User;
