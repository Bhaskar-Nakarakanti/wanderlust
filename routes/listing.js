const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
// const {listingSchema , reviewSchema} = require("../schema.js");
const {isLoggedIn, isOwner , validateListing} = require("../middleware.js");

const ListingController = require("../controller/listing.js");
const multer = require('multer');
const { storage } = require("../cloudconfig.js");
const upload = multer({storage});

// Router.route
router
    .route("/")
    // IndexRoute
    .get(wrapAsync(ListingController.index))
    // Create Listing
    .post(isLoggedIn ,
        upload.single('listing[image]'),
        validateListing ,
        wrapAsync(ListingController.createListing)
    );
    

//New Route
router.get("/new",isLoggedIn,ListingController.renderNewForm);

router.route("/:id")
    // ShowListing
    .get(wrapAsync(ListingController.showListing))
    // UpdateRoute
    .put(
     isLoggedIn ,
    isOwner ,
    upload.single('listing[image]'),
    validateListing ,
    wrapAsync(ListingController.updateListing))
    //delete route
    .delete(
    isLoggedIn,
    isOwner , 
    wrapAsync(ListingController.destroyListing));


//Edit Route
router.get("/:id/edit",
        isLoggedIn ,
        isOwner,
        wrapAsync(ListingController.renderEditListing)
);


module.exports = router;