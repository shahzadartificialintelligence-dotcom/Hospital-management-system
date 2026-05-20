require("dotenv").config();
const nodemailer = require("nodemailer");
const express = require("express");
const router = express.Router();
const db = require("../firebase/config");
const { checkAuth, checkRole } = require("../middleware/auth");


const bcrypt = require("bcrypt");

router.put("/update-profile", checkAuth, checkRole("lab"), async (req, res) => {
  try {
    const { name, phone } = req.body;
    const labId = req.user.id;

    await db.ref(`hospital-management/lab/${labId}`).update({
      name,
      phone
    });

    res.json({ success: true, message: "Profile updated successfully" });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.patch("/change-password", checkAuth, checkRole("lab"), async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const labId = req.user.id;

    const isMatch = await bcrypt.compare(oldPassword, req.user.password);

    if (!isMatch) {
      return res.status(400).send("Current password is incorrect");
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPass = await bcrypt.hash(newPassword, salt);

    await db.ref(`hospital-management/lab/${labId}`).update({
      password: hashedPass
    });

    res.send("Password updated successfully");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.get("/tests", checkAuth, checkRole("lab"), async (req, res) => {
  try {
    const labId = req.user.id;
    const prescriptionsSnap = await db.ref("hospital-management/prescriptions").once("value");
    const patientsSnap = await db.ref("hospital-management/patient").once("value");
    
    const prescriptions = prescriptionsSnap.val() || {};
    const patients = patientsSnap.val() || {};
    
    let assignedTests = [];

    Object.keys(prescriptions).forEach(pId => {
      const patientPrescriptions = prescriptions[pId];
      
      Object.keys(patientPrescriptions).forEach(presId => {
        const p = patientPrescriptions[presId];
        
        if (p.test && p.test.labId === labId) {
          const patientInfo = patients[pId] || {};
          assignedTests.push({
            prescriptionId: presId,
            patientId: pId,
            patientName: patientInfo.name || "Unknown",
            healthId: patientInfo.healthId || "N/A",
            doctorName: p.doctorName || "Unknown Doctor",
            testName: p.test.testName,
            testDesc: p.test.testDesc,
            labTest: p.test.labTest || "pending",
            date: p.date 
          });
        }
      });
    });

    assignedTests.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(assignedTests);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.post("/upload-report", checkAuth, checkRole("lab"), async (req, res) => {
  try {
    const { patientId, prescriptionId, labName, reportText, fileBase64, fileType } = req.body;

    if (!patientId) {
      return res.status(400).send("patientId is required");
    }

    const ref = db.ref(`hospital-management/records/${patientId}`).push();

    await ref.set({
      type: "lab-report",
      patientId: patientId,                    
      labName: labName || "Unknown Lab",
      reportText: reportText || "",
      fileBase64: fileBase64 || null,
      fileType: fileType || null,
      date: new Date().toISOString(),
      prescriptionId: prescriptionId || null
    });

    console.log(`✅ Lab report saved with patientId: ${patientId}`);

    return res.json({
      success: true,
      message: "Report uploaded successfully",
      recordId: ref.key
    });

  } catch (err) {
    console.error("Upload Report Error:", err);
    res.status(500).send(err.message);
  }
});

router.post("/update-status", checkAuth, checkRole("lab"), async (req, res) => {
    try {
        const { patientId, labId, prescriptionId } = req.body;

        if (!prescriptionId || !patientId) {
            return res.status(400).send("Patient and Prescription IDs are required");
        }

        const testRef = db.ref(`hospital-management/prescriptions/${patientId}/${prescriptionId}/test`);
        
        const snap = await testRef.once("value");
        if (!snap.exists()) {
            return res.status(404).send("Test record not found in prescription");
        }

        const testData = snap.val();

        if (testData.labId !== labId) {
            return res.status(403).send("Unauthorized: This test is assigned to a different lab");
        }

        await testRef.update({
            labTest: "completed"
        });

        res.json({
            success: true,
            message: "Lab test status updated to completed"
        });

    } catch (err) {
        console.error("Status Update Error:", err);
        res.status(500).send(err.message);
    }
});

router.post("/send-email", checkAuth, checkRole("lab"), async (req, res) => {
  try {
    const { patientId } = req.body;

    const patientSnap = await db
      .ref(`hospital-management/patient/${patientId}`)
      .once("value");

    const patient = patientSnap.val();

    if (!patient?.email) {
      return res.status(404).send("Patient email not found");
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.sendMail({
      from: `"Hospital System" <${process.env.EMAIL_USER}>`,
      to: patient.email,
      subject: "Your Lab Report is Uploaded",
      text: `Hello ${patient.name},

Your lab report has been uploaded successfully.

Please login to your portal to view it.

Thank you.`
    });

    res.json({ success: true, message: "Email sent successfully" });

  } catch (err) {
    res.status(500).send(err.message);
  }
});


router.get("/", checkAuth, async (req, res) => {
  try {
    if (req.user.role !== "doctor" && req.user.role !== "admin") {
      return res.status(403).send("Access denied");
    }

    const snapshot = await db.ref("hospital-management/lab").once("value");

    if (!snapshot.exists()) {
      return res.json([]);
    }

    const data = snapshot.val();

    let labs = [];

    for (let id in data) {
      const lab = data[id];

      if (lab && lab.status === "approved") {
        labs.push({
          id: id,
          name: lab.name
        });
      }
    }

    res.json(labs);

  } catch (err) {
    console.log("LAB FETCH ERROR:", err);
    res.status(500).send(err.message);
  }
});
module.exports = router;