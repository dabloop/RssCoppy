const jwt = require('jsonwebtoken');
const User = require("../model/User");

const generateTokens = (userId) => {
    const refreshToken = jwt.sign({ userId }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: "7d" });
    const accessToken = jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
    return { accessToken, refreshToken };
};

const handleRefreshToken = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ message: "Unauthorized" });

    try {
        const user = await User.findOne({ refreshTokens: refreshToken });
        if (!user) return res.status(403).json({ message: "Forbidden" });

        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
        if (String(decoded.userId) !== String(user._id)) {
            return res.status(403).json({ message: "Forbidden" });
        }

        const accessToken = jwt.sign({ userId: user._id }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });

        return res.json({
            accessToken,
            user: { username: user.username, email: user.email }
        });
    } catch (err) {
        console.error("Refresh error:", err);
        return res.sendStatus(500);
    }
};

module.exports = { handleRefreshToken, generateTokens };