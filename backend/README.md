# TPB Backend

Express + PostgreSQL backend za **Task & Project Board (TPB)** prema [API ugovoru](../docs/api.md).

## Pokretanje baze i backenda

1. Instaliraj zavisnosti:
   ```bash
   npm --prefix backend install
   ```

2. Kreiraj `.env` fajl na osnovu primjera i podesi konekciju na PostgreSQL bazu:
   ```bash
   cp backend/.env.example backend/.env
   ```
   Primjer `DATABASE_URL` varijable:
   ```env
   DATABASE_URL=postgres://postgres:postgres@localhost:5432/tpb
   ```

3. Pokreni migracije i početne podatke:
   ```bash
   npm --prefix backend run db:setup
   ```

4. Pokreni backend server (podrazumijevani port `3000`):
   ```bash
   npm --prefix backend run dev
   ```

## Početni testni nalozi

Nakon `db:seed`, dostupni su sljedeći nalozi (lozinka za sve je `password123`):

- `samer@tpb.local`
- `amel@tpb.local`
- `tajra@tpb.local`

## Testovi

```bash
npm --prefix backend test
```
