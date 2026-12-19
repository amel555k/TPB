# TPB API

Ovo je ugovor za implementaciju Express backenda i povezivanje React frontenda. Sve rute počinju s `/api`. Zahtjevi s tijelom i odgovori s podacima koriste JSON.

## Prijava i članovi tima

Prijava koristi sesiju s HTTP-only kolačićem. Osim `POST /api/auth/login`, rute zahtijevaju aktivnu sesiju. React šalje zahtjeve na isti origin putem relativnih `/api` ruta. U lokalnom razvoju Vite proxy prosljeđuje te zahtjeve Expressu.

| Metoda i ruta | Zahtjev | Uspješan odgovor |
| --- | --- | --- |
| `POST /api/auth/login` | `email`, `password` | `200`, korisnik i sesijski kolačić |
| `GET /api/auth/me` | | `200`, trenutno prijavljeni korisnik |
| `POST /api/auth/logout` | | `204`, sesija završena i kolačić uklonjen |
| `GET /api/users` | | `200`, niz članova tima za odabir u formi zadatka |

Korisnik se prikazuje poljima `id`, `name` i `email`. Testne naloge unosi backend kroz početne podatke. Svi prijavljeni članovi mogu pristupiti zajedničkim projektima i zadacima.

## Projekti

| Metoda i ruta | Zahtjev | Uspješan odgovor |
| --- | --- | --- |
| `GET /api/projects` | | `200`, niz projekata |
| `POST /api/projects` | `name`, `description` | `201`, kreirani projekat |
| `GET /api/projects/:projectId` | | `200`, traženi projekat |
| `PUT /api/projects/:projectId` | `name`, `description` | `200`, uređeni projekat |
| `DELETE /api/projects/:projectId` | | `204`, projekat i njegovi zadaci obrisani |

Projekat se vraća s poljima `id`, `name` i `description`. `name` je obavezan, a izostavljen ili prazan `description` sprema se kao prazan string.

## Zadaci

| Metoda i ruta | Zahtjev | Uspješan odgovor |
| --- | --- | --- |
| `GET /api/projects/:projectId/tasks` | | `200`, niz zadataka u projektu |
| `POST /api/projects/:projectId/tasks` | Polja iz forme zadatka | `201`, kreirani zadatak |
| `GET /api/projects/:projectId/tasks/:taskId` | | `200`, traženi zadatak |
| `PUT /api/projects/:projectId/tasks/:taskId` | Polja iz forme zadatka | `200`, uređeni zadatak |
| `DELETE /api/projects/:projectId/tasks/:taskId` | | `204`, zadatak obrisan |

Za kreiranje ili izmjenu zadatka tijelo zahtjeva izgleda ovako.

```json
{
  "title": "Pripremiti dizajn table",
  "description": "Napraviti desktop i mobilni prikaz.",
  "dueDate": "2027-01-08",
  "assigneeId": 2,
  "status": "TODO"
}
```

- `title`, `dueDate` i `assigneeId` su obavezni. Rok se šalje kao datum u formatu `YYYY-MM-DD`, a `assigneeId` je ID postojećeg člana tima. Izostavljen ili prazan `description` sprema se kao prazan string.
- `status` može biti `TODO` (Za uraditi), `IN_PROGRESS` (U toku) ili `DONE` (Završeno). Kod kreiranja je podrazumijevan `TODO`. Kod izmjene `PUT` šalje sva obavezna polja i željeni status, uključujući promjenu samo statusa u interfejsu.
- Odgovor za zadatak sadrži navedena polja i još `id` i `projectId`. Frontend prikazuje ime izvršioca povezivanjem `assigneeId` s listom članova. Svi ID-jevi su pozitivni cijeli brojevi.
- Ruta za pojedinačni zadatak traži zadatak unutar projekta iz URL-a. Frontend učitava projekat, njegove zadatke i listu članova za prikaz table.

## Greške i prazni odgovori

| Status | Značenje |
| --- | --- |
| `400` | Neispravan unos, npr. nevažeći datum ili status, prazno obavezno polje ili nepostojeći ID dodijeljenog člana. |
| `401` | Pogrešni podaci za prijavu ili izostala odnosno istekla sesija. |
| `404` | Projekat ili zadatak u zadanom projektu nije pronađen. |
| `500` | Neočekivana greška servera. |

Greške imaju oblik `{"message":"Kratka poruka o grešci."}`. Prazna lista vraća `[]`, a odgovor `204` je bez tijela.
