const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Trip = require("../models/Trip");
const Booking = require("../models/Booking");
const WishlistItem = require("../models/WishlistItem");
const { protect } = require("../middleware/authmid");
const { uploadImage } = require("../middleware/upload");
const { uploadBuffer, deleteFile } = require("../config/cloudinary");

const router = express.Router();

// What the Profile and Settings pages are allowed to save
const INTERESTS = ["Nature", "Food", "Adventure", "History", "Shopping", "Nightlife"];
const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED"];
const TEMPERATURE_UNITS = ["celsius", "fahrenheit"];

const isWholeNumber = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

// Note: a wrong password in the routes below is answered with 400, never 401,
// because the website treats a 401 as "your login expired" and logs you out.

function signToken(user) {
    return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
    const { name, email, password } = req.body;

    // typeof checks also block NoSQL injection like { "email": { "$gt": "" } }
    if (![name, email, password].every((v) => typeof v === "string" && v.trim())) {
        return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
        return res.status(409).json({ message: "An account with this email already exists" });
    }

    // role is never taken from the request body: everyone registers as "user"
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: signToken(user), user });
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    const valid = user && (await user.comparePassword(password));
    if (!valid) {
        // same message for both cases so attackers can't tell which emails exist
        return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({ token: signToken(user), user });
});

// GET /api/auth/me  (needs header: Authorization: Bearer <token>)
router.get("/me", protect, (req, res) => {
    res.json({ user: req.user });
});

// PUT /api/auth/me  -> change my name and/or my travel preferences (the email can never be changed)
// body: { name?, preferences?: { interests?, adults?, children?, homeCity? } }
router.put("/me", protect, async (req, res) => {
    const { name, preferences } = req.body;
    const update = {};

    if (name !== undefined) {
        const clean = typeof name === "string" ? name.trim() : "";
        if (clean.length < 2 || clean.length > 60) {
            return res.status(400).json({ message: "Name must be between 2 and 60 characters" });
        }
        update.name = clean;
    }

    if (preferences !== undefined) {
        if (typeof preferences !== "object" || preferences === null || Array.isArray(preferences)) {
            return res.status(400).json({ message: "Invalid preferences" });
        }
        const { interests, adults, children, homeCity } = preferences;

        if (interests !== undefined) {
            if (!Array.isArray(interests) || !interests.every((item) => INTERESTS.includes(item))) {
                return res.status(400).json({ message: "One of the interests is not valid" });
            }
            update["preferences.interests"] = [...new Set(interests)];
        }
        if (adults !== undefined) {
            if (!isWholeNumber(adults, 1, 50)) {
                return res.status(400).json({ message: "Adults must be a whole number from 1 to 50" });
            }
            update["preferences.adults"] = adults;
        }
        if (children !== undefined) {
            if (!isWholeNumber(children, 0, 50)) {
                return res.status(400).json({ message: "Children must be a whole number from 0 to 50" });
            }
            update["preferences.children"] = children;
        }
        if (homeCity !== undefined) {
            if (typeof homeCity !== "string" || homeCity.trim().length > 100) {
                return res.status(400).json({ message: "Home city can be at most 100 characters" });
            }
            update["preferences.homeCity"] = homeCity.trim();
        }
    }

    if (Object.keys(update).length === 0) {
        return res.status(400).json({ message: "There is nothing to update" });
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: update }, { new: true, runValidators: true });
    res.json({ user });
});

// PUT /api/auth/me/settings  -> default currency and temperature unit
// body: { currency?, temperatureUnit? }
router.put("/me/settings", protect, async (req, res) => {
    const { currency, temperatureUnit } = req.body;
    const update = {};

    if (currency !== undefined) {
        const code = typeof currency === "string" ? currency.trim().toUpperCase() : "";
        if (!CURRENCIES.includes(code)) {
            return res.status(400).json({ message: "Please choose one of: " + CURRENCIES.join(", ") });
        }
        update["settings.currency"] = code;
    }
    if (temperatureUnit !== undefined) {
        if (!TEMPERATURE_UNITS.includes(temperatureUnit)) {
            return res.status(400).json({ message: "Temperature unit must be celsius or fahrenheit" });
        }
        update["settings.temperatureUnit"] = temperatureUnit;
    }

    if (Object.keys(update).length === 0) {
        return res.status(400).json({ message: "There is nothing to update" });
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: update }, { new: true, runValidators: true });
    res.json({ user });
});

// PUT /api/auth/me/password  -> change my password
// body: { currentPassword, newPassword }
router.put("/me/password", protect, async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (typeof currentPassword !== "string" || typeof newPassword !== "string" || !currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current password and new password are required" });
    }
    if (newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    // the password is hidden by default, so ask for it explicitly
    const user = await User.findById(req.user._id).select("+password");
    if (!(await user.comparePassword(currentPassword))) {
        return res.status(400).json({ message: "Your current password is incorrect" });
    }
    if (newPassword === currentPassword) {
        return res.status(400).json({ message: "Please choose a password different from the current one" });
    }

    user.password = newPassword; // hashed automatically when saved
    await user.save();

    res.json({ message: "Password changed" });
});

