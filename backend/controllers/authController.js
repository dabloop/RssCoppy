const path = require('path');
const bcrypt = require('bcryptjs')
const mongoose = require("mongoose")

const User = require("../model/User")
const { generateTokens } = require("./refreshTokenController")

const Register = async (req, res) => {
    try {
        const { username, displayName, email, password } = req.body;
        
        if(!username || !displayName || !email || !password ) {
            res.status(400).json({ message: 'Missing required fields' });
            return;
        }

        const foundUser = await User.findOne({ 
            $or: [{ username }, { email }]
        });
        
        if(foundUser) {
            if(foundUser.username === username) {
                res.status(400).json({ message: 'Username already exists' });
            }
            if(foundUser.email === email) {
                res.status(400).json({ message: 'Email already exists' });
            }
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            username: username,
            password: hashedPassword,
            email: email,
            displayName: displayName
        })

        const tokens = generateTokens(user._id)
        user.refreshTokens = [tokens.refreshToken];

        await user.save();

        res.cookie("refreshToken", tokens.refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "Lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(201).json({ accessToken: tokens.accessToken });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

const Login = async (req, res) => {

    try {
        const { email, password } = req.body;
        
        console.log("email", email)
        console.log("email",password)
        const user = await User.findOne({ email: email});
        if(!user) {
            res.status(400).json({ message: 'User does not exist' });
            return;
        }
        const match = await bcrypt.compare(password, user.password);
        if (match) {
            const userId = user._id;
    
            const tokens = generateTokens(userId);
    
            user.refreshTokens.push(tokens.refreshToken);
            await user.save();
        
            res.cookie("refreshToken", tokens.refreshToken, {
                httpOnly: true,
                secure: false,
                sameSite: "Lax",
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
        
            return res.json({
                accessToken: tokens.accessToken,
                user: { username: user.username, email: user.email }
            });
        } else return res.status(401).json({ message: 'Wrong password' });
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: err.message });
    }
}

const Logout = async (req, res) => {
    try {
        const { refreshToken } = req.cookies;
        if(!refreshToken) return res.status(204).json({ message: "No Content"});
        
        const user = await User.findOne({ refreshTokens: refreshToken });
        if(!user) return res.status(401).json({ message: "No User Found"});

        user.refreshTokens = user.refreshTokens.filter(t => t !== refreshToken);
        await user.save();

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: false,
            sameSite: "Lax"
        });

        res.status(204).json({ message: "Logout Successfully", ok: true});
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

module.exports = { 
    Register,
    Login,
    Logout
}