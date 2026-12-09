const express = require("express");
const Destination = require("../models/Destination");
const WishlistItem = require("../models/WishlistItem");
const { protect } = require("../middleware/authmid");

const router = express.Router();

// Every wishlist route needs a logged-in user, and every query below is limited to that user,
// so nobody can read or change someone else's wishlist.
router.use(protect);

function cleanSlug(value) {
    return typeof value === "string" ? value.trim().toLowerCase().slice(0, 100) : "";
}

// GET /api/wishlist  -> my saved destinations, oldest first: { slugs: ["goa", "manali"] }
router.get("/", async (req, res) => {
    const items = await WishlistItem.find({ user: req.user._id }).sort({ createdAt: 1 }).select("slug");
    res.json({ slugs: items.map((item) => item.slug) });
});

// POST /api/wishlist  { slug }  -> save a destination (saving it twice is harmless)
router.post("/", async (req, res) => {
    const slug = cleanSlug(req.body.slug);
    if (!slug) return res.status(400).json({ message: "Please say which destination to save" });

    const exists = await Destination.exists({ slug });
    if (!exists) return res.status(404).json({ message: "Destination not found" });

    try {
        // "upsert": create it if it is not there yet, do nothing if it already is
        await WishlistItem.updateOne(
            { user: req.user._id, slug },
            { $setOnInsert: { user: req.user._id, slug } },
            { upsert: true }
        );
    } catch (error) {
        // two identical requests at once: the other one won, so it is saved already
        if (error.code !== 11000) throw error;
    }

    res.status(201).json({ slug });
});

// DELETE /api/wishlist/:slug  -> remove a destination (removing one that is not saved is harmless)
router.delete("/:slug", async (req, res) => {
    const slug = cleanSlug(req.params.slug);
    await WishlistItem.deleteOne({ user: req.user._id, slug });
    res.json({ slug });
});

module.exports = router;