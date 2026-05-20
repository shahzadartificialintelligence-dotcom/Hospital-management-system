require("dotenv").config();
const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");
const db = require("../firebase/config");
const { checkAuth, checkRole } = require("../middleware/auth");

const rootRef = db.ref("hospital-management");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function sendAccountEmail(to, name, role, extra = {}) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject: "Hospital Account Created",
      text: `
Dear ${name},

Your account has been created successfully.

Role: ${role}
Status: Approved

${extra.speciality ? `Speciality: ${extra.speciality}` : ""}
${extra.phone ? `Phone: ${extra.phone}` : ""}

You can now login.

Thank you.
      `
    });
  } catch (err) {
    console.error("EMAIL ERROR:", err.message);
  }
}

async function checkDuplicate(email, cnic = null, phone = null) {
  const snapshot = await rootRef.once("value");
  const data = snapshot.val() || {};

  const collections = ["admin", "doctor", "patient", "lab"];

  for (let col of collections) {
    const items = data?.[col] || {};

    for (let id in items) {
      const user = items[id];
      if (!user) continue;

      if (email && user.email === email) {
        return "Email already exists";
      }

      if (cnic && user.cnic === cnic) {
        return "CNIC already exists";
      }

      if (phone && user.phone === phone) {
        return "Phone already exists";
      }
    }
  }

  return null;
}

router.get("/pending", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const snapshot = await rootRef.child("patient").once("value");
    const data = snapshot.val() || {};

    let pending = [];

    for (let id in data) {
      const user = data[id];
      if (user?.status === "pending") {
        pending.push({ id, ...user });
      }
    }

    res.json(pending);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.get("/approved-patients", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const snapshot = await rootRef.child("patient").once("value");
    const data = snapshot.val() || {};
    const approved = Object.values(data).filter(p => p.status === "approved");
    res.json(approved);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.delete("/delete-patient/:id", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    await rootRef.child(`patient/${req.params.id}`).remove();
    res.send("Patient record deleted");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.patch("/update-patient-status", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const { patientId, status } = req.body;
    await rootRef.child(`patient/${patientId}`).update({ status });
    res.send(`Status updated to ${status}`);
  } catch (err) {
    res.status(500).send(err.message);
  }
});



router.post("/approve-patient", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const { patientId, doctorId } = req.body;

    const patientRef = rootRef.child(`patient/${patientId}`);
    const doctorRef = rootRef.child(`doctor/${doctorId}`);

    const patientSnap = await patientRef.once("value");
    const doctorSnap = await doctorRef.once("value");

    if (!patientSnap.exists()) return res.status(404).send("Patient not found");
    if (!doctorSnap.exists()) return res.status(404).send("Doctor not found");

    const patient = patientSnap.val();
    const doctor = doctorSnap.val();

    await patientRef.update({
      status: "approved",
      doctorId
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: patient.email,
      subject: "Hospital Approval Notification",
      text: `
Dear ${patient.name},

Your registration has been APPROVED.

Doctor Assigned:
Name: ${doctor.name}
Speciality: ${doctor.speciality}
Phone: ${doctor.phone}

Thank you.
      `
    });

    res.send("Patient approved & email sent");

  } catch (err) {
    res.status(500).send(err.message);
  }
});



router.post("/add-doctor", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const { name, cnic, phone, speciality, email, password } = req.body;

    const exists = await checkDuplicate(email, cnic, phone);
    if (exists) return res.status(400).send(exists);

    const hashedPassword = await bcrypt.hash(password, 10);

    const ref = rootRef.child("doctor").push();

    await ref.set({
      id: ref.key,
      name,
      cnic,
      phone,
      speciality,
      email,
      password: hashedPassword,
      role: "doctor",
      status: "approved"
    });

    await sendAccountEmail(email, name, "doctor", { speciality, phone });

    res.send("Doctor added successfully");

  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.get("/labs", checkAuth, checkRole("admin",), async (req, res) => {
  try {
    const snapshot = await rootRef.child("lab").once("value");
    const data = snapshot.val() || {};
    res.json(Object.values(data));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.get("/doctors", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const snapshot = await rootRef.child("doctor").once("value");
    const data = snapshot.val() || {};
    res.json(Object.values(data));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.delete("/delete-doctor/:id", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    await rootRef.child(`doctor/${req.params.id}`).remove();
    res.send("Doctor deleted successfully");
  } catch (err) {
    res.status(500).send(err.message);
  }
});


router.patch("/update-doctor-status", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const { doctorId, status } = req.body;
    
    if (!doctorId || !status) {
      return res.status(400).send("Missing doctorId or status");
    }

    await rootRef.child(`doctor/${doctorId}`).update({ 
      status: status 
    });

    res.send(`Doctor status successfully updated to ${status}`);
  } catch (err) {
    res.status(500).send("Server Error: " + err.message);
  }
});

router.post("/add-lab", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const { name, specialist, email, password } = req.body;

    const exists = await checkDuplicate(email);
    if (exists) return res.status(400).send(exists);

    const hashedPassword = await bcrypt.hash(password, 10);

    const ref = rootRef.child("lab").push();

    await ref.set({
      id: ref.key,
      name,
      specialist,
      email,
      password: hashedPassword,
      role: "lab",
      status: "approved"
    });

    await sendAccountEmail(email, name, "lab", { speciality: specialist });

    res.send("Lab added successfully");

  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.delete("/delete-lab/:id", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    await rootRef.child(`lab/${req.params.id}`).remove();
    res.send("Lab deleted successfully");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.patch("/update-lab-status", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const { labId, status } = req.body;
    await rootRef.child(`lab/${labId}`).update({ status });
    res.send(`Lab status updated to ${status}`);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.post("/add-admin", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const exists = await checkDuplicate(email);
    if (exists) return res.status(400).send(exists);

    const hashedPassword = await bcrypt.hash(password, 10);

    const ref = rootRef.child("admin").push();

    await ref.set({
      id: ref.key,
      name,
      email,
      password: hashedPassword,
      role: "admin",
      status: "approved"
    });

    await sendAccountEmail(email, name, "admin");

    res.send("Admin added successfully");

  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.delete("/delete-admin/:id", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    // Protect the primary system admin from being deleted via API
    if (req.params.id === "admin_1") {
      return res.status(403).send("System Admin cannot be deleted");
    }
    await rootRef.child(`admin/${req.params.id}`).remove();
    res.send("Admin removed successfully");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.get("/all-admins", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const snapshot = await rootRef.child("admin").once("value");
    const data = snapshot.val() || {};
    
    const adminArray = Object.keys(data).map(key => ({
        id: key,
        ...data[key]
    }));
    
    res.json(adminArray);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

module.exports = router;