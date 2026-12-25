# TPB (Task & Project Board)

TPB je web aplikacija u kojoj tim vodi evidenciju projekata i prati zadatke na tabli. Koristi React i Vite za frontend, Express za backend i PostgreSQL za bazu.

## Funkcionalnosti

1. **Prijava i odjava.** Član tima se prijavljuje e-mailom i lozinkom. Početne testne naloge priprema backend. Prijavljeni članovi imaju isti pristup zajedničkim projektima.
2. **Projekti.** Član tima može pregledati listu projekata, otvoriti projekat te ga kreirati, urediti ili obrisati. Projekat ima naziv i opcionalan opis. Brisanje projekta uklanja i njegove zadatke, uz potvrdu u interfejsu.
3. **Zadaci.** Unutar projekta član tima može pregledati, dodati, urediti i obrisati zadatke. Zadatak ima naziv, opcionalan opis, rok, dodijeljenog člana tima i status.
4. **Tabla projekta.** Zadaci su grupisani u „Za uraditi“, „U toku“ i „Završeno“. Status se može promijeniti u detaljima zadatka ili prevlačenjem kartice na desktopu. Na telefonu se grupe otvaraju odabirom statusa.
5. **Članovi tima.** Na tabli se može otvoriti pregled članova koji imaju pristup zajedničkim projektima.

## Backend (Samer)

Koristi Node.js, Express i PostgreSQL. API vraća JSON, a MVC se dijeli između Express kontrolera i modela u backendu te React prikaza u frontendu.

| Dio | Sadržaj |
| --- | --- |
| `backend/src/routes/` | Rute za prijavu, odjavu, provjeru sesije, listu članova te CRUD projekata i zadataka kroz GET, POST, PUT i DELETE. |
| `backend/src/controllers/` | Obradu zahtjeva, provjeru ulaznih podataka, pozive modela i JSON odgovore prema API ugovoru. |
| `backend/src/models/` | Modele `User`, `Project` i `Task`. Zadatak pripada jednom projektu i dodijeljen je jednom korisniku. |
| `backend/src/middleware/` | Provjeru prijave na zaštićenim rutama i zajedničku obradu grešaka. |
| `backend/src/db/` | Povezivanje s PostgreSQL-om, migracije i početne testne naloge. Baza čuva hash lozinke i uklanja pripadajuće zadatke kad se obriše projekat. |

Varijable za pokretanje su u [`backend/.env.example`](backend/.env.example), a rute, polja i odgovori u [API ugovoru](docs/api.md).

## Frontend (Amel) i dizajn (Tajra)

Frontend koristi React i Vite. Amel prenosi Tajrin Figma dizajn u React i povezuje prikaze s Express API-jem.

- **Prijava.** Forma za e-mail i lozinku s porukom za neuspjelu prijavu. Nakon prijave otvara se pregled projekata. Odjava vraća korisnika na prijavu.
- **Pregled projekata.** Lista projekata, otvaranje table i forme za dodavanje i uređivanje projekta.
- **Tabla projekta.** Tri grupe zadataka, prikaz detalja zadatka i forme za dodavanje, izmjenu, dodjelu i promjenu statusa.
- **Stanja i potvrde.** Prikazi učitavanja, praznih lista, grešaka i potvrda brisanja projekta ili zadatka.
- **Desktop i mobilni prikaz.** Sučelje podržava svijetlu i tamnu temu, a direktni linkovi otvaraju tablu ili detalje zadatka.

Tajrini desktop i mobilni prikazi, komponente i resursi nalaze se u [`docs/design/`](docs/design/).

## Snimci ekrana aplikacije

### Prijava i pregled projekata

![Ekran za prijavu](docs/screenshots/login.png)

![Pregled projekata](docs/screenshots/home.png)

### Tabla i uređivanje projekta

![Tabla zadataka](docs/screenshots/tasks.png)

![Uređivanje projekta](docs/screenshots/edit-project.png)

![Članovi projekta](docs/screenshots/project-member.png)

### Detalji i uređivanje zadatka

![Detalji zadatka](docs/screenshots/task-details.png)

![Uređivanje zadatka](docs/screenshots/edit-task.png)

## Lokalno pokretanje

Potrebni su Node.js 24 ili noviji, npm i pokrenut PostgreSQL. Komande pokreni iz korijena repozitorija.

1. U PostgreSQL-u kreiraj bazu `tpb` i koristi nalog koji u njoj može kreirati tabele. Ako ti je dostupan `createdb`, primjer je `createdb -h 127.0.0.1 -U postgres tpb`.
2. Instaliraj zavisnosti i kopiraj primjer konfiguracije.

   ```bash
   npm --prefix backend ci
   npm --prefix frontend ci
   cp backend/.env.example backend/.env
   ```

3. U `backend/.env` podesi `DATABASE_URL` prema svojoj bazi i upiši vlastitu vrijednost za `SESSION_SECRET`. Za lokalno pokretanje ostavi `PORT=3000`, jer Vite prosljeđuje `/api` na taj port.
4. Pokreni migracije, unesi probne podatke i pokreni backend u prvom terminalu.

   ```bash
   npm --prefix backend run db:setup
   npm --prefix backend run dev
   ```

5. U drugom terminalu pokreni frontend.

   ```bash
   npm --prefix frontend run dev
   ```

Otvori [http://localhost:5173](http://localhost:5173). Probni nalozi su `amel@tpb.local`, `samer@tpb.local` i `tajra@tpb.local`. Lokalna probna lozinka za sva tri je `password123`.

Za provjere koristi `npm --prefix frontend run lint`, `npm --prefix frontend run build` i `npm --prefix backend test`.
