const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { listingSchema } = require("../schema.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");


/* ---------------- MIDDLEWARE FOR VALIDATION ---------------- */

const validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);

    if (error) {
        const errMsg = error.details.map(el => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};


/* ---------------------- ROUTES ---------------------- */


/**
 * INDEX ROUTE
 * Show all listings
 * GET /listings
 */
router.get(
    "/",
    wrapAsync(async (req, res) => {
        const allListings = await Listing.find({});
        res.render("listings/index.ejs", { allListings });
    })
);



/**
 * NEW ROUTE
 * Form to create new listing
 * GET /listings/new
 */
router.get("/new", isLoggedIn, (req, res) => {

    res.render("listings/new.ejs");
});



/**
 * SHOW ROUTE
 * Show single listing
 * GET /listings/:id
 */
router.get(
    "/:id", isLoggedIn,
    wrapAsync(async (req, res) => {
        const { id } = req.params;

        const listing = await Listing.findById(id).populate("reviews");

        if (!listing) {
            req.flash("error", "Listing Not Found");
            return res.redirect("/listings");
        }

        res.render("listings/show.ejs", { listing });
    })
);



/**
 * CREATE ROUTE
 * Add new listing to DB
 * POST /listings
 */
router.post(
    "/",
    validateListing, isLoggedIn,
    wrapAsync(async (req, res) => {

        // If your form sends { listing: {...} }
        const newListing = new Listing(req.body.listing);

        await newListing.save();
        req.flash("success", "Successfully created a new listing!");

        res.redirect("/listings");
    })
);



/**
 * EDIT ROUTE
 * Form to edit listing
 * GET /listings/:id/edit
 */
router.get(
    "/:id/edit", isLoggedIn, isOwner,
    wrapAsync(async (req, res) => {
        const { id } = req.params;

        const listing = await Listing.findById(id);

        if (!listing) {
            throw new ExpressError(404, "Listing Not Found");
        }

        res.render("listings/edit.ejs", { listing });
    })
);



/**
 * UPDATE ROUTE
 * Update listing in DB
 * PUT /listings/:id
 */
router.put(
    "/:id",
    validateListing, isLoggedIn, isOwner,
    wrapAsync(async (req, res) => {

        const { id } = req.params;

        await Listing.findByIdAndUpdate(id, { ...req.body.listing });

        res.redirect(`/listings/${id}`);
    })
);



/**
 * DELETE ROUTE
 * Delete listing
 * DELETE /listings/:id
 */
router.delete(
    "/:id", isLoggedIn, isOwner,
    wrapAsync(async (req, res) => {

        const { id } = req.params;

        await Listing.findByIdAndDelete(id);

        res.redirect("/listings");
    })
);



module.exports = router;
