# Xorazm Dasturxoni — 6-Amaliy Ish (`6-amaliyot`)

- **Jonli frontend havolasi (GitHub Pages):** `https://<GITHUB_USERNAME>.github.io/<REPO_NAME>/6-amaliyot/frontend/`

## Bog'lanish sxemasi (1:N)

```text
kategoriyalar (1) ────< taomlar (N)
  id (PK)                 id (PK)
  kod (UNIQUE)            nom
  nomi                    kategoriya_id (FK -> kategoriyalar.id)
                          narx DECIMAL(12,2)
                          mavjud BOOLEAN
                          yaratilgan DATETIME
