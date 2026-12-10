const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true, minlength: 6, select: false },
        role: { type: String, enum: ["user", "admin"], default: "user" },
        avatar: {
            url: { type: String, default: "" },
            publicId: { type: String, default: "" },
        },

        // Travel preferences (Profile page). The trip planner starts from these.
        preferences: {
            interests: { type: [String], default: [] },
            adults: { type: Number, min: 1, max: 50, default: 1 },
            children: { type: Number, min: 0, max: 50, default: 0 },
            homeCity: { type: String, trim: true, maxlength: 100, default: "" },
        },

        // How the app behaves for this user (Settings page)
        settings: {
            currency: { type: String, trim: true, uppercase: true, maxlength: 3, default: "INR" },
            temperatureUnit: { type: String, enum: ["celsius", "fahrenheit"], default: "celsius" },
        },
    },
    { timestamps: true }
);

// Hash the password whenever it is new or changed
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (plainPassword) {
    return bcrypt.compare(plainPassword, this.password);
};

// Never send the password hash to the client
userSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        if (ret.avatar) delete ret.avatar.publicId;
        return ret;
    },
});

module.exports = mongoose.model("User", userSchema);