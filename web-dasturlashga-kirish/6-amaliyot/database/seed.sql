USE xorazm_dasturxoni;

INSERT INTO kategoriyalar (kod, nomi) VALUES
  ('birinchi', 'Birinchi taomlar'),
  ('ikkinchi', 'Ikkinchi taomlar'),
  ('ichimlik', 'Ichimliklar'),
  ('shirinlik', 'Shirinliklar');

INSERT INTO taomlar (nom, kategoriya_id, narx, mavjud, rasm, teglar, tavsif) VALUES
  ('Shivit oshi', 1, 38000.00, TRUE, 'rasmlar/shivitosh.jfif', 'xorazm,ko''katli,mashhur', 'Ko''katli yashil xamirdan tayyorlangan an''anaviy Xorazm taomi.'),
  ('Mastava', 1, 28000.00, TRUE, 'rasmlar/palov.jfif', 'suyuq,guruchli,issiq', 'Guruch, sabzavotlar va go''sht bilan tayyorlanadigan milliy sho''rva.'),
  ('Xorazm sho''rvasi', 1, 32000.00, TRUE, 'rasmlar/palov.jfif', 'sho''rva,issiq,go''shtli', 'Qo''y go''shti va sabzavotlar bilan qaynatilgan to''yimli sho''rva.'),
  ('Xorazm palovi', 2, 45000.00, TRUE, 'rasmlar/palov.jfif', 'palov,go''shtli,bayramona', 'Mayda to''g''ralgan sabzi, saralangan go''sht va guruch bilan dimlab pishiriladigan taom.'),
  ('Tuxum barak', 2, 36000.00, TRUE, 'rasmlar/tuxum-barak.jpg', 'xamirli,tuxumli,an''anaviy', 'Tuxum, sut va ko''kat aralashmasi yupqa xamirga o''ralib pishiriladigan taom.'),
  ('Dimlama', 2, 42000.00, FALSE, 'rasmlar/palov.jfif', 'dimlangan,sabzavotli,to''yimli', 'Go''sht va sabzavotlar qatlam-qatlam terilib dimlangan taom.'),
  ('Qovurdoq', 2, 48000.00, TRUE, 'rasmlar/shivitosh.jfif', 'go''shtli,qovurilgan,maxsus', 'Mayin qo''y go''shti va piyoz bilan qovurilgan Xorazmcha taom.'),
  ('Qozon kabob', 2, 52000.00, TRUE, 'rasmlar/palov.jfif', 'kabob,go''shtli,maxsus', 'Qozonda qovurilgan kartoshka va go''sht taomi.'),
  ('Ko''k choy', 3, 10000.00, TRUE, 'rasmlar/shivitosh.jfif', 'choy,tetiklashtiruvchi,issiq', 'Choynakda damlangan xushbo''y ko''k choy.'),
  ('Qora choy (limonli)', 3, 12000.00, TRUE, 'rasmlar/tuxum-barak.jpg', 'choy,limonli,klassik', 'Yangi limon tilimlari bilan damlangan issiq qora choy.'),
  ('Ayron (salqin)', 3, 9000.00, TRUE, 'rasmlar/shivitosh.jfif', 'salqin,qatiqli,yozgi', 'Sovutilgan qatiq va ko''kat bilan tayyorlangan ichimlik.'),
  ('Kompot (olchali)', 3, 14000.00, TRUE, 'rasmlar/palov.jfif', 'salqin,mevali', 'Tabiiy mevalardan tayyorlangan kompot.'),
  ('Qatlama', 4, 18000.00, TRUE, 'rasmlar/tuxum-barak.jpg', 'shirinlik,qarsildoq,choyga', 'Qatlamali xamirdan yog''da qovurilgan milliy shirinlik.'),
  ('Chak-chak', 4, 22000.00, TRUE, 'rasmlar/palov.jfif', 'asal,shirinlik,bayram', 'Asal qiyomi bilan birlashtirilgan shirinlik.'),
  ('Xorazm patir va qaymoq', 4, 25000.00, FALSE, 'rasmlar/tuxum-barak.jpg', 'patir,qaymoq,nonushta', 'Tandirda yopilgan patir va quyuq qaymoq.');