// GET /api/auth/me/export  -> a copy of all my data (profile, preferences, wishlist, trips with their bookings)
router.get("/me/export", protect, async (req, res) => {
    const userId = req.user._id;

    const [trips, bookings, wishlist] = await Promise.all([
        Trip.find({ user: userId }).sort({ startDate: 1 }),
        Booking.find({ user: userId }).sort({ startDate: 1 }),
        WishlistItem.find({ user: userId }).sort({ createdAt: 1 }).select("slug"),
    ]);

    const day = (date) => (date ? new Date(date).toISOString().slice(0, 10) : "");
    const profile = req.user.toJSON();

    res.json({
        exportedAt: new Date().toISOString(),
        account: { name: profile.name, email: profile.email, memberSince: day(req.user.createdAt) },
        preferences: profile.preferences,
        settings: profile.settings,
        wishlist: wishlist.map((item) => item.slug),
        trips: trips.map((trip) => ({
            destination: trip.destination,
            origin: trip.origin || "",
            startDate: day(trip.startDate),
            endDate: day(trip.endDate),
            adults: trip.adults,
            children: trip.children,
            budget: trip.budget,
            interests: trip.interests,
            notes: trip.notes || "",
            itinerary: trip.itinerary,
            coverImageUrl: (trip.coverImage && trip.coverImage.url) || "",
            bookings: bookings
                .filter((booking) => String(booking.trip) === String(trip._id))
                .map((booking) => ({
                    type: booking.type,
                    title: booking.title,
                    provider: booking.provider,
                    confirmationNumber: booking.confirmationNumber,
                    startDate: day(booking.startDate),
                    endDate: day(booking.endDate),
                    cost: booking.cost,
                    currency: booking.currency,
                    status: booking.status,
                    notes: booking.notes,
                    documentUrl: (booking.document && booking.document.url) || "",
                    documentName: (booking.document && booking.document.originalName) || "",
                })),
        })),
    });
});

// DELETE /api/auth/me  -> delete my account and everything that belongs to it
// body: { password }  (asked again, so someone at an unlocked laptop cannot wipe the account)
router.delete("/me", protect, async (req, res) => {
    const password = req.body && req.body.password;
    if (typeof password !== "string" || !password) {
        return res.status(400).json({ message: "Please enter your password to delete your account" });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!(await user.comparePassword(password))) {
        return res.status(400).json({ message: "Your password is incorrect" });
    }

    const userId = user._id;

    // Remember every uploaded file now, because the records that point to them are deleted below
    const [trips, bookings] = await Promise.all([
        Trip.find({ user: userId }).select("coverImage"),
        Booking.find({ user: userId }).select("document"),
    ]);

    const files = [];
    if (user.avatar && user.avatar.publicId) files.push({ publicId: user.avatar.publicId, resourceType: "image" });
    trips.forEach((trip) => {
        if (trip.coverImage && trip.coverImage.publicId) files.push({ publicId: trip.coverImage.publicId, resourceType: "image" });
    });
    bookings.forEach((booking) => {
        if (booking.document && booking.document.publicId) {
            files.push({ publicId: booking.document.publicId, resourceType: booking.document.resourceType || "image" });
        }
    });

    await Booking.deleteMany({ user: userId });
    await Trip.deleteMany({ user: userId });
    await WishlistItem.deleteMany({ user: userId });
    await User.deleteOne({ _id: userId });

    // Clean up the stored files. A failure here must not undo the deletion, so it is only logged.
    for (const file of files) {
        try {
            await deleteFile(file.publicId, file.resourceType);
        } catch (deleteError) {
            console.error("Could not delete a file of the deleted account:", deleteError);
        }
    }

    res.json({ message: "Your account has been deleted" });
});


// PUT /api/auth/me/avatar  -> upload or replace my profile picture
router.put("/me/avatar", protect, uploadImage("avatar"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Please select a picture" });
        }

        const result = await uploadBuffer(req.file.buffer, { folder: "avatars" });

        const oldPublicId = req.user.avatar && req.user.avatar.publicId;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { avatar: { url: result.secure_url, publicId: result.public_id } },
            { new: true }
        );

        if (oldPublicId) {
            try {
                await deleteFile(oldPublicId);
            } catch (deleteError) {
                console.error("Could not delete old profile picture:", deleteError);
            }
        }

        return res.json({ user });
    } catch (error) {
        console.error("Profile picture upload error:", error);
        return res.status(500).json({ message: "Failed to upload profile picture" });
    }
});

// DELETE /api/auth/me/avatar  -> remove my profile picture
router.delete("/me/avatar", protect, async (req, res) => {
    const publicId = req.user.avatar && req.user.avatar.publicId;

    if (!publicId) {
        return res.status(404).json({ message: "You have no profile picture" });
    }

    const user = await User.findByIdAndUpdate(
        req.user._id,
        { avatar: { url: "", publicId: "" } },
        { new: true }
    );

    try {
        await deleteFile(publicId);
    } catch (deleteError) {
        console.error("Could not delete profile picture from Cloudinary:", deleteError);
    }

    res.json({ user });
});

module.exports = router;