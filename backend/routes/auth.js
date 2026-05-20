const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const db = require("../firebase/config");

const rootRef = db.ref("hospital-management");

router.post("/register", async (req, res) => {
  try {
    const {
      name,
      fatherName,
      cnic,
      phone,
      age,
      gender,
      address,
      disease,
      email,
      password,
      role,
      healthId   
    } = req.body;

    const userRole = role || "patient";

    const snapshot = await rootRef.child(userRole).once("value");
    const users = snapshot.val() || {};

    for (let id in users) {
      if (
        users[id].email === email ||
        users[id].cnic === cnic ||
        users[id].healthId === healthId  
      ) {
        return res.status(400).send("User already exists");
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUserRef = rootRef.child(`${userRole}`).push();

    await newUserRef.set({
      id: newUserRef.key,
      name,
      fatherName,
      cnic,
      phone,
      age,
      gender,
      address,
      disease,
      email,
      healthId, 

      password: hashedPassword,

      role: userRole,
      status: "pending"
    });

    res.send("Registered successfully, wait for admin approval");

  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const snapshot = await rootRef.once("value");
    const data = snapshot.val() || {};

    let foundUser = null;

    for (let role in data) {
      for (let id in data[role]) {
        const user = data[role][id];

        if (user.email === email) {
          foundUser = user;
          break;
        }
      }
      if (foundUser) break;
    }

    if (!foundUser) {
      return res.status(400).json({ message: "Invalid credentials" });
    }


    let isMatch = false;

    if (foundUser.password.startsWith("$2a$") || foundUser.password.startsWith("$2b$")) {
      isMatch = await bcrypt.compare(password, foundUser.password);
    } else {
      isMatch = password === foundUser.password;
    }

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (foundUser.status !== "approved") {
      return res.status(403).json({ message: "Wait for admin approval" });
    }

    res.json({
      message: "Login successful",
      user: foundUser
    });

  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.post("/forgot-password", async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    const snapshot = await rootRef.once("value");
    const data = snapshot.val() || {};

    let userPath = null;

    for (let role in data) {
      for (let id in data[role]) {
        if (data[role][id].email === email) {
          userPath = `${role}/${id}`;
          break;
        }
      }
      if (userPath) break;
    }

    if (!userPath) {
      return res.status(404).json({ message: "Email not found in our database" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await rootRef.child(userPath).update({
      password: hashedPassword
    });

    res.json({ success: true, message: "Password updated successfully!" });

  } catch (err) {
    res.status(500).send(err.message);
  }
});

module.exports = router;