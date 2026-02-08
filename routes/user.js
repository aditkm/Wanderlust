const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");   // ✅ IMPORT PASSPORT



// -------- SIGNUP FORM --------
router.get("/signup", (req, res) => {
    res.render("users/signup.ejs");
});



// -------- SIGNUP POST --------
router.post(
    "/signup",
    wrapAsync(async (req, res) => {
        try {
            let { username, email, password } = req.body;

            const newUser = new User({ email, username });

            const registeredUser = await User.register(newUser, password);

            console.log(registeredUser);

            req.flash("success", "Welcome to Wanderlust!");
            res.redirect("/listings");

        } catch (e) {
            req.flash("error", e.message);
            res.redirect("/signup");
        }
    })
);



// -------- LOGIN FORM --------
router.get("/login", (req, res) => {
    res.render("users/login.ejs");
});



// -------- LOGIN POST --------
router.post(
    "/login",
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true,
    }),
    async (req, res) => {
        req.flash("success", "Welcome back to Wanderlust!");
        res.redirect("/listings");
    }
);

// -------- LOGOUT --------
router.get("/logout", (req, res) => {
    req.logout((err) => {
        if (err) {  
            console.log(err);
            req.flash("error", "Error logging out. Please try again.");
            return res.redirect("/listings");
        }
        req.flash("success", "You have been logged out.");
        res.redirect("/listings");
    });
});

module.exports = router;
