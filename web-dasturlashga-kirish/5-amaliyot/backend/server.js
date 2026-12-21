const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const DATA_PATH = path.join(__dirname, "data.json");

app.use(cors());
app.use(express.json());

function oqi() {
  const raw = fs.readFileSync(DATA_PATH, "utf8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

function yoz(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), "utf8");
}

function validatsiyaTaom(body, qisman = false) {
  const errors = [];
  const { nom, kategoriya, narx, mavjud, rasm, teglar, tavsif } = body || {};

  if (!qisman || nom !== undefined) {
    if (typeof nom !== "string" || nom.trim().length < 2) {
      errors.push("nom kamida 2 ta belgidan iborat matn bo'lishi kerak");
    }
  }

  if (!qisman || kategoriya !== undefined) {
    const ruxsatEtilgan = ["birinchi", "ikkinchi", "ichimlik", "shirinlik"];
    if (!ruxsatEtilgan.includes(kategoriya)) {
      errors.push("kategoriya birinchi, ikkinchi, ichimlik yoki shirinlik bo'lishi kerak");
    }
  }

  if (!qisman || narx !== undefined) {
    const raqamNarx = Number(narx);
    if (!Number.isFinite(raqamNarx) || raqamNarx <= 0) {
      errors.push("narx 0 dan katta musbat son bo'lishi kerak");
    }
  }

  if (mavjud !== undefined && typeof mavjud !== "boolean") {
    errors.push("mavjud true yoki false bo'lishi kerak");
  }

  if (teglar !== undefined && !Array.isArray(teglar)) {
    errors.push("teglar massiv ko'rinishida bo'lishi kerak");
  }

  if (tavsif !== undefined && typeof tavsif !== "string") {
    errors.push("tavsif matn ko'rinishida bo'lishi kerak");
  }

  if (rasm !== undefined && typeof rasm !== "string") {
    errors.push("rasm matn ko'rinishida bo'lishi kerak");
  }

  return errors;
}

// GET /api/taomlar (?q=...)
app.get("/api/taomlar", (req, res) => {
  try {
    const q = String(req.query.q || "").trim().toLowerCase();
    let royxat = oqi();

    if (q) {
      royxat = royxat.filter((t) => {
        const nomMos = String(t.nom || "").toLowerCase().includes(q);
        const katMos = String(t.kategoriya || "").toLowerCase().includes(q);
        const tegMos = Array.isArray(t.teglar)
          && t.teglar.some((teg) => String(teg).toLowerCase().includes(q));
        return nomMos || katMos || tegMos;
      });
    }

    res.status(200).json(royxat);
  } catch (err) {
    res.status(500).json({ xato: "Ma'lumotlarni o'qishda xatolik", tafsilot: err.message });
  }
});

// GET /api/taomlar/:id
app.get("/api/taomlar/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ xato: "Noto'g'ri ID formati" });
  }

  const taom = oqi().find((x) => x.id === id);
  if (!taom) {
    return res.status(404).json({ xato: "Taom topilmadi" });
  }

  return res.status(200).json(taom);
});

// POST /api/taomlar
app.post("/api/taomlar", (req, res) => {
  const xatolar = validatsiyaTaom(req.body, false);
  if (xatolar.length > 0) {
    return res.status(400).json({ xato: xatolar.join("; ") });
  }

  const royxat = oqi();
  const maxId = royxat.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);

  const teglar = Array.isArray(req.body.teglar) && req.body.teglar.length > 0
    ? req.body.teglar.map((t) => String(t).trim()).filter(Boolean)
    : [req.body.kategoriya];

  const yangi = {
    id: maxId + 1,
    nom: req.body.nom.trim(),
    kategoriya: req.body.kategoriya,
    narx: Number(req.body.narx),
    mavjud: req.body.mavjud !== undefined ? Boolean(req.body.mavjud) : true,
    rasm: (req.body.rasm && req.body.rasm.trim()) || "rasmlar/palov.jfif",
    teglar,
    tavsif: (req.body.tavsif && req.body.tavsif.trim()) || "Xorazm dasturxoni maxsus taomi."
  };

  royxat.push(yangi);
  yoz(royxat);

  return res.status(201).json(yangi);
});

// PUT /api/taomlar/:id
app.put("/api/taomlar/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ xato: "Noto'g'ri ID formati" });
  }

  const royxat = oqi();
  const index = royxat.findIndex((x) => x.id === id);
  if (index === -1) {
    return res.status(404).json({ xato: "Taom topilmadi" });
  }

  const xatolar = validatsiyaTaom(req.body, false);
  if (xatolar.length > 0) {
    return res.status(400).json({ xato: xatolar.join("; ") });
  }

  const eski = royxat[index];
  const yangilangan = {
    id: eski.id,
    nom: req.body.nom.trim(),
    kategoriya: req.body.kategoriya,
    narx: Number(req.body.narx),
    mavjud: req.body.mavjud !== undefined ? Boolean(req.body.mavjud) : eski.mavjud,
    rasm: (req.body.rasm && req.body.rasm.trim()) || eski.rasm,
    teglar: Array.isArray(req.body.teglar)
      ? req.body.teglar.map((t) => String(t).trim()).filter(Boolean)
      : eski.teglar,
    tavsif: req.body.tavsif !== undefined ? String(req.body.tavsif).trim() : eski.tavsif
  };

  royxat[index] = yangilangan;
  yoz(royxat);

  return res.status(200).json(yangilangan);
});

// DELETE /api/taomlar/:id
app.delete("/api/taomlar/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ xato: "Noto'g'ri ID formati" });
  }

  const royxat = oqi();
  const index = royxat.findIndex((x) => x.id === id);
  if (index === -1) {
    return res.status(404).json({ xato: "Taom topilmadi" });
  }

  const ochirilgan = royxat.splice(index, 1)[0];
  yoz(royxat);

  return res.status(200).json({ xabar: "O'chirildi", ochirilgan });
});

app.listen(PORT, () => {
  console.log(`Server ishga tushdi: http://localhost:${PORT}`);
});
