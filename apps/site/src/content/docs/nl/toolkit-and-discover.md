---
title: Toolkit en Discover
---

Twee kleine plugins voor klussen buiten de gewone codeerwerkwijze: `toolkit` zet bestanden om, en `discover` maakt van een sessie een korte cursus.

## Toolkit

```
claude plugin install toolkit@wimsuenens
```

`/toolkit:source-to-pptx` bouwt een pdf-pagina, een schermafbeelding, een scan of een ontwerpmodel opnieuw op als een PowerPoint-presentatie die je kunt bewerken. Tekst blijft tekst, en iconen en logo's worden vormen in plaats van afbeeldingen. De skill past de lettertypen aan en sluit ze in, en meet daarna het resultaat tegen de bron om te laten zien dat die overeenkomen. Ze voert haar scripts uit in Docker als Docker geïnstalleerd is, en in een lokale Python-omgeving als dat niet zo is. Is Docker geïnstalleerd maar draait het niet, dan stopt ze en vraagt het je.

## Discover

```
claude plugin install discover@wimsuenens
```

`/discover:debrief` maakt van een hele sessie een korte cursus: één les per onderwerp, in leervolgorde, met de documenten van de sessie bij de les die ze uitlegt. Jij beslist wat erin komt: de skill vraagt je de onderwerpen, de documenten en de volgorde van de lessen te bevestigen voordat ze iets schrijft.

## Dank

De plugins `wayfinding`, `design`, `branding` en `factory` bouwen voort op de skills van `mattpocock-skills`: [mattpocock/skills](https://github.com/mattpocock/skills) van Matt Pocock. Deze marketplace vermeldt dat pakket en haalt het ongewijzigd op bij upstream. Er wordt niets geforkt.
