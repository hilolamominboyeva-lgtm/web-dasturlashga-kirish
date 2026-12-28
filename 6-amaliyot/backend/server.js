require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

function teglarniMassivga(raw) {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  return String(raw)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function formatTaom(row) {
  return {
    id: row.id,
    nom: row.nom,
    kategoriya: row.kategoriya_kod || "ikkinchi",
    kategoriya_nomi: row.kategoriya_nomi || "",
    kategoriya_id: row.kategoriya_id,
    narx: Number(row.narx),
    mavjud: Boolean(row.mavjud),
    rasm: row.rasm || "rasmlar/palov.jfif",
    teglar: teglarniMassivga(row.teglar),
    tavsif: row.tavsif || ""
  };
}

async function kategoriyaIdTop(kod) {
  const [rows] = await db.query(
    "SELECT id FROM kategoriyalar WHERE kod = ? LIMIT 1",
    [kod]
  );
  return rows.length > 0 ? rows[0].id : null;
}

// GET /api/taomlar?q=...
app.get("/api/taomlar", async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    const pattern = `%${q}%`;

    const [rows] = await db.query(
      `SELECT t.id, t.nom, t.narx, t.mavjud, t.rasm, t.teglar, t.tavsif,
              t.kategoriya_id, k.kod AS kategoriya_kod, k.nomi AS kategoriya_nomi
       FROM taomlar t
       LEFT JOIN kategoriyalar k ON t.kategoriya_id = k.id
       WHERE (? = '' OR t.nom LIKE ? OR t.teglar LIKE ? OR k.nomi LIKE ?)
       ORDER BY t.id ASC`,
      [q, pattern, pattern, pattern]
    );

    res.status(200).json(rows.map(formatTaom));
  } catch (err) {
    console.error("GET /api/taomlar xatosi:", err);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

// GET /api/taomlar/:id
app.get("/api/taomlar/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ xato: "Noto'g'ri ID formati" });
  }

  try {
    const [rows] = await db.query(
      `SELECT t.id, t.nom, t.narx, t.mavjud, t.rasm, t.teglar, t.tavsif,
              t.kategoriya_id, k.kod AS kategoriya_kod, k.nomi AS kategoriya_nomi
       FROM taomlar t
       LEFT JOIN kategoriyalar k ON t.kategoriya_id = k.id
       WHERE t.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ xato: "Taom topilmadi" });
    }

    res.status(200).json(formatTaom(rows[0]));
  } catch (err) {
    console.error("GET /api/taomlar/:id xatosi:", err);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

// POST /api/taomlar
app.post("/api/taomlar", async (req, res) => {
  const { nom, kategoriya, narx, mavjud, rasm, teglar, tavsif } = req.body || {};
  const narxNum = Number(narx);

  if (!nom || String(nom).trim().length < 2 || !kategoriya || !Number.isFinite(narxNum) || narxNum <= 0) {
    return res.status(400).json({ xato: "nom, kategoriya va musbat narx majburiy" });
  }

  try {
    const kategoriyaId = await kategoriyaIdTop(String(kategoriya).trim());
    if (!kategoriyaId) {
      return res.status(400).json({ xato: "Noto'g'ri kategoriya kodi" });
    }

    const teglarStr = Array.isArray(teglar)
      ? teglar.map((t) => String(t).trim()).filter(Boolean).join(",")
      : String(kategoriya).trim();

    const [result] = await db.query(
      `INSERT INTO taomlar (nom, kategoriya_id, narx, mavjud, rasm, teglar, tavsif)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        String(nom).trim(),
        kategoriyaId,
        narxNum,
        mavjud !== undefined ? Boolean(mavjud) : true,
        (rasm && String(rasm).trim()) || "rasmlar/palov.jfif",
        teglarStr,
        tavsif ? String(tavsif).trim() : "Xorazm dasturxoni taomi."
      ]
    );

    const [rows] = await db.query(
      `SELECT t.id, t.nom, t.narx, t.mavjud, t.rasm, t.teglar, t.tavsif,
              t.kategoriya_id, k.kod AS kategoriya_kod, k.nomi AS kategoriya_nomi
       FROM taomlar t
       LEFT JOIN kategoriyalar k ON t.kategoriya_id = k.id
       WHERE t.id = ?`,
      [result.insertId]
    );

    res.status(201).json(formatTaom(rows[0]));
  } catch (err) {
    console.error("POST /api/taomlar xatosi:", err);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

// PUT /api/taomlar/:id
app.put("/api/taomlar/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ xato: "Noto'g'ri ID formati" });
  }

  const { nom, kategoriya, narx, mavjud, rasm, teglar, tavsif } = req.body || {};
  const narxNum = Number(narx);

  if (!nom || String(nom).trim().length < 2 || !kategoriya || !Number.isFinite(narxNum) || narxNum <= 0) {
    return res.status(400).json({ xato: "nom, kategoriya va musbat narx majburiy" });
  }

  try {
    const [existing] = await db.query("SELECT id FROM taomlar WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ xato: "Taom topilmadi" });
    }

    const kategoriyaId = await kategoriyaIdTop(String(kategoriya).trim());
    if (!kategoriyaId) {
      return res.status(400).json({ xato: "Noto'g'ri kategoriya kodi" });
    }

    const teglarStr = Array.isArray(teglar)
      ? teglar.map((t) => String(t).trim()).filter(Boolean).join(",")
      : String(kategoriya).trim();

    await db.query(
      `UPDATE taomlar
       SET nom = ?, kategoriya_id = ?, narx = ?, mavjud = ?, rasm = ?, teglar = ?, tavsif = ?
       WHERE id = ?`,
      [
        String(nom).trim(),
        kategoriyaId,
        narxNum,
        mavjud !== undefined ? Boolean(mavjud) : true,
        (rasm && String(rasm).trim()) || "rasmlar/palov.jfif",
        teglarStr,
        tavsif ? String(tavsif).trim() : "",
        id
      ]
    );

    const [rows] = await db.query(
      `SELECT t.id, t.nom, t.narx, t.mavjud, t.rasm, t.teglar, t.tavsif,
              t.kategoriya_id, k.kod AS kategoriya_kod, k.nomi AS kategoriya_nomi
       FROM taomlar t
       LEFT JOIN kategoriyalar k ON t.kategoriya_id = k.id
       WHERE t.id = ?`,
      [id]
    );

    res.status(200).json(formatTaom(rows[0]));
  } catch (err) {
    console.error("PUT /api/taomlar/:id xatosi:", err);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

// DELETE /api/taomlar/:id
app.delete("/api/taomlar/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ xato: "Noto'g'ri ID formati" });
  }

  try {
    const [result] = await db.query("DELETE FROM taomlar WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ xato: "Taom topilmadi" });
    }

    res.status(200).json({ xabar: "O'chirildi", id });
  } catch (err) {
    console.error("DELETE /api/taomlar/:id xatosi:", err);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

app.listen(PORT, () => {
  console.log(`Server ishga tushdi: http://localhost:${PORT}`);
});
