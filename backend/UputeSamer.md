# TPB - upute za Samera

## Tvoj zadatak

Izradi backend za **Task & Project Board (TPB)** koristeći Node.js, Express i PostgreSQL. Amel će napraviti React frontend i povezati ga s tvojim API-jem prema Tajrinom Figma dizajnu.

## Funkcionalnosti

- **Prijava.** Korisnik se prijavljuje i odjavljuje. Za početak pripremi nekoliko testnih naloga za prijavu i dodjelu zadataka. Korisničke uloge nisu obavezne.
- **Projekti.** Korisnik može kreirati, pregledati, uređivati i brisati projekte. Otvaranjem projekta dobija tablu njegovih zadataka.
- **Zadaci.** Korisnik može kreirati, pregledati, uređivati i brisati zadatke unutar projekta. Zadatak ima naziv, opis, rok, osobu kojoj je dodijeljen i status. Tabla grupiše zadatke po statusima „Za uraditi“, „U toku“ i „Završeno“.

## Predložena MVC struktura

```text
backend/
  package.json
  .env.example
  src/
    app.js
    server.js
    routes/
    controllers/
    models/
    middleware/
    db/
      migrations/
      seeds/
```

- `routes/` povezuje API rute s kontrolerima. `controllers/` obrađuje zahtjeve, poziva modele i vraća JSON odgovore. React komponente u `frontend/` predstavljaju View dio MVC-a.
- `models/` sadrži najmanje tri modela, `User`, `Project` i `Task`. Zadatak pripada projektu i dodjeljuje se korisniku. Modeli rade s podacima u PostgreSQL-u.
- `middleware/` je mjesto za provjeru prijave i zajedničku obradu grešaka. Provjeri i podatke koje korisnik šalje, uključujući rok, status i ID osobe kojoj se zadatak dodjeljuje.
- `db/` sadrži povezivanje s PostgreSQL-om, migracije i početne podatke. U `.env.example` navedi potrebne varijable bez stvarnih pristupnih podataka. Dodaj kratke komentare tamo gdje kod traži objašnjenje.

## Dogovor s Amelom

- Prvo usaglasite API za prijavu, listu članova za dodjelu te CRUD projekata i zadataka kroz **GET, POST, PUT i DELETE**. Promjena statusa može koristiti istu PUT rutu kao izmjena zadatka.
- Zapišite u `docs/api.md` dogovorene rute, polja i primjere odgovora. Usaglasite format roka, vrijednosti statusa, ponašanje pri brisanju projekta sa zadacima i način na koji React šalje podatke za provjeru prijave.
- Za završni PDF sačuvaj kratke upute za pokretanje backenda i baze te zabilježi koje si AI alate koristio, za koje zadatke i kako su ti pomogli.
