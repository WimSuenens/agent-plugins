---
title: Zo werkt de fabriek
---

De fabriek is een team van agenten dat je idee van een paar vragen naar samengevoegde pull requests brengt. De agenten doen het werk; jij beslist alleen over wat niet terug te draaien is.

## Het idee

Je start met één commando, `/factory:run`, en beantwoordt een paar vragen over waar je wilt uitkomen. Daarna plannen, bouwen, testen, beoordelen en documenteren de agenten het werk in dunne stukken (slices), en meerdere slices kunnen naast elkaar lopen als ze andere bestanden raken.

De fabriek komt bij je terug voor een **eenrichtingsdeur**: een beslissing die een herbouw zou kosten om terug te draaien. Een agent beslist daar nooit zelf over. De product owner schrijft zo'n beslissing op als beslissingskaart in gewone woorden, met de gevolgen, de kosten, de moeite om haar terug te draaien en een aanbeveling, en jij geeft het antwoord.

Al het andere is een **tweerichtingsdeur**: een beslissing die je kunt terugdraaien voor de prijs van een gewone wijziging. De agenten nemen die zelf en leggen ze je voor bij de volgende overgang tussen twee fasen. Je kunt er een terugdraaien, en het werk stopt daar niet voor.

Ook een merge vraagt om jouw ja. Alleen een kleine (lichte) slice wordt zonder vragen samengevoegd, en alleen als QA en security slagen, de controles groen zijn, het bewijs erbij zit en er geen eenrichtingsdeur openstaat.

## Wie doet wat

De sessie waarin je het commando typt, wordt de **lead**. Die stelt je de vragen, laat [wayfinding](/nl/wayfinding/) de route uitzetten, knipt het werk in slices, geeft de rollen hun opdracht en staat tussen hen en jou in. De rollen zijn agenten, elk met één taak:

- **Product owner**: maakt van een slice een eis met tests waaraan ze moet voldoen, bepaalt wat binnen het bereik valt en schrijft de beslissingskaarten.
- **Architect**: legt de onderdelen en de contracten ertussen vast, kiest de technologie en legt elke genomen eenrichtingsdeur vast.
- **UX designer**: ontwerpt bij werk met een zichtbaar resultaat het scherm als prototype vóór de bouw en vergelijkt achteraf het resultaat ermee.
- **Developer**: bouwt de slice volgens de eis en het contract.
- **QA engineer**: leidt tests af uit de acceptatiecriteria van de eis en geeft het oordeel of de slice mag worden opgeleverd.
- **Security reviewer**: beoordeelt onafhankelijk, vóór de merge, de code, de afhankelijkheden, het inloggen, de rechten en de omgang met gegevens.
- **DevOps**: zorgt voor pipelines, omgevingen, uitrol, terugdraaien, monitoring en geheimen.
- **Docs writer**: werkt, zodra QA en security akkoord zijn en vóór de merge, de documentatie en de changelog bij.
- **Integrator**: berekent welke slices kunnen starten en in welke volgorde, welke merges eerst komen, en voert de merge zelf uit zodra de lead een slice goedkeurt.

Niet elke slice gebruikt elke rol: een kleine slice loopt met minder.

## De Lean-lus

Rond het werk loopt een lus van vier stappen.

```loop
Slice | Werk in dunne stukken, elk met een eigen pull request samengevoegd.
Board | De status staat op één plek: het board van je GitHub Project.
Hansei | Na elk item een kort verslag van hoe het ging.
A3 | Na elke run één pagina: het ene probleem waaraan de run werkte en de verandering die ertegen is geprobeerd.
```

Het hansei-verslag en de A3 bevatten cijfers uit het werk zelf. Ze blijven in de tracker van je eigen project.

## Hoe nu verder

Om het te proberen volg je [Aan de slag](/nl/getting-started/). De fabriek heeft een GitHub-repository en de tool `gh` nodig. Hoe ze de route naar je bestemming vindt, lees je bij [De weg vinden](/nl/wayfinding/).

De [README](https://github.com/WimSuenens/agent-plugins#the-factory) gaat dieper: hoe het werk stopt als iets niet klopt (de andon), lokale overrides, de Obeya-weergave in de browser en de baseline met referentiecijfers. De beslissingen achter de fabriek staan in de architectuurbeslissingen (ADR's) in [docs/adr](https://github.com/WimSuenens/agent-plugins/tree/main/docs/adr).
