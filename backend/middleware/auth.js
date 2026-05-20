const db = require("../firebase/config");

const rootRef = db.ref("hospital-management");

const checkAuth = async (req, res, next) => {
  try {
    const userid = req.headers.userid;
    const role = req.headers.role;

    if (!userid || !role) {
      return res.status(401).send("Unauthorized");
    }

    const snapshot = await rootRef.child(`${role}/${userid}`).once("value");

    if (!snapshot.exists()) {
      return res.status(401).send("User not found");
    }

    req.user = snapshot.val();
    req.user.id = userid;
    req.user.role = role;

    next();

  } catch (err) {
    res.status(500).send(err.message);
  }
};

const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).send("Access denied");
    }
    next();
  };
};

module.exports = { checkAuth, checkRole };