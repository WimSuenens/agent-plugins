---
title: Branding
---

De plugin `branding` helpt een bedrijf zijn merk te bepalen en maakt daarna de bestanden uit die beslissing: een presentatie voor de eigenaars, een stijlgids, templates en reviews van nieuw werk. Je hebt geen repository en geen tracker nodig. Alles is gewone Markdown en HTML in een map met de naam `branding/`.

## Installeren

```
claude plugin install branding@wimsuenens
```

De scripts die contrast meten en de bestanden controleren, hebben Node nodig. Zonder Node werken de skills nog steeds en zeggen ze welke controles niet liepen. De templates gebruiken de pptx-, docx- en pdf-skills als je sessie ze heeft.

## De werkwijze

Voer de commando's in deze volgorde uit. Elk leest wat het vorige schreef.

| Commando | Wat het doet |
|---|---|
| `/branding:strategy` | een interview: doel, doelgroep, positionering, toon, kernboodschap, regels |
| `/branding:identity` | naam, kleuren, lettertypen, logo en beeld |
| `/branding:showcase` | een presentatie voor de eigenaars; legt hun akkoord vast; daarna de stijlgids |
| `/branding:templates` | slides, een document, een one-pager en formaten voor sociale media |
| `/branding:review` | toetst een tekst, een pagina of een afbeelding aan het merk |

Het interview stelt hoogstens vier vragen tegelijk en geeft bij elke vraag een aanbevolen antwoord. Elk antwoord wordt een genummerde beslissing, zoals `D1` of `D14`, waartegen een pagina getoetst kan worden.

## Wat het schrijft

| Bestand | Wat het is |
|---|---|
| `branding/brand.md` | De ene bron: front matter met kleuren, lettertypen en logo, en de genummerde beslissingen. |
| `branding/presentation.html` | Eén bestand dat het merk bepleit bij de eigenaars en eindigt op de beslissingen ter goedkeuring. |
| `branding/style-guide.html` | De naslag voor iedereen die het merk toepast. Alleen gemaakt uit een goedgekeurd merk. |
| `branding/templates/` | De bestanden die `/branding:templates` maakt. |

Een beslissing is `draft` of `approved`. De eigenaars keuren goed door aan `/branding:showcase` te zeggen welke beslissingen ze aanvaarden. Het HTML-bestand zelf kan niets opslaan.

## Voor ontwikkelaars

`/branding:setup-branding-skill` is optioneel. Het schrijft `branding/tokens.json`, in het formaat van de Design Tokens Community Group, en vertelt de andere skills in je repository dat ze het merk volgen. Zodra het merk goedgekeurd is, nemen `/design:direction` en `/design:design-system` de kleuren en lettertypen over als gegeven.

Zie ook de [Naslag](/nl/reference/) voor elke skill, en [Aan de slag](/nl/getting-started/) voor de marketplace.
