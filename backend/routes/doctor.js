const express = require("express");
const router = express.Router();
const db = require("../firebase/config");
const { checkAuth, checkRole } = require("../middleware/auth");


router.put("/update-profile", checkAuth, checkRole("doctor"), async (req, res) => {
  try {
    const { name, phone, speciality } = req.body;
    const doctorId = req.user.id;

    await db.ref(`hospital-management/doctor/${doctorId}`).update({
      name,
      phone,
      speciality
    });

    res.json({ success: true, message: "Profile updated successfully" });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

const bcrypt = require("bcrypt"); 

router.patch("/change-password", checkAuth, checkRole("doctor"), async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const doctorId = req.user.id;

    const snapshot = await db.ref(`hospital-management/doctor/${doctorId}`).once("value");
    const doctor = snapshot.val();

    if (!doctor || !doctor.password) {
      return res.status(404).send("Doctor not found");
    }

    const isMatch = await bcrypt.compare(oldPassword, doctor.password);

    if (!isMatch) {
      return res.status(400).send("Current password is incorrect");
    }

    const salt = await bcrypt.genSalt(10);
    const hashedNewPassword = await bcrypt.hash(newPassword, salt);

    await db.ref(`hospital-management/doctor/${doctorId}`).update({
      password: hashedNewPassword
    });

    res.send("Password updated successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error: " + err.message);
  }
});

router.get("/patients", checkAuth, checkRole("doctor"), async (req, res) => {
  try {
    const doctorId = req.user.id;

    const snapshot = await db.ref("hospital-management/patient").once("value");
    const data = snapshot.val() || {};

    let patients = [];

    for (let id in data) {
      const p = data[id];

      if (p.status === "approved" && p.doctorId === doctorId) {
        patients.push({
          id: p.id,
          name: p.name,
          disease: p.disease,
          healthId: p.healthId
        });
      }
    }

    res.json(patients);

  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.get("/patient/:id", checkAuth, checkRole("doctor"), async (req, res) => {
  try {
    const patientId = req.params.id;

    const snap = await db.ref(`hospital-management/patient/${patientId}`).once("value");
    if (!snap.exists()) return res.status(404).send("Patient not found");
    const p = snap.val();


    const presSnap = await db.ref(`hospital-management/prescriptions/${patientId}`).once("value");
    const presData = presSnap.val() || {};
    let prescriptions = Object.keys(presData).map(key => ({ ...presData[key], id: key }));

    const labSnap = await db.ref(`hospital-management/records/${patientId}`).once("value");
    const labData = labSnap.val() || {};
    let labReports = Object.keys(labData).map(key => ({ ...labData[key], recordId: key }));

    res.json({
      id: p.id,
      name: p.name,
      fatherName: p.fatherName,
      cnic: p.cnic,
      phone: p.phone,
      age: p.age,
      gender: p.gender,
      disease: p.disease,
      prescriptions: prescriptions, 
      labReports: labReports
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
});


router.get("/lab", checkAuth, checkRole("doctor"), async (req, res) => {
  try {
    const snapshot = await db.ref("hospital-management/lab").once("value");
    const data = snapshot.val() || {};

    const labs = Object.keys(data).map(key => ({
      id: key,
      ...data[key]
    }));

    res.json(labs);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.post("/add-prescription", checkAuth, checkRole("doctor"), async (req, res) => {
  try {
    const {
      patientId,
      doctorId,
      doctorName,
      disease,
      description,
      test
    } = req.body;

    const ref = db.ref(`hospital-management/prescriptions/${patientId}`).push();

    await ref.set({
      id: ref.key,
      patientId: patientId,          
      doctorId,
      doctorName,
      disease,
      description,
      test: test || null,
      date: new Date().toISOString()
    });

    await db.ref(`hospital-management/patient/${patientId}`).update({
      disease: disease || null
    });

    res.json({ success: true, message: "Prescription saved" });

  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
});

module.exports = router;