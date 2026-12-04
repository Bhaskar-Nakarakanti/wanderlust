const Listing = require("../models/listing.js");
const User = require("../models/user.js");

module.exports.renderSignUp = (req,res)=>{
    res.render("users/signup.ejs")
}

module.exports.userSignUp = async(req,res,next)=>{
    try{
        let {username , email , password } = req.body;
        const newUser = new User({email, username});
        const registeredUser = await User.register(newUser,password);
        console.log(registeredUser);

        // to login automatically after signup
        req.login(registeredUser,(err)=>{
            if(err){
                return next(err);
            }
            req.flash("success","Welcome to WanderLust");
            res.redirect("/listings");
        });

        
    }catch(err){
        req.flash("error",err.message);
        res.redirect("/signup");
    } 
}

module.exports.renderLogin = (req,res)=>{
    res.render("users/login.ejs");
}

module.exports.UserLogIn = async(req,res)=>{
        req.flash("Success","Welcome Back to WanderLust! You are LoggedIn");
        let redirectUrl = res.locals.redirectUrl || "/listings" ; 
        res.redirect(redirectUrl);
    }

module.exports.UserLogOut =(req,res,next)=>{
    req.logout((err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","You are logged out");
        res.redirect("/listings");
    })
}