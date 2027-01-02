---
name: principles
description: Brand-science vocabulary — named principles of recognition, naming, personality, colour, type and consistency, each with its mechanism and evidence grade. Use when justifying or criticising a brand decision, choosing a name, palette, type pair or logo direction, judging a brand claim that quotes a figure, or when another skill needs the branding vocabulary.
---

# Brand principles

Decide from **mechanism**: why the mind does this. A principle you can explain predicts where it stops working; a slogan you can only repeat does not. Use these terms exactly, so a recommendation, a decision and a review all say the same thing. UI mechanisms (grouping, hierarchy, defaults, dark patterns) are in `/design:ux-psychology`; this file adds what a brand needs.

## Evidence grades

Every principle carries one grade. Quote the grade, never a statistic.

- **replicated**: survives replication or meta-analysis. Build on it.
- **contested**: real, but its size or generality is disputed, or it holds for one culture or category. Use it as a hypothesis and test it with the audience.
- **folklore**: widely repeated, with no solid primary support. Use it as a convention at most, never as a justification.

A standard (WCAG contrast thresholds) is a rule agreed by a body, not a finding: obey it, and do not describe it as proven effect size.

Sources are named so they can be looked up. They were written from the literature as known and not re-read for this file: check one before quoting it to a client.

## Glossary

Each entry: **term** (grade): mechanism → implication for a decision.

### Recognition and memory

- **Mere exposure** (replicated; Zajonc 1968, meta-analysis Bornstein 1989): repeated neutral exposure raises liking, with diminishing returns. → Consistent use of the same name, colours and shapes is repeated exposure; promise no size of effect.
- **Processing fluency** (replicated as a general effect, size varies; Reber, Schwarz and Winkielman 2004): what is easy to process is judged more positively, and more true. → Short names, simple marks, legible type. Fluency is not truth: never use it to dress a claim the brand cannot prove.
- **Isolation / Von Restorff** (replicated for memory of a single distinct item; its use for brand assets is contested): an item unlike its context is remembered. → One distinctive asset, used every time, beats many used sometimes. See `/design:ux-psychology`.
- **Distinctive assets and mental availability** (contested; Sharp 2010, Romaniuk 2018): brands are bought when they are easy to think of and easy to notice, so assets that identify the brand without its name (a colour, a shape, a line) do work. The market regularities are documented; the strong claim that differentiation does not matter is disputed. → Choose assets that identify the brand alone, and use them consistently; claim no growth from them.

### Naming

- **Sound symbolism** (replicated in the lab for shape-sound matches; Köhler 1929, Ramachandran and Hubbard 2001; its effect on brand names is contested; Klink 2000): some sounds are matched with size, speed or sharpness. → A tie-breaker between candidate names, tested in the audience's own language.
- **Say-once test** (a convention, not a finding): a name should be spelled correctly by a listener after hearing it once. → Ask a few people from the audience before the owner commits.
- **"Short names work better"** (folklore as a rule): fluency favours easy names, not short ones. → Judge a name by the say-once test and its fit in a small logo.

### Personality

- **Brand personality traits** (contested; Aaker 1997): five dimensions (sincerity, excitement, competence, sophistication, ruggedness) found in US data; the structure did not hold in Japan and Spain (Aaker, Benet-Martínez and Garolera 2001). → Use them as a choice list in the interview, not as a measurement, and write the counted decision.
- **Brand archetypes** (folklore as science; popularised by Mark and Pearson 2001): a framework from Jungian archetypes with no validated measure. → A prompt for brainstorming, never a justification.

### Colour

- **Colour–personality associations** (contested; Labrecque and Milne 2012): hues are associated with personality traits in studies, and the links depend on culture and context. → Test a palette with the audience before defending it.
- **"Blue builds trust, red creates urgency"** (folklore as a universal rule): the meaning of a hue depends on culture, category and use. → Decide by contrast, distinctiveness within the category and audience, not by a colour's supposed meaning.
- **Contrast thresholds** (a standard, WCAG 2.2): body text 4.5:1, large text and interface parts 3:1. → Measure with `contrast.mjs`; a pair below the threshold is not a text colour.

### Type

- **Serif versus sans legibility** (folklore as a general rule; Arditi and Cho 2005 found no general difference at readable sizes): neither class is more legible by kind. → Choose by voice, screen rendering and licence.
- **Typeface persona** (contested; Brumberger 2003): readers attribute traits to typefaces, with agreement among readers but weak evidence for effect on outcomes. → A typeface supports the personality decisions; it does not carry them.
- **Line length** (contested; Dyson and Haselgrove 2001): reading holds up across medium line lengths and preferences vary. The commonly quoted 45 to 75 characters is a convention. → Decide a maximum and write it as a counted decision.

### Consistency

- **Consistency across touchpoints** (contested as a causal claim): plausible through mere exposure and fluency; figures for its effect on revenue or growth rest on secondary sources. → Make it a rule the brand can check (the style guide's checklist), and promise no number.

### What defines a brand

No study found tests a minimum set of topics for a brand, and the schools disagree on whether a brand lives in the company's intention or in the buyer's memory. An interview with an owner captures intention only.

- **Buying situation** (contested; Romaniuk, Sharp and Ehrenberg 2007): a company comes to mind in a situation more than in a category. → Ask what had just happened when a customer went looking.
- **Purpose** (contested; Gartenberg and others 2019): linked to performance only together with clarity from management, without shown causality. → Keep it as a promise that can be checked; claim no return from it.
- **Values** (contested; Guiso, Sapienza and Zingales 2015): advertised values showed no detectable link with profit; conduct that employees see did. → Ask for behaviour, not words.
- **Audience profile** (contested; Uncles and others 2012): user profiles of competing brands seldom differ. → Know the need, place and budget; invent no persona detail.
- **Brand relationship** (replicated as an association with loyalty; Khamitov and others 2019): → How the company treats people is part of the brand.

### Deciding in an interview

- **Suggestion steers** (contested; Jakesch and others 2023, on writing, not interviews): a model's proposals move what people write and then think, often unnoticed. → For purpose, values and personality, the owner answers before any proposal.
- **Fixation on one design** (contested; Tohidi and others 2006): one design shown alone gets more polite approval than one of several. → Show alternatives before asking for a choice.

## Claims that quote a figure

A figure attached to one of these claims is folklore until the person gives a primary source: "consistent branding raises revenue by N%", "a customer needs N impressions", "colour raises recognition by N%", "visitors judge a brand in N seconds". Say which claim it is, name the grade of the underlying mechanism, and leave the number out of the decision.
