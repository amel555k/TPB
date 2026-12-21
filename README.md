# TPB (Task & Project Board)

TPB je web aplikacija u kojoj tim vodi evidenciju projekata i prati zadatke na tabli. Repozitorij trenutno sadrži React + Vite početni projekat i strukturu foldera. Funkcionalnosti ispod opisuju šta treba implementirati.

## Funkcionalnosti

1. **Prijava i odjava.** Član tima se prijavljuje e-mailom i lozinkom. Početne testne naloge priprema backend. Prijavljeni članovi imaju isti pristup zajedničkim projektima.
2. **Projekti.** Član tima može pregledati listu projekata, otvoriti projekat te ga kreirati, urediti ili obrisati. Projekat ima naziv i opcionalan opis. Brisanje projekta uklanja i njegove zadatke, uz potvrdu u interfejsu.
3. **Zadaci.** Unutar projekta član tima može pregledati, dodati, urediti i obrisati zadatke. Zadatak ima naziv, opcionalan opis, rok, dodijeljenog člana tima i status.
4. **Tabla projekta.** Zadaci su grupisani u „Za uraditi“, „U toku“ i „Završeno“. Na kartici se vide naziv, rok i dodijeljeni član. Status se može promijeniti kroz formu za uređivanje zadatka.

## Backend (Samer)

Koristi Node.js, Express i PostgreSQL. API vraća JSON, a MVC se dijeli između Express kontrolera i modela u backendu te React prikaza u frontendu.

| Dio | Šta treba sadržavati |
| --- | --- |
| `backend/src/routes/` | Rute za prijavu, odjavu, provjeru sesije, listu članova te CRUD projekata i zadataka kroz GET, POST, PUT i DELETE. |
| `backend/src/controllers/` | Obradu zahtjeva, provjeru ulaznih podataka, pozive modela i JSON odgovore prema API ugovoru. |
| `backend/src/models/` | Modele `User`, `Project` i `Task`. Zadatak pripada jednom projektu i dodijeljen je jednom korisniku. |
| `backend/src/middleware/` | Provjeru prijave na zaštićenim rutama i zajedničku obradu grešaka. |
| `backend/src/db/` | Povezivanje s PostgreSQL-om, migracije i početne testne naloge. Baza čuva hash lozinke i uklanja pripadajuće zadatke kad se obriše projekat. |

U `backend/.env.example` navedi varijable potrebne za pokretanje backenda i povezivanje s bazom. [API ugovor](docs/api.md) definiše rute, polja i odgovore koje React koristi.

## Frontend (Amel) i dizajn (Tajra)

Frontend koristi React i Vite. Amel prenosi Tajrin Figma dizajn u React i povezuje prikaze s Express API-jem.

- **Prijava.** Forma za e-mail i lozinku s porukom za neuspjelu prijavu. Nakon prijave otvara se pregled projekata. Odjava vraća korisnika na prijavu.
- **Pregled projekata.** Lista projekata, otvaranje table i forme za dodavanje i uređivanje projekta.
- **Tabla projekta.** Tri grupe zadataka, prikaz detalja zadatka i forme za dodavanje, izmjenu, dodjelu i promjenu statusa.
- **Stanja i potvrde.** Prikazi učitavanja, praznih lista, grešaka i potvrda brisanja projekta ili zadatka.
- **Desktop i mobilni prikaz.** Na desktopu tabla prikazuje statuse u kolonama. Na telefonu dizajn može koristiti vertikalne grupe ili odabir statusa, uz pristup istim akcijama.

Tajra u [`docs/design/`](docs/design/) predaje Figma link, desktop i mobilne prikaze, komponente te resurse korištene u dizajnu.

## Pokretanje React projekta

Ove komande pokreni iz korijena repozitorija.

```bash
npm --prefix frontend ci
npm --prefix frontend run dev
```
