const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose").default;

const userSchema = new Schema({
    email : {
        type : String ,
        required: true 
    }
});

// Automatical sets username , salting and hash password
userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User",userSchema);