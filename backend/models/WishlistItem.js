const mongoose = require("mongoose");

// One saved destination of one user. The user's wishlist is simply all the items with their id.
const wishlistItemSchema = new mongoose.Schema(
    {
        // Owner. Set by the server from the login token, never from the request body.
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

        // The destination's slug (e.g. "manali"), the same word the website uses in its URLs
        slug: { type: String, required: true, lowercase: true, trim: true, maxlength: 100 },
    },
    { timestamps: true }
);

// The database itself refuses a second copy of the same destination for the same user,
// even if two requests arrive at the same moment.
wishlistItemSchema.index({ user: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model("WishlistItem", wishlistItemSchema);