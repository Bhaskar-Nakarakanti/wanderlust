const Listing = require("../models/listing.js")
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const { renderSignUp } = require("./user.js");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async(req,res) => {
    const allListings = await Listing.find({});
        res.render("listings/index.ejs",{allListings});
}

// NEW
module.exports.renderNewForm = (req,res)=>{
    res.render("listings/new.ejs");
}

// Show Route
module.exports.showListing = async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path:"reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");
    if(!listing){
        req.flash("error","Listing You Requested Doesnot Exists");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs",{listing});
    
}

// Create Listing
module.exports.createListing = async (req,res,next)=>{
    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1
    })
        .send()
    


        let url = req.file.path;
        let filename = req.file.filename;
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = {url,filename};
        newListing.geometry = response.body.features[0].geometry;
        let savedListing = await newListing.save();
        console.log(savedListing);
        req.flash("success","new listing created");
        res.redirect("/listings");
    }

// Edit Listing
module.exports.renderEditListing = async (req,res)=>{

    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing You Requested Doesnot Exists");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl =originalImageUrl.replace("/upload","/upload/c_fill,w_250/e_blur:300");


    req.flash("success","listing Edited");
    res.render("listings/edit.ejs",{listing,originalImageUrl});
}

// Update Listing
module.exports.updateListing = async(req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});

    if(typeof req.file !== "undefined"){
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url , filename};
        await listing.save();
    }
    
    req.flash("success","Listing updated");
    res.redirect(`/listings/${id}`);
}

// Delete Listing
module.exports.destroyListing = async (req,res)=>{
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success","Listing Deleted");
    res.redirect("/listings");
}