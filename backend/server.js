const express = require("express");
const nodemailer = require("nodemailer");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";
const CORS_ORIGIN = process.env.CORS_ORIGIN || "";
const FROM_EMAIL = process.env.FROM_EMAIL || "noreply@zephyr-studio.fr";

// Derriere Traefik (reverse proxy), necessaire pour que req.ip et le rate limiter
// voient la vraie IP client via X-Forwarded-For.
app.set("trust proxy", 1);

// Helmet — securite headers (X-Powered-By masque, etc.)
app.use(helmet({
  contentSecurityPolicy: false, // gere par Caddy (frontend) en prod
}));

// CORS minimal : meme origine par defaut (Traefik route /api/ vers ce backend),
// mais permet une origine externe si besoin (front heberge ailleurs, preview, etc.).
if (CORS_ORIGIN) {
  app.use(function (req, res, next) {
    res.setHeader("Access-Control-Allow-Origin", CORS_ORIGIN);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-CSRF-Token");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });
}

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// Rate limiting — protection contre le spam
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    error: "Trop de demandes. Reessayez dans 15 minutes.",
  },
});

// CSRF — double-submit cookie pattern
function generateCsrfToken() {
  return crypto.randomBytes(32).toString("hex");
}

// GET /api/csrf-token — genere un token CSRF
app.get("/api/csrf-token", (req, res) => {
  var token = generateCsrfToken();
  res.cookie("_csrf", token, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: 30 * 60 * 1000, // 30 min
    path: "/",
  });
  res.json({ csrfToken: token });
});

function validateCsrf(req) {
  var cookieToken = req.cookies._csrf;
  var headerToken = req.headers["x-csrf-token"];
  if (!cookieToken || !headerToken) return false;
  return crypto.timingSafeEqual(
    Buffer.from(cookieToken),
    Buffer.from(headerToken)
  );
}

// Transport SMTP — mailpit en dev, relai SMTP reel en prod, jsonTransport si SMTP_HOST vide.
var smtpHost = process.env.SMTP_HOST;
var smtpUser = process.env.SMTP_USER;
var smtpPass = process.env.SMTP_PASS;
var smtpSecure = String(process.env.SMTP_SECURE || "false").toLowerCase() === "true";

var transportConfig;
if (smtpHost) {
  transportConfig = {
    host: smtpHost,
    port: parseInt(process.env.SMTP_PORT) || 1025,
    secure: smtpSecure,
    tls: { rejectUnauthorized: NODE_ENV === "production" },
  };
  if (smtpUser && smtpPass) {
    transportConfig.auth = { user: smtpUser, pass: smtpPass };
  }
} else {
  transportConfig = { jsonTransport: true };
}

var transporter = nodemailer.createTransport(transportConfig);

// Validation cote serveur
function validateContact(body) {
  var errors = [];
  var nom = body.nom;
  var email = body.email;
  var telephone = body.telephone;
  var sujet = body.sujet;
  var message = body.message;
  var consentement = body.consentement;

  if (!nom || nom.trim().length < 2 || nom.trim().length > 100) {
    errors.push("Le nom doit contenir entre 2 et 100 caracteres.");
  }

  // Validation email amelioree (RFC 5321 basique)
  var emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!email || !emailRegex.test(email.trim())) {
    errors.push("Adresse email invalide.");
  }

  // Telephone optionnel — simple borne de longueur si fourni
  if (telephone && telephone.trim().length > 30) {
    errors.push("Numero de telephone trop long.");
  }

  // Sujet optionnel mais contraint a la liste du <select>
  var sujetsAutorises = ["", "branding", "uxui", "dev", "social", "autre"];
  if (sujet && sujetsAutorises.indexOf(sujet) === -1) {
    errors.push("Motif de demande invalide.");
  }

  if (!message || message.trim().length < 10 || message.trim().length > 2000) {
    errors.push("Le message doit contenir entre 10 et 2000 caracteres.");
  }

  if (!consentement || consentement !== "true") {
    errors.push(
      "Vous devez accepter le traitement de vos donnees pour envoyer le formulaire."
    );
  }

  return errors;
}

