const mongoose = require("mongoose");

const PostDataSchema = new mongoose.Schema({
    PostImage: {
        type: String,
        default: ""
    },
    Posted_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    Date: {
        type: Date,
        required: true,
        default: Date.now
    },
    Caption: {
        type: String,
        default: ""
    },
    IsDeleted: {
        type: Boolean,
        required: true,
        default: false
    },
    song: {
        title: { type: String, default: "" },
        artist: { type: String, default: "" },
        url: { type: String, default: "" },
    },
});

module.exports = mongoose.model("Post", PostDataSchema);
