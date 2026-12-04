const mongoose = require("mongoose");
const initdata = require("./data.js");
const listing = require("../models/listing.js");

const mongo_url = "mongodb://127.0.0.1:27017/wanderlust";

main()
    .then(()=>{
        console.log("connection successful");
    })
    .catch((err)=>{
        console.log(err);
    });

async function main(){
    await mongoose.connect(mongo_url);
};

const initDB = async ()=>{
    await listing.deleteMany({});
    const updatedData = initdata.data.map((obj) => ({
        ...obj,
        owner: '6aecba7704772465f0dc36fa'
    }));
    await listing.insertMany(updatedData);
    console.log("data await initalized");
};

initDB();