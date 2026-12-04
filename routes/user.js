const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const flash = require("connect-flash");
const { saveRedirectUrl } = require("../middleware.js");

const UserController = require("../controller/user.js");

router.route("/signup")
    .get(UserController.renderSignUp)
    .post(wrapAsync(UserController.userSignUp))

router.route("/login")
    .get(UserController.renderLogin)
    .post(saveRedirectUrl ,
        passport.authenticate("local",{
        failureRedirect : '/login' ,
        failureFlash : true
        }),
        UserController.UserLogIn
    );

router.get("/logout",UserController.UserLogOut);

module.exports = router;