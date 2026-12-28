---
title: Ontwerp
---

De plugin `design` helpt je het uiterlijk en het gedrag van een product te ontwerpen en te beoordelen: een woordenschat over hoe mensen waarnemen en beslissen, beoordelingen die dark patterns aanwijzen, een opgeschreven visuele richting en een designsysteem waarop je kunt bouwen.

## Installeren

```
claude plugin install design@wimsuenens
```

Het is een laag boven de skills van `mattpocock-skills`, dat je ernaast installeert (zie [Aan de slag](/nl/getting-started/)).

## De skills

Elke skill werkt ook los. Dit is een voorgestelde volgorde:

| Commando | Wat het doet |
|---|---|
| `/design:setup-design-skill` | Eén keer per repository: schrijft `docs/agents/design.md` en een verwijzing ernaar in `AGENTS.md`, zodat elke skill die de interface raakt bouwt vanuit je designsysteem en bevindingen met dezelfde woordenschat benoemt. |
| `/design:direction` | Schrijft de visuele richting van het project op als afspraken met getallen (concept, kleur, letter, vorm, structuur, iconen, beweging) in `design/direction.md`: getallen, namen en regels, geen stemmingswoorden. |
| `/design:screen` | Ontwerpt één echt scherm vanuit voorbeelden, gebouwd in de eigen stack van je project, gecontroleerd met schermafbeeldingen en door jou beoordeeld. |
| `/design:design-system` | Bouwt een designsysteem, met fundamenten, componenten en hun toestanden, opgeschreven als `design/system.md` plus tokens. Elke regel noemt het mechanisme dat ze dient, zodat wie haar toepast weet wanneer ze mag buigen. |
| `/design:ux-review` | Beoordeelt een schermafbeelding, een live pagina of componentcode. Elke bevinding heeft een ernst, het principe erachter, het bewijs en een oplossing, en dark patterns worden aangewezen. |

Nog een skill is de woordenschat die de andere gebruiken. `/design:ux-psychology` benoemt de principes van waarneming, geheugen en beslissen, elk met zijn mechanisme en een bewijsgraad: **replicated**, **contested** of **folklore**. Ze beoordeelt ook wanneer een overtuigingstechniek manipulatief wordt: dat is een **dark pattern**. Gebruik haar op elk moment dat je een ontwerpkeuze wilt onderbouwen.

## Design en Branding

De plugin `branding` bepaalt het merk van het bedrijf, en `design` bepaalt hoe een product eruitziet en zich gedraagt, waarbij de kleuren en lettertypen van een goedgekeurd merk als gegeven gelden. Zie de pagina [Branding](/nl/branding/).
