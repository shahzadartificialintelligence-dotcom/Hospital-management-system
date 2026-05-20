const express = require("express");
const router = express.Router();
const db = require("../firebase/config");
const bcrypt = require("bcryptjs");
const { checkAuth, checkRole } = require("../middleware/auth");



router.get("/profile", checkAuth, checkRole("patient"), async (req, res) => {
  try {
    const patientId = req.user.id;

    const snap = await db
      .ref(`hospital-management/patient/${patientId}`)
      .once("value");

    if (!snap.exists()) {
      return res.status(404).send("Profile not found");
    }

    res.json(snap.val());

  } catch (err) {
    res.status(500).send(err.message);
  }
});


router.post("/update-profile", checkAuth, checkRole("patient"), async (req, res) => {
  try {
    const patientId = req.user.id;

    await db
      .ref(`hospital-management/patient/${patientId}`)
      .update(req.body);

    res.send("Profile updated successfully");

  } catch (err) {
    res.status(500).send(err.message);
  }
});


router.post("/change-password", checkAuth, checkRole("patient"), async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const patientId = req.user.id;

    const snap = await db
      .ref(`hospital-management/patient/${patientId}`)
      .once("value");

    if (!snap.exists()) {
      return res.status(404).send("User not found");
    }

    const user = snap.val();

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(400).send("Current password is incorrect");
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await db
      .ref(`hospital-management/patient/${patientId}`)
      .update({ password: hashed });

    res.send("Password changed successfully");

  } catch (err) {
    res.status(500).send(err.message);
  }
});


router.get("/records", checkAuth, checkRole("patient"), async (req, res) => {
  try {
    const patientId = req.user.id;

    if (req.user.status !== "approved") {
      return res.status(403).send("Account not approved yet");
    }

    const recordSnap = await db.ref(`hospital-management/records/${patientId}`).once("value");
    const recordsData = recordSnap.val() || {};

    const presSnap = await db.ref(`hospital-management/prescriptions/${patientId}`).once("value");
    const prescriptionsData = presSnap.val() || {};
    
    const prescriptions = Object.keys(prescriptionsData).map(key => ({
      id: key,
      ...prescriptionsData[key]
    }));

    const doctorsSnap = await db.ref(`hospital-management/doctor`).once("value");
    const doctors = doctorsSnap.val() || {};

    const result = Object.keys(recordsData).map(key => {
      const record = recordsData[key];
      let matchedPres = null;

      if (record.prescriptionId) {
        matchedPres = prescriptions.find(p => p.id === record.prescriptionId);
      }

      if (!matchedPres && prescriptions.length > 0) {
        matchedPres = prescriptions.sort((a, b) => new Date(b.date) - new Date(a.date))[0];
      }

      const doctor = matchedPres ? doctors[matchedPres.doctorId] : null;

      return {
        ...record,
        recordId: key,
        disease: matchedPres?.disease || "Not added",
        description: matchedPres?.description || "Not added",
        doctorName: doctor?.name || "Not available",
        speciality: doctor?.speciality || "Not available",
        phone: doctor?.phone || "Not available",
        prescriptionDate: matchedPres?.date || null,
        testName: record.testName || record.labTest || "N/A" 
      };
    });

    result.sort((a, b) => new Date(b.date) - new Date(a.date));

    return res.json(result);

  } catch (err) {
    console.error("Records API Error:", err);
    return res.status(500).send("Server error: " + err.message);
  }
});
module.exports = router;