const { readUser } = require("../utils/sessionUtils");

function requireGuest(req, res, next) {
    if (readUser(req)) {
        return res.redirect(303, "/account");
    }
    return next();
}

module.exports = requireGuest;