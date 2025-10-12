const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate"); 
const path = require("path");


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
//app.use(express.urlencoded({extended : true}))
app.get("/",(req, res) => {
    res.send("Hii, I am root")
})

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
    const listing = await Listing.findById(id);
    res.render("listings/show.ejs", {listing});
});

//create route
app.post("/listings", async(req,res)=>{
    console.log(req.body);
    // const newListing = new Listing(req.body.listing);
    // await newListing.save();
    // res.redirect(`/listings`);
    const newListing = new Listing(req.body.listing);
if (typeof req.body.listing.image === "string") {
  newListing.image = { url: req.body.listing.image, filename: "default" };
}

await newListing.save();
res.redirect("/listings");
    console.log(listings);

})

//Edit Route
app.get("/listings/:id/edit", async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs", { listing });
});

//Update Route
// app.put("/listings/:id", async (req,res) =>{
//     let {id} = req.params;
//     await Listing.findByIdAndUpdate(id, {...req.body.listing});
//     res.redirect(`/listings/${id}`);
// });
app.put("/listings/:id", async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  // Update basic fields
  listing.title = req.body.listing.title;
  listing.description = req.body.listing.description;
  listing.price = req.body.listing.price;
  listing.country = req.body.listing.country;
  listing.location = req.body.listing.location;

  // ✅ Update only the image URL (don’t overwrite entire image object)
 if (req.body.listing.image?.url) {
  listing.image = listing.image || {};
  listing.image.url = req.body.listing.image.url;
}

  await listing.save();
  res.redirect(`/listings/${listing._id}`);
});


//DeleteRoute
app.delete("/listings/:id", async (req, res) =>{
    let {id} = req.params;
    let deleteListing = await Listing.findByIdAndDelete(id);
    console.log(deleteListing);
    res.redirect("/listings")
})
// app.get("/testListing",async (req, res)=>{
//     let sampleListing = new Listing({
//         title: "My new villa",
//         description: "By the beach",
//         price: 1200,
//         location: "calagute, goa",
//         country: "India"
//     })
//     await sampleListing.save();
//     console.log("Sample listing was saved");
//     res.send("Sample listing was saved!");
// })

//  console.log("sample was saved");
app.listen(8080, () => {
    console.log("server is listening to the port")
});

