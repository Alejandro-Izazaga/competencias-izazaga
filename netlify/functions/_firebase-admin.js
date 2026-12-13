const admin = require("firebase-admin");

function construirCredencial() {
  // Opción robusta: pegaste el .json completo en una sola variable.
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  }
  // Opción anterior, por si se usan las 3 variables sueltas.
  return {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n")
  };
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(construirCredencial())
  });
}

module.exports = admin;
