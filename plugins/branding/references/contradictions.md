# Contradictions in the brand book

Two decisions contradict when no piece of work can follow both to the letter. The check reads the whole book, not only what was just written. It is a judgement: it misses some and raises some that are not real, so it warns and blocks nothing.

## 1. Count

Read the decisions that set a countable rule, then have the script count it in the copy the decisions quote:

```
node ../../scripts/check-book.mjs branding/brand.md --max-words <n> --no-exclamation --never "<word>,<word>" --skip D<n>,D<n>
```

Pass only the flags a decision gives. `--max-words` is the sentence limit for copy (Personality and tone), not the word limit of the core line. `--skip` names the decisions that state those rules, so a list of forbidden words is not reported for holding them. Colours in a decision that are not in `colours` are always reported. Without Node, count by hand and say so.

## 2. Judge

Compare every decision with each one after it, section by section, and then each section as a whole, since some clashes take three decisions to see. Look hardest at: the core line against Rules and Personality and tone; Audience against Positioning; colour and imagery rules against the Logo rules.

A finding counts only when you can name the decisions and quote the clashing words of each exactly, and say which piece of work could not follow both. A difference in emphasis is not a finding.

## 3. Settle

Show the two decisions side by side and offer ways out; the owner chooses:

- keep one, and change or remove the other;
- keep both, with an exception written into one of them;
- rewrite one or both.

"Both hold" is a rewrite too: write the difference or the exception into the text, so the next check reads it. A way out adds no fact, number or promise that no decision holds.

`strategy` writes `Purpose` to `Rules`, `identity` the rest. A changed `approved` or `assumption` decision follows the change rule in `format.md`.
