document.addEventListener("DOMContentLoaded", () => {
  const forma = document.getElementById("api-qidiruv-forma");
  const input = document.getElementById("davlat-input");
  const tugma = document.getElementById("api-qidiruv-btn");
  const holatEl = document.getElementById("api-holat");
  const natijaEl = document.getElementById("api-natija");
  if (!forma || !input || !tugma || !holatEl || !natijaEl) return;

  function chiqar(davlatlar) {
    natijaEl.innerHTML = "";
    const fragment = document.createDocumentFragment();

    davlatlar.slice(0, 9).forEach((d) => {
      const karta = document.createElement("article");
      karta.className = "karta";

      const bayroq = document.createElement("img");
      bayroq.src = d.flags?.png || d.flags?.svg || "";
      bayroq.alt = d.name?.common || "Bayroq";
      bayroq.className = "taom-rasm";

      const body = document.createElement("div");
      body.className = "taom-body";

      const nom = document.createElement("h3");
      nom.textContent = d.name?.common || "Noma'lum";

      const poytaxt = document.createElement("p");
      poytaxt.textContent = `Poytaxt: ${(d.capital && d.capital[0]) || "Yo'q"}`;

      const mintaqa = document.createElement("p");
      mintaqa.textContent = `Mintaqa: ${d.region || "-"}`;

      const aholi = document.createElement("p");
      aholi.textContent = `Aholi: ${Number(d.population || 0).toLocaleString("uz-UZ")}`;

      body.append(nom, poytaxt, mintaqa, aholi);
      karta.append(bayroq, body);
      fragment.append(karta);
    });

    natijaEl.append(fragment);
  }

  async function qidir(nom) {
    holatEl.textContent = "Yuklanmoqda...";
    holatEl.style.color = "";
    tugma.disabled = true;
    natijaEl.innerHTML = "";

    try {
      const res = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(nom)}`);
      if (!res.ok) {
        throw new Error(res.status === 404 ? "Davlat topilmadi" : `HTTP ${res.status}`);
      }
      const data = await res.json();
      chiqar(data);
      holatEl.textContent = `Topildi: ${data.length} ta natija`;
    } catch (err) {
      holatEl.textContent = `Xatolik: ${err.message}`;
      holatEl.style.color = "var(--xato)";
    } finally {
      tugma.disabled = false;
    }
  }

  forma.addEventListener("submit", (e) => {
    e.preventDefault();
    const qiymat = input.value.trim();
    if (!qiymat) {
      holatEl.textContent = "Davlat nomini kiriting.";
      return;
    }
    qidir(qiymat);
  });
});
