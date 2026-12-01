// import { Router } from "express";
// import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken";
// import User from "../models/User.js";
// import auth from "../middleware/auth.js";
// const router = Router();
// const tokenFor = user =>
//   jwt.sign(
//     { id: User._id },
//     process.env.JWT_SECRET,
//     { expiresIn: "7d" }
//   );
// router.post("/register", async (req, res, next) => {
//   try {
//     const { name, email, password } = req.body;
//     if (!name || !email || !password || password.length < 6) return res.status(400).json({ message: "Name, valid email and password (minimum 6 characters) are required." });
//     if (await User.findOne({ email })) return res.status(409).json({ message: "Email already registered." });
//     const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
//     res.status(201).json({ token: tokenFor(user), user: { id: user._id, name: user.name, email: user.email } });
//   } catch (e) { next(e); }
// });
// router.post("/login", async (req, res, next) => {
//   try {
//     const user = await User.findOne({ email: req.body.email });
//     if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) return res.status(401).json({ message: "Invalid email or password." });
//     res.json({ token: tokenFor(user), user: { id: user._id, name: user.name, email: user.email } });
//   } catch (e) { next(e); }
// });
// router.get("/me", auth, async (req, res, next) => {
//   try { const user = await User.findById(req.user.id).select("name email"); res.json(user); } catch (e) { next(e); }
// });
// export default router;



import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import auth from "../middleware/auth.js";

const router = Router();

// Generate JWT Token
const tokenFor = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// SIGNUP
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({
        message: "Name, valid email and password (minimum 6 characters) are required."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword
    });

    res.status(201).json({
      token: tokenFor(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    next(error);
  }
});

// LOGIN
router.post("/login", async (req, res, next) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    res.json({
      token: tokenFor(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    next(error);
  }
});

// GET LOGGED-IN USER
router.get("/me", auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("name email");

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    res.json(user);

  } catch (error) {
    next(error);
  }
});

export default router;
