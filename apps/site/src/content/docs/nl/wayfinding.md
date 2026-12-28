---
title: De weg vinden
---

De plugin `wayfinding` zet een grote onderneming uit als een kaart van de beslissingen die niet terug te draaien zijn, regelt eerst alleen die, en ruimt de rest op door dunne slices op te leveren.

## Installeren

```
claude plugin install wayfinding@wimsuenens
```

Het is een laag boven `mattpocock-skills`: de setup-skill en de wayfinder roepen skills ervan aan, en dat pakket installeer je ernaast (zie [Aan de slag](/nl/getting-started/)).

## Het idee

Een grote onderneming heeft een bestemming, maar de weg ernaartoe ligt in de mist: je ziet hem nog niet. De plugin zet hem uit als een kaart in je issue tracker. De kaart is bewust onvolledig. Ze regelt alleen de **eenrichtingsdeuren**: de beslissingen waarvan terugdraaien een herschrijving kost in plaats van een aanpassing. Een beslissing die je kunt terugdraaien voor de prijs van een gewone wijziging is een **tweerichtingsdeur**: die wordt uitgesteld, met een opgeschreven trigger die zegt wanneer ze terugkomt.

De mist trekt op door te bewegen. Een slice die op je hoofdbranch terechtkomt, leert meer dan een gesprek. Daarom wordt de kaart na elke slice **opnieuw opgemeten**: wat leerde ze, wat maakte ze ongeldig, welke uitgestelde beslissingen zijn nu aan de beurt.

De eerste slice is de **beachhead**: de dunste slice die van begin tot eind werkt en de beslissingen toetst waaraan je het meest twijfelt, zolang het nog weinig kost om ernaast te zitten. Het is echte code die blijft, geen prototype.

Elke beslissing wordt gesorteerd op wat een misser kost, haar **omkeerbaarheid**:

- **Nu vastleggen**: een eenrichtingsdeur op de route. Ze krijgt een ticket en, eenmaal beslist, een vastlegging van de beslissing.
- **Uitstellen**: een tweerichtingsdeur. Ze krijgt één regel en een trigger.
- **Buiten het bereik**: voorbij de bestemming.

Een beslissing is **voorlopig** tot ze **vastgelegd** is: of opgeleverde code heeft haar op de proef gesteld, of ze is van nature niet terug te draaien en de afweging is bewust gemaakt.

## De skills

Voer deze uit in deze volgorde. De eerste doe je één keer per repository; de derde herhaalt zich na elke nieuwe opmeting.

| Commando | Wat het doet |
|---|---|
| `/wayfinding:setup-wayfinding-skill` | Maakt je issue-trackerdocument klaar voor de kaart: het tickettype `slice`, de labels voorlopig en vastgelegd en de lijst met uitgestelde beslissingen. Ze maakt ook het label `wayfinder:slice` aan. |
| `/wayfinding:wayfinder` | Zet de kaart uit vanuit een losse idee, werkt de tickets af en meet de kaart na elk ticket opnieuw op. |
| `/wayfinding:beachhead` | Kiest de dunne slice die de twijfelachtige beslissingen het eerst kan weerleggen en kadert haar in. Ze bouwt niets; dat doen de bouwskills. |

Gebruik deze als ze helpen:

| Commando | Wat het doet |
|---|---|
| `/wayfinding:reversibility` | De woordenschat van de deuren. Gebruik haar als de vraag is of een beslissing nu genomen moet worden. |
| `/wayfinding:dbml` | Tekent het gedeelde gegevensmodel als één `.dbml`-bestand, een tekstbeschrijving van tabellen en hun onderlinge relaties, met toelichting en een uitgewerkt voorbeeld. |
| `/wayfinding:model-playground` | Maakt van dat bestand een wegwerpapp gevuld met het uitgewerkte voorbeeld, zodat je kunt reageren op de vorm voordat ze vastligt. |
| `/wayfinding:ask-me` | Vraagt welke skill of werkwijze bij jouw situatie past. |

De eigen wayfinder van upstream blijft geïnstalleerd, voor een onderneming waarvan de bestemming een document is in plaats van draaiende software.

## In de fabriek

De fabriek gebruikt deze kaart om de route naar je bestemming uit te zetten. Zie [Zo werkt de fabriek](/nl/how-the-factory-works/).
