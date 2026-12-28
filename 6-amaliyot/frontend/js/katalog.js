document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "http://localhost:3000/api/taomlar";

  const konteyner = document.getElementById("katalog-konteyner");
  const qidiruvInput = document.getElementById("qidiruv-input");
  const kategoriyaSelect = document.getElementById("kategoriya-select");
  const saralashSelect = document.getElementById("saralash-select");
  const faqatMavjudCheckbox = document.getElementById("faqat-mavjud");
  const natijaSoniEl = document.getElementById("natija-soni");
  const boshXabarEl = document.getElementById("bosh-xabar");

  const yangiForma = document.getElementById("yangi-taom-forma");
  const formaXabarEl = document.getElementById("forma-xabar");

  const statJamiEl = document.getElementById("stat-jami");
  const statOrtachaEl = document.getElementById("stat-ortacha");
  const statEngQimmatEl = document.getElementById("stat-eng-qimmat");

  const modalBackdrop = document.getElementById("taom-modal");
  const modalYopishBtn = document.getElementById("modal-yopish");
  const modalRasm = document.getElementById("modal-rasm");
  const modalNom = document.getElementById("modal-nom");
  const modalKategoriya = document.getElementById("modal-kategoriya");
  const modalNarx = document.getElementById("modal-narx");
  const modalHolat = document.getElementById("modal-holat");
  const modalTavsif = document.getElementById("modal-tavsif");
  const modalTeglar = document.getElementById("modal-teglar");
  const modalSavatBtn = document.getElementById("modal-savat-btn");

  if (!konteyner) return;

  let taomlar = [];
  let aktivModalTaomId = null;

  function narxFormatla(summa) {
    return `${Number(summa || 0).toLocaleString("uz-UZ")} so'm`;
  }

  function statistikaniChiqar(royxat) {
    const jami = royxat.length;
    const ortacha = jami
      ? Math.round(royxat.reduce((s, t) => s + Number(t.narx || 0), 0) / jami)
      : 0;
    const engQimmat = jami
      ? [...royxat].sort((a, b) => Number(b.narx) - Number(a.narx))[0]
      : null;

    if (statJamiEl) statJamiEl.textContent = String(jami);
    if (statOrtachaEl) statOrtachaEl.textContent = narxFormatla(ortacha);
    if (statEngQimmatEl) {
      statEngQimmatEl.textContent = engQimmat
        ? `${engQimmat.nom} (${narxFormatla(engQimmat.narx)})`
        : "—";
    }
  }

  function kategoriyaMatni(taom) {
    if (taom.kategoriya_nomi) return taom.kategoriya_nomi;
    const lugat = {
      birinchi: "Birinchi taomlar",
      ikkinchi: "Ikkinchi taomlar",
      ichimlik: "Ichimliklar",
      shirinlik: "Shirinliklar"
    };
    return lugat[taom.kategoriya] || taom.kategoriya;
  }

  function kartaYaratish(taom) {
    const karta = document.createElement("article");
    karta.className = "karta taom-karta";
    karta.dataset.id = String(taom.id);

    const rasm = document.createElement("img");
    rasm.src = taom.rasm || "rasmlar/palov.jfif";
    rasm.alt = taom.nom;
    rasm.className = "taom-rasm";

    const body = document.createElement("div");
    body.className = "taom-body";

    const sarlavha = document.createElement("h3");
    sarlavha.textContent = taom.nom;

    const katBadge = document.createElement("span");
    katBadge.className = "taom-kategoriya";
    katBadge.textContent = kategoriyaMatni(taom);

    const tavsif = document.createElement("p");
    tavsif.className = "taom-tavsif";
    tavsif.textContent = taom.tavsif || "";

    const teglarWrap = document.createElement("div");
    teglarWrap.className = "teglar";
    (taom.teglar || []).forEach((teg) => {
      const span = document.createElement("span");
      span.className = "teg";
      span.textContent = `#${teg}`;
      teglarWrap.append(span);
    });

    const narx = document.createElement("p");
    narx.className = "narx";
    narx.textContent = narxFormatla(taom.narx);

    const holat = document.createElement("p");
    holat.className = taom.mavjud ? "holat mavjud" : "holat tugagan";
    holat.textContent = taom.mavjud ? "Mavjud" : "Bugun tugagan";

    const amallar = document.createElement("div");
    amallar.className = "karta-amallar";

    const batafsilBtn = document.createElement("button");
    batafsilBtn.type = "button";
    batafsilBtn.className = "btn btn-ikkinchi";
    batafsilBtn.dataset.action = "batafsil";
    batafsilBtn.dataset.id = String(taom.id);
    batafsilBtn.textContent = "Batafsil";

    const savatBtn = document.createElement("button");
    savatBtn.type = "button";
    savatBtn.className = "btn btn-asosiy";
    savatBtn.dataset.action = "savat";
    savatBtn.dataset.id = String(taom.id);
    savatBtn.disabled = !taom.mavjud;
    const bor = window.UIKomponentlar ? window.UIKomponentlar.savatdaBormi(taom.id) : false;
    savatBtn.textContent = !taom.mavjud ? "Mavjud emas" : bor ? "Savatda bor ✓" : "Savatga";

    const ochirishBtn = document.createElement("button");
    ochirishBtn.type = "button";
    ochirishBtn.className = "btn btn-ikkinchi";
    ochirishBtn.dataset.action = "ochirish";
    ochirishBtn.dataset.id = String(taom.id);
    ochirishBtn.textContent = "O'chirish";

    amallar.append(batafsilBtn, savatBtn, ochirishBtn);
    body.append(sarlavha, katBadge, tavsif, teglarWrap, narx, holat, amallar);
    karta.append(rasm, body);
    return karta;
  }

  function saralashRoyxati(royxat, tartib) {
    const nusxa = [...royxat];
    switch (tartib) {
      case "narx-osish":
        return nusxa.sort((a, b) => Number(a.narx) - Number(b.narx));
      case "narx-kamayish":
        return nusxa.sort((a, b) => Number(b.narx) - Number(a.narx));
      case "nom-az":
        return nusxa.sort((a, b) => a.nom.localeCompare(b.nom, "uz"));
      case "nom-za":
        return nusxa.sort((a, b) => b.nom.localeCompare(a.nom, "uz")).reverse();
      default:
        return nusxa;
    }
  }

  function chiqar(royxat) {
    konteyner.innerHTML = "";
    if (natijaSoniEl) natijaSoniEl.textContent = String(royxat.length);

    if (royxat.length === 0) {
      if (boshXabarEl) {
        boshXabarEl.textContent = "Hech narsa topilmadi";
        boshXabarEl.hidden = false;
      }
      return;
    }

    if (boshXabarEl) {
      boshXabarEl.textContent = "";
      boshXabarEl.hidden = true;
    }

    const fragment = document.createDocumentFragment();
    royxat.forEach((t) => fragment.append(kartaYaratish(t)));
    konteyner.append(fragment);
  }

  function yangila() {
    const soz = (qidiruvInput?.value || "").trim().toLowerCase();
    const kat = kategoriyaSelect?.value || "barchasi";
    const tartib = saralashSelect?.value || "standart";
    const faqatMavjud = Boolean(faqatMavjudCheckbox?.checked);

    const filtrlangan = taomlar.filter((t) => {
      const qMos = !soz
        || t.nom.toLowerCase().includes(soz)
        || (t.teglar || []).some((teg) => teg.toLowerCase().includes(soz));
      const katMos = kat === "barchasi" || t.kategoriya === kat;
      const mavjudMos = !faqatMavjud || t.mavjud === true;
      return qMos && katMos && mavjudMos;
    });

    chiqar(saralashRoyxati(filtrlangan, tartib));
  }

  async function apiDanYuklash() {
    if (boshXabarEl) {
      boshXabarEl.textContent = "Serverdan yuklanmoqda...";
      boshXabarEl.hidden = false;
    }

    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      taomlar = await res.json();
      statistikaniChiqar(taomlar);
      yangila();
    } catch {
      taomlar = [];
      statistikaniChiqar([]);
      konteyner.innerHTML = "";
      if (natijaSoniEl) natijaSoniEl.textContent = "0";
      if (boshXabarEl) {
        boshXabarEl.textContent =
          "Backend API (http://localhost:3000) bilan ulanib bo'lmadi. Lokal himoyada MySQL va node server.js ni ishga tushiring.";
        boshXabarEl.hidden = false;
      }
    }
  }

  async function taomniOchirish(id) {
    if (!window.confirm("Ushbu taomni o'chirishni xohlaysizmi?")) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.xato || "O'chirishda xatolik");
        return;
      }
      await apiDanYuklash();
    } catch {
      alert("Server bilan aloqa uzildi.");
    }
  }

  function modalOchish(id) {
    const t = taomlar.find((x) => x.id === Number(id));
    if (!t || !modalBackdrop) return;
    aktivModalTaomId = t.id;
    modalRasm.src = t.rasm || "rasmlar/palov.jfif";
    modalRasm.alt = t.nom;
    modalNom.textContent = t.nom;
    modalKategoriya.textContent = kategoriyaMatni(t);
    modalNarx.textContent = narxFormatla(t.narx);
    modalHolat.textContent = t.mavjud ? "Mavjud" : "Vaqtincha mavjud emas";
    modalTavsif.textContent = t.tavsif || "";
    modalTeglar.innerHTML = "";
    (t.teglar || []).forEach((teg) => {
      const span = document.createElement("span");
      span.className = "teg";
      span.textContent = `#${teg}`;
      modalTeglar.append(span);
    });
    if (modalSavatBtn) {
      modalSavatBtn.disabled = !t.mavjud;
      const bor = window.UIKomponentlar ? window.UIKomponentlar.savatdaBormi(t.id) : false;
      modalSavatBtn.textContent = !t.mavjud ? "Mavjud emas" : bor ? "Savatdan olib tashlash" : "Savatga qo'shish";
    }
    modalBackdrop.classList.add("ochiq");
    modalBackdrop.setAttribute("aria-hidden", "false");
  }

  function modalYopish() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("ochiq");
    modalBackdrop.setAttribute("aria-hidden", "true");
    aktivModalTaomId = null;
  }

  konteyner.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.action === "batafsil") modalOchish(id);
    else if (btn.dataset.action === "savat" && window.UIKomponentlar) {
      window.UIKomponentlar.savatniOzgar(id);
      yangila();
    } else if (btn.dataset.action === "ochirish") {
      await taomniOchirish(id);
    }
  });

  yangiForma?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nom = document.getElementById("yangi-nom").value.trim();
    const kategoriya = document.getElementById("yangi-kategoriya").value;
    const narx = Number(document.getElementById("yangi-narx").value);
    const tavsif = document.getElementById("yangi-tavsif").value.trim();

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nom, kategoriya, narx, mavjud: true, tavsif })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (formaXabarEl) {
          formaXabarEl.textContent = `Xato (${res.status}): ${data.xato || "Ma'lumot noto'g'ri"}`;
          formaXabarEl.style.color = "var(--xato)";
        }
        return;
      }
      yangiForma.reset();
      if (formaXabarEl) {
        formaXabarEl.textContent = `"${data.nom}" bazaga qo'shildi.`;
        formaXabarEl.style.color = "var(--muvaffaqiyat)";
      }
      await apiDanYuklash();
    } catch {
      if (formaXabarEl) {
        formaXabarEl.textContent = "Server bilan aloqa yo'q.";
        formaXabarEl.style.color = "var(--xato)";
      }
    }
  });

  modalYopishBtn?.addEventListener("click", modalYopish);
  modalBackdrop?.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) modalYopish();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop?.classList.contains("ochiq")) modalYopish();
  });
  modalSavatBtn?.addEventListener("click", () => {
    if (aktivModalTaomId !== null && window.UIKomponentlar) {
      window.UIKomponentlar.savatniOzgar(aktivModalTaomId);
      modalOchish(aktivModalTaomId);
      yangila();
    }
  });

  qidiruvInput?.addEventListener("input", yangila);
  kategoriyaSelect?.addEventListener("change", yangila);
  saralashSelect?.addEventListener("change", yangila);
  faqatMavjudCheckbox?.addEventListener("change", yangila);

  apiDanYuklash();
});
