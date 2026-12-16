# Zeko Translator — changelog (web)

## 2.97.0 — Quality pass (web)
1. Amounts in Egyptian pounds now read as "EGP" in English results: «12,500 جنيه» used to come out as "12,500 pounds", which reads as British pounds.
2. The header chips (A−, A+, EN) and the two new chips were 31px tall on a phone; they are 40px now, so they are easy to hit.

## 2.96.0 — Eight more (web)
1. Draft autosave: what you were typing comes back if the page closes, with a "Clear it" link.
2. Daily plan chip in the header: how many translations are left today, tapping it opens the plan screen.
3. Side by side: every sentence next to its translation, with per-sentence speech and re-translate.
4. Check meaning: translate the result back into your language to confirm it says what you meant.
5. Searchable language picker: one list for both directions, search in English, native or Arabic names.
6. Auto-speak after each translation, as a setting (off by default).
7. Accessibility pass: labels on icon-only buttons, live region for the result, 44px tap targets.
8. Honest re-translate: if the other engine returns the same wording it says so instead of pretending.

Android: the APK is now 2.96.0 too (versionCode 241, signed with the same certificate as 2.93.0, so it installs as an update). The web and the app carry the same version number again.

## 2.95.0 — Ten updates (web)
1. Offline queue: a translation that fails with no network is kept, shown in a banner, and retried by itself when the connection comes back.
2. Tap any word in the translation to see its meaning (dictionary first, then translation), with speak and copy inside the popup.
3. Sentence by sentence: hear a long translation one sentence at a time, with the current sentence shown as it plays.
4. Batch mode: paste many lines, translate them all in order, then copy or download the result.
5. One search box for everything: the history search can also filter saved items and ready phrases.
6. Copy original + translation in one tap, ready to paste into a chat.
7. Resume last translation: after reopening the app, one tap brings back the last text and its languages.
8. Quick text size: A- / A+ in the header, without going into settings.
9. Try again button when a translation fails, next to the error.
10. Second opinion: translate the same text with the other engine and see both side by side, flagged when they differ.

## 2.80.0 — Quick tools
- Number switch ٠١٢ ↔ 012 on the result, clear-all, compare in Google, focus mode, result font size (3 steps), live character/word counter, long-press to copy, Ctrl+Enter to translate, offline banner.
- Owner link label is Arabic now ("عن المالك").
- Removed a duplicate history search box (the app already had one).
## 2.70.0 — Advanced settings
- One card for silence timeout, request timeout, retry count, privacy mode, session quality report, and editing the translation.
- Place names in Arabic, punctuation kept, time/AM-PM conversion, hands-free silence timeout, configurable retries/timeout, session quality report, privacy mode.
## 2.60.0 — Clean output (fix)
- MyMemory could return an HTML-escaped fragment (`&lt;g id="2531"/&gt;`); the app decoded it into markup and it leaked into the translation. Output is now sanitized on every provider result and once more before it reaches the screen.
- No new features. Quality harness on the 30-sentence test set: 0.840 (same as 2.59.0), no markup in any output.

## 2.30.0 — Paste from clipboard
One tap fills the input from the clipboard instead of long-press/paste.

## 2.31.0 — Engine picker
Choose Auto (fastest, races Google + MyMemory), Google only, or MyMemory only.

## 2.32.0 — Digit style
Arabic-Indic (٠١٢) or Western (012) digits in the output, or leave as translated.

## 2.33.0 — Arabic diacritics control
Strip tashkeel from Arabic output when you want clean, readable text.

## 2.34.0 — Copy both
Copies source and translation together with a divider, ready to paste in a chat.

## 2.35.0 — Save translation as .txt
Downloads the pair (source + translation) as a text file.

## 2.36.0 — Share text
Uses the phone's native share sheet, falls back to copying.

## 2.37.0 — Untranslated-word check
If Latin words survive in Arabic output, it retries with the second engine and
tells you which words were left behind.

## 2.38.0 — Number guard
Checks that every number in the source appears in the translation; retries with
the other engine when one is missing.

## 2.39.0 — Mixed-direction fix
`unicode-bidi: plaintext` on the output so Arabic/Latin mixed lines render in the
right order.

## 2.40.0 — Keep foreign names untranslated (optional)
Setting to leave multi-word Latin names as-is inside Arabic output. Off by default.

## 2.41.0 — Glossary consistency check
After translating, it checks that every glossary term you enabled actually appears
in the output, and names the ones that are missing.

## 2.42.0 — Dialect badge
Detects Egyptian Arabic markers and shows "العربية · مصري" next to the detected
language so you know how the text was treated.

## 2.43.0 — Per-sentence engine fallback
If every engine fails for one sentence of a long text, that sentence is retried
on MyMemory instead of failing the whole document.

## 2.44.0 — Connection warmup
The first translation opens the connection early, so the first result is faster.

## 2.45.0 — Conversation survives reloads
Your conversation is saved on the device and restored when you come back.

## 2.46.0 — Per-turn copy
Each conversation bubble has a copy button next to the replay button.

## 2.47.0 — Fastest engine readout
The stats panel reports which engine is fastest on your connection.

## 2.48.0 — Echo guard
Microphone results are ignored while the phone is speaking, so the app never
re-translates its own voice in hands-free mode.

## 2.49.0 — Offline queue
A translation attempted with no network is kept and runs automatically when the
connection returns.

## 2.50.0 — From-history suggestion
When a near-identical sentence was translated before, it is offered as a one-tap
alternative from your history.

## 2.51.0 — Call phrases
One-tap phrases for a live call (one moment, please repeat, speak slower, write it
down, I don't understand) spoken in the other person's language.

## 2.52.0 — Mic level meter
A thin bar shows how much sound the microphone is picking up while listening.

## 2.53.0 — Second opinion
Optional: when the two engines disagree, the other engine's version is offered
next to the result.

## 2.54.0 — Repeat last turn
Replays the last conversation line in the right language.

## 2.55.0 — Long-text progress
Shows "translating 2/5" while a long text is processed in segments.

## 2.56.0 — Glossary import/export
Back up your glossary to a JSON file and load it on another device.

## 2.57.0 — History CSV export
Downloads your translation history as a CSV file.

## 2.58.0 — Conversation summary
Copies a numbered summary of the conversation.

## 2.59.0 — Speed controls in conversation
Slower / faster buttons change the speech rate for the call language instantly.
