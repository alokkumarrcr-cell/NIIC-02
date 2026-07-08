import "dotenv/config";
import bcrypt from "bcryptjs";
import cors from "cors";
import express from "express";
import jwt from "jsonwebtoken";
import multer from "multer";
import { MongoClient, ObjectId } from "mongodb";

const app = express();
const upload = multer({ dest: "uploads/" });
const port = Number(process.env.PORT || 5000);
const jwtSecret = process.env.JWT_SECRET || "dev-secret";
const mongo = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/niic");

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static("uploads"));

await mongo.connect();
const db = mongo.db();
const settings = db.collection("settings");
const projects = db.collection("projects");
const team = db.collection("team");
const users = db.collection("users");

async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL || "admin@navodaya.edu";
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "niic2026";
  const existing = await users.findOne({ $or: [{ email }, { username }] });
  if (!existing) {
    await users.insertOne({ email, username, passwordHash: await bcrypt.hash(password, 10), role: "admin" });
  }
}

function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

app.post("/api/login", async (req, res) => {
  const login = req.body.username || req.body.email;
  const user = await users.findOne({ $or: [{ username: login }, { email: login }] });
  const valid = user && await bcrypt.compare(req.body.password || "", user.passwordHash);
  if (!valid) return res.status(401).json({ error: "Invalid credentials" });
  res.json({ token: jwt.sign({ id: user._id, role: user.role }, jwtSecret, { expiresIn: "8h" }) });
});

app.get("/api/content", async (_req, res) => {
  res.json({
    settings: await settings.findOne({ key: "site" }),
    projects: await projects.find().sort({ createdAt: -1 }).toArray(),
    team: await team.find().sort({ createdAt: -1 }).toArray()
  });
});

app.put("/api/settings", requireAdmin, async (req, res) => {
  await settings.updateOne({ key: "site" }, { $set: { key: "site", ...req.body, updatedAt: new Date() } }, { upsert: true });
  res.json({ ok: true });
});

app.post("/api/logo", requireAdmin, upload.single("logo"), async (req, res) => {
  await settings.updateOne({ key: "site" }, { $set: { logoUrl: `/uploads/${req.file.filename}`, updatedAt: new Date() } }, { upsert: true });
  res.json({ logoUrl: `/uploads/${req.file.filename}` });
});

app.post("/api/projects", requireAdmin, async (req, res) => {
  const result = await projects.insertOne({ ...req.body, createdAt: new Date() });
  res.status(201).json({ _id: result.insertedId, ...req.body });
});

app.put("/api/projects/:id", requireAdmin, async (req, res) => {
  await projects.updateOne({ _id: new ObjectId(req.params.id) }, { $set: { ...req.body, updatedAt: new Date() } });
  res.json({ ok: true });
});

app.delete("/api/projects/:id", requireAdmin, async (req, res) => {
  await projects.deleteOne({ _id: new ObjectId(req.params.id) });
  res.json({ ok: true });
});
app.get("/", (req, res) => {
  res.send("NIIC Backend is running successfully!");
});

await ensureAdmin();

app.listen(port, () => {
  console.log(`NIIC API running on http://127.0.0.1:${port}`);
});

app.post("/api/team", requireAdmin, async (req, res) => {
  const result = await team.insertOne({ ...req.body, createdAt: new Date() });
  res.status(201).json({ _id: result.insertedId, ...req.body });
});

app.delete("/api/team/:id", requireAdmin, async (req, res) => {
  await team.deleteOne({ _id: new ObjectId(req.params.id) });
  res.json({ ok: true });
});

await ensureAdmin();
app.listen(port, () => console.log(`NIIC API running on http://127.0.0.1:${port}`));
