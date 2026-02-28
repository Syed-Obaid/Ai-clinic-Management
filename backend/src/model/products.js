const mongoose = require('mongoose');
const {Schema} = mongoose;

const userSchema = new Schema({
   firstName:{
      type: String,
      required: true,
      minLength: 3,
      maxLength: 30,
      trim: true,
      lowercase: true
   },
   lastName:{
      type: String,
      required: true,
      minLength: 3,
      maxLength: 30,
      trim: true,
      lowercase: true
   },
   email:{
      type: String,
      required: true,
      index: true,
      unique: true,
      trim: true,
      lowercase: true
   },
   password:{
      type: String,
      required: true
   },
   about:{
      type: String,
      default:"this is about section"
   },
   gender:{
      type: String,
      // enum: ["male", "female", "other"]
      validate(value){           

         
         if (!["male","female","others"].includes(value)){
            throw new Error("Invalid gender");
         }
      },
   },
   skills:{
      type: [String],
   },
   photoUrl:{
      type: String,
      default: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"
   },
   // retired:{
   //    type: String,
   //    required: true,
   // }

},{
   timestamps: true,
   collection: 'users'
})



const User = mongoose.model('User', userSchema);

module.exports ={ User};