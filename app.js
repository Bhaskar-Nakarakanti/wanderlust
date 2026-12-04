const dns= require('node:dns');
dns.setServers(['8.8.8.8','1.1.1.1']);

if(process.env.NODE_ENV != "production") {
    require('dotenv').config();
}


const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const {MongoStore} = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter  = require("./routes/user.js");

// const mongo_url = "mongodb://127.0.0.1:27017/wanderlust";
const dbUrl = process.env.ATLASDB_URL;

app.locals.mapToken = process.env.MAP_TOKEN;
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

main().then(()=>{
    console.log("connection successful");
}).catch((err)=>{
    console.log(err);
});

async function main(){
    await mongoose.connect(dbUrl);
    console.log("Mongodb Atlas Connected Successfully");
}

const store = MongoStore.create(
    {
        mongoUrl: dbUrl,
        crypto: {
            secret: process.env.SECRET,
            touchAfter: 24* 3600 //interval in sessions in secounds
        } 
    }
);

store.on("error",()=>{
    console.log("ERROR IN MONGOSESSION STORE",err);
});

const sessionOptions = {
        store,
        secret: process.env.SECRET , 
        resave: false, 
        saveUninitialized: true,
        cookie: {
            expires: Date.now() + 1000 * 60 * 60 * 24 * 3,
            maxAge : 1000 * 60 * 60 * 24 * 3,
            httpOnly: true

        }
};


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    // Stores Current User Id
    res.locals.currUser = req.user;
    next();
});

// app.get("/demouser",async(req,res)=>{
//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username: "delta-student"
//     });

//     let registeredUser = await User.register(fakeUser,"HelloWorld");
//     res.send(registeredUser);
// });

app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);

//middle ware
app.use((req,res,next)=>{
    next(new ExpressError(404,"page Not Found"));
});

app.use((err,req,res,next)=>{
    let {statusCode = 500 , message = "Page not found" } = err ;
    res.render("error.ejs",{err})
    // res.status(statusCode).send(message);
});

app.listen(8080,()=>{
    console.log("app is listening the port")
});