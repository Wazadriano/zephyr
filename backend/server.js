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

// ==================== SIMULATEUR ANALYTICS LOCAL ====================
// Collecteur d'evenements en memoire, destine a la page /demo-analytics.
// Objectif pedagogique : montrer que le consentement cookies est bien respecte
// sans jamais envoyer de donnees a Google / Meta / LinkedIn.
//
// Design RGPD :
//   - Ring buffer de 500 evenements, stockage en memoire uniquement
//     (perdu au redemarrage, zero persistance = zero obligation de purge)
//   - IP anonymisee en /24 (IPv4) ou /48 (IPv6) cote serveur
//   - Aucune donnee personnelle collectee (pas de nom, email, user-agent)
//   - consent_changed est capture sans consentement (preuve art. 7(1) RGPD)
//   - page_view n'est capture que si l'utilisateur a accepte la categorie analytics
var ANALYTICS_MAX_EVENTS = 500;
var analyticsEvents = [];
var serverStartedAt = new Date().toISOString();

function anonymizeIp(ip) {
  if (!ip || typeof ip !== "string") return "unknown";
  // Normalise les IPv4-mapped IPv6 (::ffff:1.2.3.4)
  var cleaned = ip.replace(/^::ffff:/i, "");
  // IPv4 -> /24
  if (cleaned.indexOf(".") !== -1) {
    var parts = cleaned.split(".");
    if (parts.length === 4) return parts[0] + "." + parts[1] + "." + parts[2] + ".0";
  }
  // IPv6 -> /48 (3 premiers groupes)
  if (cleaned.indexOf(":") !== -1) {
    var parts6 = cleaned.split(":");
    return parts6.slice(0, 3).join(":") + "::";
  }
  return "unknown";
}

function addAnalyticsEvent(evt) {
  analyticsEvents.push(evt);
  if (analyticsEvents.length > ANALYTICS_MAX_EVENTS) {
    analyticsEvents.shift();
  }
}

// Rate limit propre aux analytics (distinct du formulaire contact) :
// 60 evenements / minute / IP, largement assez pour une navigation normale.
var analyticsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: false,
  legacyHeaders: false,
  message: { success: false, error: "Trop d'evenements." },
});

// POST /api/analytics/event — collecte un evenement simule
app.post("/api/analytics/event", analyticsLimiter, function (req, res) {
  var body = req.body || {};
  var type = body.type;
  var allowedTypes = ["page_view", "consent_changed", "form_submit"];
  if (allowedTypes.indexOf(type) === -1) {
    return res.status(400).json({ success: false, error: "type invalide" });
  }

  // Sanitize le pathname : on ne garde que les pathnames raisonnables
  var page = typeof body.page === "string" ? body.page.slice(0, 200) : "";
  if (page && !/^\/[a-zA-Z0-9\-_\/]*$/.test(page)) {
    page = "/invalid";
  }

  var consent = body.consent && typeof body.consent === "object" ? {
    analytics: body.consent.analytics === true,
    marketing: body.consent.marketing === true,
  } : null;

  var evt = {
    id: crypto.randomBytes(4).toString("hex"),
    type: type,
    page: page,
    consent: consent,
    ip: anonymizeIp(req.ip),
    ts: new Date().toISOString(),
  };

  addAnalyticsEvent(evt);
  res.json({ success: true });
});

// GET /api/analytics/stats — stats agregees pour la page /demo-analytics
app.get("/api/analytics/stats", function (req, res) {
  var total = analyticsEvents.length;
  var byType = { page_view: 0, consent_changed: 0, form_submit: 0 };
  var byPage = {};
  var consentStats = {
    total_choices: 0,
    accepted_analytics: 0,
    accepted_marketing: 0,
    accepted_all: 0,
    rejected_all: 0,
  };

  analyticsEvents.forEach(function (e) {
    byType[e.type] = (byType[e.type] || 0) + 1;
    if (e.type === "page_view" && e.page) {
      byPage[e.page] = (byPage[e.page] || 0) + 1;
    }
    if (e.type === "consent_changed" && e.consent) {
      consentStats.total_choices++;
      if (e.consent.analytics) consentStats.accepted_analytics++;
      if (e.consent.marketing) consentStats.accepted_marketing++;
      if (e.consent.analytics && e.consent.marketing) consentStats.accepted_all++;
      if (!e.consent.analytics && !e.consent.marketing) consentStats.rejected_all++;
    }
  });

  // Les 20 derniers evenements, plus recents en premier
  var recent = analyticsEvents.slice(-20).reverse();

  res.json({
    total: total,
    byType: byType,
    byPage: byPage,
    consentStats: consentStats,
    recent: recent,
    serverStartedAt: serverStartedAt,
    maxBuffer: ANALYTICS_MAX_EVENTS,
  });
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
