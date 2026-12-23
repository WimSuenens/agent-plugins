---
title: Branding
---

De plugin `branding` helpt een bedrijf zijn merk te bepalen en maakt daarna de bestanden uit die beslissing: een presentatie voor de eigenaars, een stijlgids, templates en reviews van nieuw werk. Je hebt geen repository en geen tracker nodig. Alles is gewone Markdown en HTML in een map met de naam `branding/`.

## Installeren

```
claude plugin install branding@wimsuenens
```

`mattpocock-skills` wordt mee geïnstalleerd: de interviews gebruiken zijn grilling-techniek. De scripts die contrast meten en de bestanden controleren, hebben Node nodig. Zonder Node werken de skills nog steeds en zeggen ze welke controles niet liepen. De templates gebruiken de pptx-, docx- en pdf-skills als je sessie ze heeft.

## De werkwijze

Voer de commando's in deze volgorde uit. Elk leest wat het vorige schreef. De draad kwijt? `/branding:help` legt de plugin uit, kijkt in je map en noemt de volgende stap.

| Commando | Wat het doet |
|---|---|
| `/branding:strategy` | een interview: doel, doelgroep, positionering, toon, kernboodschap, regels |
| `/branding:identity` | naam, kleuren, lettertypen, logo en beeld |
| `/branding:showcase` | een presentatie voor de eigenaars; verwerkt hun feedback en legt hun akkoord vast; daarna de stijlgids |
| `/branding:icons` | een kleine set eigen merkiconen, in drie stijlen om uit te kiezen |
| `/branding:templates` | de templates die je kiest, in de layouts die je kiest |
| `/branding:review` | toetst een tekst, een pagina of een afbeelding aan het merk |

Het interview werkt in rondes: het stelt alles wat het op dat moment kan vragen, en geeft bij elke vraag een aanbevolen antwoord. Elk antwoord wordt een genummerde beslissing, zoals `D1` of `D14`, waartegen een pagina getoetst kan worden.

## Wat het schrijft

| Bestand | Wat het is |
|---|---|
| `branding/brand.md` | De ene bron: front matter met kleuren, lettertypen en logo, en de genummerde beslissingen. |
| `branding/presentation.html` | Eén bestand dat het merk bepleit bij de eigenaars en eindigt op de beslissingen ter goedkeuring. |
| `branding/style-guide.html` | De naslag voor iedereen die het merk toepast. Alleen gemaakt uit een goedgekeurd merk. |
| `branding/feedback/` | De feedbackbestanden die lezers terugstuurden. Jij zet ze daar. |
| `branding/templates/` | De templates, je keuzes in `templates.md` en de mockups in `mockups/`. |

Een beslissing is `draft` of `approved`. De eigenaars keuren goed door aan `/branding:showcase` te zeggen welke beslissingen ze aanvaarden.

## Feedback op de presentatie

In `presentation.html` kan een lezer met de knop "Feedback geven" een andere formulering voorstellen voor een `draft`-beslissing (en het origineel herstellen), akkoord aanvinken, vragen om ze te schrappen, en een opmerking geven bij een beslissing, een slide of het geheel. Een klik op eender welke beslissingstag opent één dialoog met het formulier, en "Vorige" en "Volgende" lopen langs de andere beslissingen; een klik erbuiten sluit het. De browser bewaart wat je invulde. "Naam en download" zet het in een `.json`-bestand, dat je op een ander toestel ook weer kunt openen.

Zet de bestanden die je ontvangt in `branding/feedback/` en voer `/branding:showcase feedback` uit. Die toont elk voorstel naast de huidige tekst en vraagt welke je overneemt. Zonder jouw antwoord verandert er niets, en "akkoord" in de pagina keurt geen beslissing goed.

## Templates en mockups

Iconen: `/branding:identity` kiest een bibliotheekset met een open licentie (Lucide, Heroicons, Tabler, Phosphor, Material Symbols) en meet de echte lijndikte tegen je beslissing, zodat een set van 2 px bij een beslissing van 1,5 px gemeld wordt in plaats van verborgen. `/branding:icons` tekent daarna 6 tot 12 iconen die alleen jouw merk heeft, in drie stijlen om uit te kiezen, en controleert elk icoon op het raster, de lijndikte en het palet.

`/branding:templates` vraagt welke templates je wilt: slides, documenten, one-pagers, sociale media, briefpapier, visitekaartjes, e-mailhandtekeningen, offertes en facturen, nieuwsbrieven, posters, of iets anders. Voor het bouwt, tekent het twee of drie layouts in een [Excalidraw](https://excalidraw.com)-bestand. Open het in VS Code met de extensie `pomdtr.excalidraw-editor`, of op excalidraw.com. Typ je keuze en je opmerkingen in de kaders, verschuif blokken als je wilt, bewaar, en schrijf "klaar" in de chat.

Je keuzes worden bewaard. Na een wijziging aan het merk kunnen de templates dus opnieuw gebouwd worden zonder nieuwe vragen.

## Voor ontwikkelaars

`/branding:tokens` is optioneel. Het schrijft `branding/brand.tokens.json`, in het formaat van de Design Tokens Community Group, en vertelt de andere skills in je repository dat ze het merk volgen. Zodra het merk goedgekeurd is, nemen `/design:direction` en `/design:design-system` de kleuren en lettertypen over als gegeven.

Zie ook de [Naslag](/nl/reference/) voor elke skill, en [Aan de slag](/nl/getting-started/) voor de marketplace.