// Libelles humains pour le <select> "Motif de demande"
var SUJET_LABELS = {
  branding: "Branding & Strategie",
  uxui: "UX / UI Design",
  dev: "Developpement Technique",
  social: "Social Media",
  autre: "Autre",
};

// Sanitize input — protection XSS
function sanitize(str) {
  if (typeof str !== "string") return "";
  return str.replace(/[<>&"'`]/g, function (char) {
    var entities = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      '"': "&quot;",
      "'": "&#x27;",
      "`": "&#x60;",
    };
    return entities[char];
  });
}

// POST /api/contact
app.post("/api/contact", contactLimiter, async function (req, res) {
  // Validation CSRF
  if (!validateCsrf(req)) {
    return res.status(403).json({
      success: false,
      errors: ["Jeton de securite invalide. Rechargez la page et reessayez."],
    });
  }

  var errors = validateContact(req.body);

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors: errors });
  }

  var nom = sanitize(req.body.nom.trim());
  var email = sanitize(req.body.email.trim());
  var message = sanitize(req.body.message.trim());
  var telephone = req.body.telephone ? sanitize(req.body.telephone.trim()) : "";
  var sujetKey = req.body.sujet || "";
  var sujetLabel = SUJET_LABELS[sujetKey] || "Non precise";

  // Verifier longueur post-sanitization
  if (nom.length > 500 || email.length > 500 || message.length > 10000 || telephone.length > 200) {
    return res.status(400).json({
      success: false,
      errors: ["Donnees invalides apres traitement."],
    });
  }

  try {
    var info = await transporter.sendMail({
      from: '"Zephyr Studio - Formulaire" <' + FROM_EMAIL + '>',
      to: process.env.CONTACT_EMAIL || "contact@zephyr-studio.fr",
      replyTo: email,
      subject: "Demande de renseignements [" + sujetLabel + "] — " + nom,
      text: [
        "Nom : " + nom,
        "Email : " + email,
        "Telephone : " + (telephone || "non renseigne"),
        "Motif : " + sujetLabel,
        "",
        "Message :",
        message,
        "",
        "---",
        "Consentement RGPD : Oui (date: " + new Date().toISOString() + ")",
        "IP : " + req.ip,
      ].join("\n"),
      html: [
        "<h2>Nouvelle demande de renseignements</h2>",
        "<p><strong>Nom :</strong> " + nom + "</p>",
        "<p><strong>Email :</strong> " + email + "</p>",
        "<p><strong>Telephone :</strong> " + (telephone || "<em>non renseigne</em>") + "</p>",
        "<p><strong>Motif :</strong> " + sujetLabel + "</p>",
        "<p><strong>Message :</strong></p>",
        "<p>" + message.replace(/\n/g, "<br>") + "</p>",
        "<hr>",
        "<p><small>Consentement RGPD : Oui — " + new Date().toISOString() + "</small></p>",
      ].join("\n"),
    });

    if (!smtpHost && info.message) {
      console.log("[DEV] Email simule :");
      console.log(JSON.parse(info.message));
    }

    res.json({
      success: true,
      message:
        "Votre demande a bien ete envoyee. Nous reviendrons vers vous sous 48h.",
    });
  } catch (err) {
    console.error("Erreur envoi email:", err);
    res.status(500).json({
      success: false,
      errors: ["Erreur serveur. Veuillez reessayer plus tard."],
    });
  }
});

// Health check
app.get("/api/health", function (req, res) {
  res.json({ status: "ok" });
});

app.listen(PORT, function () {
  console.log("Zephyr Studio API — port " + PORT + " (" + NODE_ENV + ")");
  if (smtpHost) {
    console.log(
      "SMTP: " + smtpHost + ":" + (process.env.SMTP_PORT || 1025) +
      " secure=" + smtpSecure +
      " auth=" + (smtpUser ? "yes" : "no")
    );
  } else {
    console.log("SMTP: mode dev (jsonTransport)");
  }
  console.log("FROM: " + FROM_EMAIL);
  console.log("TO:   " + (process.env.CONTACT_EMAIL || "contact@zephyr-studio.fr"));
});
