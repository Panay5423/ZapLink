const UserModel = require("../user/user.model");
const jwt = require("jsonwebtoken");
const validator = require("validator");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { sendResetPasswordMail } = require("../../services/mail.service");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.registerUser = async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, gender, bio, date, dob } = req.body;

    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: "Invalid email format" });
    }

    if (!username || !password) {
      return res.status(400).json({ success: false, message: "Username and password are required" });
    }

    const existingUser = await UserModel.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.username === username ? "Username already exists" : "Email already exists"
      });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new UserModel({
      username,
      firstName: firstName || username,
      lastName: lastName || "",
      email,
      password: hashedPassword,
      dob: date || dob || null,
      gender: gender || "",
      bio: bio || "No Bio yet",
      code,
      isVerified: false
    });

    if (req.files && req.files['profilePicture']) {
      newUser.profilePicture = req.files['profilePicture'][0].filename;
    }

    await newUser.save();

    // Try sending email verification
    try {
      if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        await transporter.sendMail({
          from: `"ZapLink Verification" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: "Your Verification Code",
          html: `
            <div style="font-family: Arial; padding: 20px;">
              <h2>Welcome to ZapLink!</h2>
              <p>Your email verification code is:</p>
              <h1 style="color: #6610f2; letter-spacing: 4px;">${code}</h1>
              <p>Enter this code in the app to activate your account.</p>
            </div>
          `
        });
      }
    } catch (err) {
      console.warn("Email send failed (SMTP error):", err.message);
      console.log(`Verification code for ${email}: ${code}`);
    }

    const token = jwt.sign(
      { id: newUser._id, email: newUser.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      message: "User registered! Verification code sent.",
      token,
      code, // Returned for dev/testing ease
      user: {
        id: newUser._id,
        _id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        profilePicture: newUser.profilePicture
      }
    });

  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({ success: false, message: "Something went wrong", error: error.message });
  }
};

exports.verifyUserMail = async (req, res) => {
  try {
    const { verificationCode, verificationemail } = req.body;
    const user = await UserModel.findOne({ email: verificationemail });

    if (!user) {
      return res.status(400).json({ success: false, message: "User not found" });
    }

    if (user.isVerified) {
      const token = jwt.sign(
        { id: user._id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );
      return res.json({
        success: true,
        message: "Email already verified",
        token,
        user: { id: user._id, _id: user._id, username: user.username, email: user.email, profilePicture: user.profilePicture }
      });
    }

    if (String(verificationCode).trim() === String(user.code).trim()) {
      user.isVerified = true;
      user.code = null;
      await user.save();

      const token = jwt.sign(
        { id: user._id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        success: true,
        message: "Email verified successfully!",
        token,
        user: { id: user._id, _id: user._id, username: user.username, email: user.email, profilePicture: user.profilePicture }
      });
    } else {
      return res.status(400).json({ success: false, message: "Invalid verification code" });
    }
  } catch (err) {
    console.error("Verification Error:", err);
    return res.status(500).json({ success: false, message: "Verification failed" });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await UserModel.findOne({ email });

    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid email or password" });
    }

    if (!user.isVerified) {
      return res.status(400).json({ success: false, message: "Please verify your email before logging in" });
    }

    // Compare with bcrypt hash or plaintext fallback for legacy records
    const isMatch = await bcrypt.compare(password, user.password).catch(() => false) || (password === user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        _id: user._id,
        username: user.username,
        email: user.email,
        profilePicture: user.profilePicture,
        bio: user.bio
      },
    });

  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ success: false, message: "Login failed", error: error.message });
  }
};

exports.sendResetMail = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000;
    await user.save();

    const resetLink = `http://localhost:4200/reset-password/${rawToken}`;
    try {
      await sendResetPasswordMail(email, resetLink);
    } catch (mailErr) {
      console.warn("Reset email failed to send:", mailErr.message);
    }

    return res.status(200).json({ success: true, message: "Password reset link sent", resetLink });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.resetPassword = async (req, res) => {
  const { token, NewPassword } = req.body;
  if (!token || !NewPassword) return res.status(400).json({ message: 'Required fields missing' });

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  try {
    const getUser = await UserModel.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!getUser) {
      return res.status(404).json({ message: 'User not found or link expired' });
    }

    const salt = await bcrypt.genSalt(10);
    getUser.password = await bcrypt.hash(NewPassword, salt);
    getUser.resetPasswordToken = undefined;
    getUser.resetPasswordExpires = undefined;
    getUser.passwordChangedAt = Date.now();
    await getUser.save();

    return res.status(200).json({ message: 'Password reset successful', success: true });
  } catch (err) {
    console.log("Error:", err);
    return res.status(400).json({ message: 'Token invalid or expired' });
  }
};
