const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate"); 
const path = require("path");
const ExpressError = require("./utils/ExpressError.js");
const wrapAsync = require("./utils/wrapAsync.js");
const {listingSchema, reviewSchema} = require("./schema.js");
const Review = require("./models/review.js");



app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate); // using ejsMate for layout support
app.use(express.static(path.join(__dirname, "/public")));
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
main()
    .then(() => {
        console.log("connected to be DB");
    })  
    .catch((err) => {
        console.log(err);
    });

async function main() {
    await mongoose.connect(MONGO_URL)
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended : true}))
app.get("/",(req, res) => {
    res.send("Hii, I am root")
})

const validateListing = (req, res, next) => {
     const { error } = listingSchema.validate(req.body);
    if (error) {
        let errorMessage = error.details.map((el) => el.message).join(",");
      throw new ExpressError(400, error.details[0].message);
    }
    next();

};   
const validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);  
    if (error) {
        let errorMessage = error.details.map((el) => el.message).join(",");
      throw new ExpressError(400, error.details[0].message);
    }
    next();
}; 
//Index Route
app.get("/listings", async (req,res) => {
   const allListings = await Listing.find({});
   res.render("listings/index.ejs",{allListings});
})

//New Route
app.get("/listings/new", async(req, res) =>{
   res.render("listings/new.ejs"); 
})

//Show Route
app.get("/listings/:id", async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    res.render("listings/show.ejs", {listing});
});

//create route
app.post(
  "/listings", validateListing,
  wrapAsync(async (req, res) => {
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    res.redirect("/listings");
  })
);


//Edit Route
app.get("/listings/:id/edit", wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs", { listing });
})
);

//Update Route
app.put(
    "/listings/:id", validateListing, 
    wrapAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndUpdate(id, {...req.body.listing});
    res.redirect(`/listings/${id}`);
})
);
//DeleteRoute
app.delete("/listings/:id", wrapAsync(async (req, res) =>{
    let {id} = req.params;
    let deleteListing = await Listing.findByIdAndDelete(id);
    console.log(deleteListing);
    res.redirect("/listings")
})
); 

//Reviews Route (Post)
app.post("/listings/:id/reviews",validateReview, wrapAsync(async (req, res) => {
   let listing = await Listing.findById(req.params.id)
   let newReview = new Review(req.body.review);
   listing.reviews.push(newReview);
   await newReview.save();
   await listing.save();
    res.redirect(`/listings/${listing._id}`);
})
);
     

app.use((req, res, next) => {
    next(new ExpressError("Page Not Found", 404));
});
app.use((err, req, res, next) => {
    const { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error.ejs", { statusCode, message });
});

app.listen(8080, () => {
    console.log("server is listening to the port")
});