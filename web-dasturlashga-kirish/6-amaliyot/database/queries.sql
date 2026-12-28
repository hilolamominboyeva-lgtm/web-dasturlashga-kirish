USE xorazm_dasturxoni;

-- 1. WHERE + ORDER BY + LIMIT: mavjud taomlardan eng qimmat 5 tasini qaytaradi
SELECT id, nom, narx
FROM taomlar
WHERE mavjud = TRUE
ORDER BY narx DESC
LIMIT 5;

-- 2. LIKE bilan qidiruv: nomida 'choy' so'zi bor taomlarni qaytaradi
SELECT id, nom, narx
FROM taomlar
WHERE nom LIKE '%choy%';

-- 3. LIKE bilan teg bo'yicha qidiruv: 'xorazm' tegi bor taomlarni qaytaradi
SELECT id, nom, teglar
FROM taomlar
WHERE teglar LIKE '%xorazm%';

-- 4. COUNT va GROUP BY: har bir kategoriyadagi taomlar sonini qaytaradi
SELECT k.nomi AS kategoriya, COUNT(t.id) AS taom_soni
FROM kategoriyalar k
LEFT JOIN taomlar t ON t.kategoriya_id = k.id
GROUP BY k.id, k.nomi;

-- 5. AVG, MIN, MAX, SUM: umumiy narx statistikasini qaytaradi
SELECT
  COUNT(*) AS jami_taom,
  ROUND(AVG(narx), 2) AS ortacha_narx,
  MIN(narx) AS eng_arzon,
  MAX(narx) AS eng_qimmat,
  SUM(narx) AS jami_summa
FROM taomlar;

-- 6. GROUP BY + HAVING: o'rtacha narxi 30000 dan yuqori kategoriyalarni qaytaradi
SELECT k.nomi AS kategoriya, ROUND(AVG(t.narx), 2) AS ortacha_narx
FROM kategoriyalar k
INNER JOIN taomlar t ON t.kategoriya_id = k.id
GROUP BY k.id, k.nomi
HAVING AVG(t.narx) > 30000;

-- 7. INNER JOIN: faqat kategoriyasi biriktirilgan taomlarni kategoriya nomi bilan qaytaradi
SELECT t.id, t.nom, t.narx, k.nomi AS kategoriya_nomi
FROM taomlar t
INNER JOIN kategoriyalar k ON t.kategoriya_id = k.id
ORDER BY t.id;

-- 8. LEFT JOIN: barcha kategoriyalarni va ularga tegishli taomlarni qaytaradi
SELECT k.nomi AS kategoriya_nomi, t.nom AS taom_nomi, t.narx
FROM kategoriyalar k
LEFT JOIN taomlar t ON t.kategoriya_id = k.id
ORDER BY k.id, t.id;

-- 9. UPDATE (WHERE bilan): bitta taom narxini va mavjudligini yangilaydi
UPDATE taomlar
SET narx = 46000.00, mavjud = TRUE
WHERE id = 4;

-- 10. DELETE (WHERE bilan): faqat ko'rsatilgan id bo'yicha yozuvni o'chiradi
DELETE FROM taomlar
WHERE id = 15 AND mavjud = FALSE;
