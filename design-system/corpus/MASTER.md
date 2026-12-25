# Corpus design system — MASTER

The source of truth for every screen. Checked against the ui-ux-pro-max skill (kept in `.claude/skills/ui-ux-pro-max`,
run with `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <domain>`).
Page-specific rules go in `pages/<page>.md` and override this file.

## Direction
Apple iOS 26 style ("Liquid Glass"): large titles, inset grouped lists, white cards on soft grey, coloured icon squares,
floating glass tab bar with a separate round Ask button. Light and dark themes; "Automatic" follows the phone.
Skill match: product type **Personal Finance Tracker** → Glassmorphism + Dark mode, minimal secondary — kept.

## Colour — Graphite + green (v2, picked with ui-ux-pro-max)
Black-and-white premium surfaces; **green / amber / red only ever mean money status** (never decoration),
so a button is never confused with good news. Tokens in `src/constants/theme.ts`, never hex in screens.
| Role | Light | Dark (pure black) |
|---|---|---|
| Background | #F4F4F1 (no pure white) | #000000 |
| Card / grouped row | #FFFFFF | #1C1C1E |
| Nested / input | #EDEDE9 | #2C2C2E |
| Separator | #E4E4DF | #38383A |
| Brand (`gold` token) | graphite #111111 | near-white #F5F5F0 |
| Text / secondary / tertiary | #111 / #5F5F5B / #6E6E69 | #FFF / #A1A1A8 / #8E8E93 |
| On track · tight · over | #0F7A45 · #A85A00 · #C8322B | #32D27A · #FFB340 · #FF6961 |
Icon squares (`Chip`) keep their colours: they identify kinds of things, not status.

## Living background (Corpus signature)
`AmbientGlow` behind Today: the glow colour IS the money status — green on track, amber tight, red over,
grey before data (`assets/images/bg/glow-*.png`). Fades as you scroll. Strength token `Corpus.glow`.

## Gen Z layer (on top of the premium base)
- **Bento tiles in pastels** (`Pastel.lilac/peach/sky/butter/mint/rose`, light + dark sets, text ≥ 4.5:1) wherever a
  set of areas is scanned at a glance — Money on Today, summaries on sub-screens. Big Inter amounts, small words.
- **Pills**: primary buttons and chips fully rounded (999); tiles 26 radius.
- **Streaks**: logging streak (`utils/streak.ts`) as a peach flame pill next to the large title (≥ 2 days).
- **Copy**: short, friendly, second person — "Money in", "Spent", "Nothing spent yet this week". No emoji as icons.
- Pastels are decoration only; money status keeps green / amber / red.
- Bento follows the skill's **Bento Box Grid**: varied sizes (wide 2×1 for Accounts + Net worth, squares between),
  tiles appear staggered 45 ms apart (skill: 30–50 ms), off with Reduce Motion.
- Skill's Gen Z style **Neubrutalism** (black outlines, hard shadows) rejected: its own rule forbids mixing flat-brutal
  with glass at random, and Corpus is glass.

## Audit rules from ui-ux-pro-max (apply on every screen)
- **Colour never alone** (High): status = colour + icon/word (bento "Check" pill, "On track" pill, ring legend).
- **No clipped essential text** (Critical): wrap to 2 lines or give a full-detail path; never ellipsize meaning.
- **Empty state = message + action** (Medium).
- **Loading keeps layout + announces busy** (High): skeletons with `accessibilityState={{ busy: true }}`.
- **Tap feedback < 100 ms**, lists of 50+ virtualised, thousand separators, tab badges sparingly.

## Type
Inter (bundled, OFL) for amounts and headings: `Font.displayBold` (amounts, large titles), `Font.display` (titles);
`tabular` digits on every amount. System font for body text. Never add fontWeight next to a custom face.
Sizes: large title 34 · section 20 · row 16 · secondary 13 · min 12.

## Components
`Group` + `GroupRow` (inset grouped list, 22 radius, hairline inset 58) · `IconChip` (rounded square, white glyph) ·
`ActivityRing` (dot ring, no SVG needed) · `GlassTabBar` (capsule + round Ask) · cards: 22–26 radius, no border.

## Rules (from the skill's pro-rules checklist)
- Touch targets ≥ 44pt iOS / 48dp Android — expand with hitSlop when the visual is smaller.
- Text contrast ≥ 4.5:1 in both themes; icons that carry meaning ≥ 3:1. No meaning by colour alone.
- Press feedback within 80–150 ms; motion off when Reduce Motion is on; one entrance moment per screen.
- Safe areas respected; scroll content padded so the floating tab bar never hides it (≥ 130 bottom).
- Glass only on navigation and controls; solid when Reduce Transparency is on.
- Icons: Ionicons only, filled for selected / outline otherwise, never emoji as icons.
- 4/8 spacing rhythm: 8 · 12 · 16 · 24 · 32.

## Forms and sheets (from step 4, Accounts)
- Every form opens in `Sheet` (`src/components/ui/Sheet.tsx`): title + round close, body scrolls, actions pinned at the bottom.
- `Field`: visible sentence-case label above the box, `money` adds ₹ + number keyboard, hint or error (with icon) right under the field.
- `Choice` for single picks (`tiles` for 3–4 short options with icons); `Toggle` for on/off. Selected state = filled brand pill, never colour alone.
- Save shows a loading button, then a toast with the same verb ("added", "saved", "deleted"). Delete always asks first.
- Each account keeps one identity colour (Chip palette) across its icon, the "where it sits" bar and the balance sheet.

## Charts + icons (more "modern", step 4b)
- `IconChip` is a glossy squircle (soft top light via `linear-gradient`, hairline highlight). `"mci:<name>"` uses Material Community icons for money things Ionicons lacks (bank, cash, credit-card-chip).
- `CandleChart` (`src/components/charts`): money candles from Views, no SVG. Tap/hover a candle and the screen's big number shows that candle ("scrub"); "Back to now" resets. Green = ended higher, red = lower, always with "Up/Down ₹X" in words.
- `Spark`: watchlist-style mini columns in list rows, the latest one solid. Hidden from screen readers (the row already says the amount).
- Range pills ("2 weeks" / "3 months") in plain words, not "2W/3M".

## Today: order of sections (step 4c)
Glance → act → what needs you → what just happened → explore → long term. (ui-ux-pro-max `content-priority`, `primary-action`.)
1. Header + Safe to spend (the one number) 2. Add spend / Scan / Can I afford? 3. Your usuals (one-tap log)
4. **Needs you** (count badge): bill alerts, bank SMS to log, catch-up, month report, reminders — only when there is something
5. Recent 6. This week 7. Up next 8. Your money bento (Accounts tile has a 14-day spark) 9. For you 10. Wealth score, debt plan, investing.

## No AI slop (step 4d) — check every screen against this
Visual
- No pastel candy tiles, no gradient glows or washes, no glossy icons. Colour only for money status and category identity.
- One primary button per screen (filled black/white pill). Everything else is secondary (card-coloured pill) or a row.
- Not everything is a card: lists are grouped rows; figures right-aligned like a ledger. Vary hierarchy with type size and space.
- One motion moment per screen (the main number counting up). No staggered tile entrances.
- No emoji anywhere in the UI or toasts. Icons from @expo/vector-icons only.
Copy
- No em dashes (—) and no "A · B · C" middle-dot chains. Use a comma, a full stop, or a separate line.
- Short and plain: say the fact, then the action. No "Not wrong, just worth seeing", no pep talk, no ✓ in text.
- No explainer paragraphs under charts: a two-item legend instead.
Still to clean (done as each screen is redesigned): 247 middle dots, 134 em dashes, 72 emoji lines across other screens and notifications.

## Motion (step 4e) — react-native-reanimated 4 + gesture-handler, tokens in src/constants/motion.ts
Every motion answers something you did. Reduce Motion turns them off.
- Press: `Tap` dips to 0.97 and springs back (buttons, hero, tab bar, actions). List rows keep the grey highlight instead.
- Tab bar: the selected pill slides to the tab you tap.
- Screens: forward slides in from the right, the old screen parallaxes back; Ask and bank SMS rise from the bottom; auth/app crossfade.
- Sheets: backdrop fades, sheet springs up; drag the top down or tap outside and it slides away faster than it came.
- Numbers: `useTween` rolls Safe to spend / You have from old to new value after you log something.
- Lists: `<Group animate>` slides new rows in, fades removed ones, the rest close the gap (not on first load).
- Candle chart: slide a finger across to read each candle.
- Switches: the knob springs across.

## Goals = Jars (product rule, step 7b)
One goal = one jar. A jar holds cash you put in AND can have investments linked to it (holding.goalId = jar id).
- Jar progress, milestones and the monthly plan use cash + linked investment value (`savedOf`); the plan assumes linked money grows at its expected return.
- Cash only (`balance`) is used for take-out limits, Safe to spend and net worth, so investments are never counted twice.
- The old Invest → Goals move into jars automatically once (useGoalsToJars). Invest shows a Goals card that links to the jars.
- Deleting a jar unlinks its investments; it never deletes them.
- Nothing is hidden: the Jars total counts every investment. Ones not in a jar show as one row, "Not in a jar yet · Sort".
- Sort / "What is it for?" (JarPickerSheet) starts each holding on a suggested jar with the reason in words: liquid/gilt/debt/FD → Emergency fund, gold/silver → Savings, equity → the longest goal.
- Each holding in Invest shows "For: Car" or "Not in a jar. Add to Car?".
- Two jars with the same name → "You have two jars called Savings · Merge" (confirm first; history and investments move, nothing is lost).

## Income that varies (product rule, step 8b)
- A source is "Changes every month" by default; "Same every month" is opt-in and is the only kind with an expected amount and a "still to come" bar.
- Never ask people to guess: `usualOf` learns the range, average and usual pay day from the last 6 full months of logged payments.
- "Got paid" on every source row logs income in one step, with "Same as last time" and "Your usual" amounts one tap away.
- Rows speak in words: "Not paid yet", "Usually paid by the 5th. Got it?", "A lower / usual / strong month. Usually ₹12K to ₹30K".
- Safe to spend only ever counts income actually received, so varying income never inflates it.

## A savings plan never turns Today red (product rule)
- A jar plan needing more than half a month's income is paused: Safe to spend doesn't set it aside (`planTooBig`, `plansPaused`).
- Other plans are set aside only up to half of what is left this month, so there is always money to live on.
- Today shows "Car plan paused this month"; the jar says why and offers "Move to <month>" (about a quarter of a usual month's income) or "Change goal".

## Net worth (step 9)
- Signature: "You own" and "You owe" as two bars on one shared scale, each split by kind with every part named. The gap between them is the net worth.
- One identity colour + icon per kind (cash, gold, investments, loans…) reused in bars, legend and rows.
- Confidence in words on the row ("Old value", "Estimate", "Your value"), never a coloured pill alone.

## Atmosphere and effects (step 9b, replaces the earlier "no glow" rule)
Cards and text stay clean; the life is in the background and in moments.
- `Aura` (components/fx): two soft lights drifting slowly behind the title. Each screen has its colour (Accounts blue, Budgets orange, People pink, Jars yellow, Income green, Net worth indigo; a jar or income source uses its own colour). Today's light is your money status: green, amber or red.
- `Shine`: one sweep of light across the main card when a screen opens. Once, then gone.
- Sections arrive one after another (55 ms apart) on every `Screen`.
- `celebrate()` / toast `celebrate: true`: a short burst of coloured pieces for real wins only (got paid, jar milestone or goal, all settled).
- Tab icon hops when chosen.
- All of it is decoration: hidden from screen readers and switched off by Reduce Motion.

## Net worth v2 (researched: INDmoney, Kubera, Monarch, Copilot, Freenance + ui-ux-pro-max)
- Hero: number + `TrendLine` (line through the months, pulsing latest point, tap to read a month).
- "The balance": own vs owe on one scale. "Where your wealth sits": `Treemap`, with a plain-words warning when 60%+ is in one kind.
- "How long it lasts": 12 month-blocks filled by how many months of spending ready cash, and everything after debts, would cover.
- "Next stop": a path from the last milestone to the next with a marker where you are.

## Bills (step 10a; researched Monarch, Simplifi, Rocket Money, Origin + ui-ux-pro-max)
- Hero: paid this month, with a month rail (a dot per bill placed on its due day, sized by amount, filled = paid, today marked).
- Cash context card: what's due in the next 7 days against what's in your accounts.
- Calendar: each due day carries a symbol (tick paid, dot due, alert overdue); tap a day to list its bills.
- Still to do (10b): BillSheet, LoanSheet and LoanPanel on the shared Sheet; bill detail sections.

## Bill calendar (step 10a, calendar pass)
- A day with bills is a tinted tile: state symbol + short amount (4.1K). State never rests on colour alone.
- Today is outlined, the chosen day is filled and gives one small bounce.
- Arrows look up to 3 months ahead; future months show every bill as "To pay".
- The day panel lists that day's bills with a Pay button. An empty day says what is next and when.

## Bill dates (rules)
- Two kinds of repeat. Calendar bills (monthly, 2, 3, 6 months, yearly) fall on a fixed day. Day-count plans (28, 56, 84 days) run from the day you last paid.
- A day-count plan's next date = the later of its due date and the day you paid, plus the plan length.
- Only bills marked "Records itself" are added on the due day (auto-debits). Everything else waits for Mark paid.
- A missed payment stays as Late until it is paid or skipped. It never vanishes when the month turns.
- The Pay sheet always asks which day it was paid, default today.

## Bills 10b: forms and loan
- Bill, loan and pay forms all use the shared Sheet with Field, Choice, Toggle, Stepper and DayStepper. No form draws its own inputs.
- Stepper (‹ value ›) is for short ordered sets: day of month, month, a past date. Arrows are 44pt.
- Loan card: one cell per EMI when there are 36 or fewer, a single bar above that. Green = cleared, amber = interest, always with words and numbers next to it.
- A screen has one primary button. "I paid this extra" is secondary because Mark paid is the primary.

## Reminders (step 11)
- Top card: today's date, Safe to spend today (rolls), one line of what is due, and a Late / Today / Next 7 days strip. Late is red with an icon, never colour alone.
- Groups: Late, Today, Next 7 days, Later. Each has its count in the title.
- No swipe actions (skill: gesture-conflicts). Tap a row to open its tray: Mark paid (bills that are waiting) or Done, three snoozes, and Open. Every action has Undo in the toast.
- Clearing the last reminder fires the small celebration once.
- Reminder text from every source uses sentences: no middle dots or dashes.

## Reminders v2 (researched)
- The screen answers three questions in order: how much goes out and when, can I cover it, what else needs a look.
- Top card: total to pay in the next 30 days, the next payment, a bar of bank and cash against it, and exactly how much to add by which date. Income can still arrive, so it says so.
- Payments are listed by when they come (Today, Tomorrow, Rest of this week, Next week, Later), each group with its total. Each row: date tile, name, one plain line of what to do, amount on the right.
- Notes where no money moves (update balances, budget, minimum balance) sit apart under "Worth a look" with an icon instead of a date.
- Late payments sit first with their actions already open.
- Optional money (the payoff plan's extra) is listed in grey and never counted in the must-pay total.
- An auto-debit says "Keep it in your bank": its main action is Done, because it records itself on the day.
- Spending reviews and Safe to spend stay on Home, not here.

## Wealth score v2 (researched)
- Five plain questions, 20 points each, on the Financial Health Network's areas (spend, save, borrow, plan and protect): Do you spend less than you earn? Could you handle a surprise? Is your debt easy to carry? Is your money growing? Are you covered if something goes wrong?
- Indian benchmarks: 20 to 25% left over; cushion of 6 months, 9 if income varies; EMIs and interest under 15% full marks, 45% zero (lenders worry above 40%); 20% of income invested; health cover of ₹5 lakh+, term cover of about 10x yearly income when others depend on you.
- Bands with their numbers shown: under 40 Needs care, 40 to 59 Getting there, 60 to 79 Good, 80+ Strong.
- The next step is always the next milestone (1 month of cushion, then 3, 6, 9; invest 5%, then 10%, then 20%), never the whole distance, with the points it adds.
- Each part shows a status word and icon (Good, Okay, Weak, Not scored), not colour alone. Tap a part for what it means, what full marks looks like, and its step.
- Insurance is self-reported in a two-question sheet; until answered, that part is "Not scored" and the score is scaled from the rest.
- Late bills cost 3 points each in Spending.

## Debts (step 13, researched)
- Order: how much you owe and when it ends, the one debt to pay first, card trap with cheaper ways out, how heavy it is next to income, the plan, every debt costliest first.
- Payoff order is a choice between two tiles with the same three numbers (interest, free by, first debt gone): "Save the most" (highest interest first) and "Quick wins" (smallest first). Research: quick wins keep many people going; when shown the interest gap most pick the cheaper order. Show the gap in rupees and let them pick.
- Card balance: show the minimum-due trap (years and interest) next to 12-month ways out with real costs incl. fees and GST (card EMI ~16% + fee, personal loan ~13% + 2%). Tag the cheapest by cost.
- Progress line only once something is paid off; in the first month say the plan has started.
- The order of payoff is a numbered step line (it is a real sequence).

## From your bank + Ask Corpus (step 14, researched)
- SMS: the privacy promise is said in three plain lines with icons (this phone only, bank payments only, nothing saved until you tap Log). Android allows SMS reading only as all-or-nothing, so the promise has to be explicit; Play allows it for SMS-based money management with a declaration.
- SMS items grouped by day. Each: category chip, who it went to, category and account ending, amount. "Show the message" reveals the original so people can check. A likely duplicate (same amount, same day, already logged) gets an amber note and "Skip, it is the same" becomes the main action.
- Where SMS can't be read (web, iPhone), the screen is a paste box with a live preview row.
- Ask: rules, not AI; said up front. Welcome shows example questions in three groups (spending, saving and income, today/bills/people). Each answer leads with the one number, a sentence, a small ledger, an Open button, and 2–3 "Ask next" chips that follow from that answer (Google conversation design: suggestions relate to the last response).

## Safe to spend + Can I afford it (step 15, researched)
- Safe to spend sheet is a cascade (skill: waterfall for components adding up to a total): what came in, then each thing taken out with its sign, an icon and a bar of what is left after it, then "Left for N days", then shared per day, minus today, equals today's number. One-number apps like PocketGuard confuse people when the inputs aren't shown; ours shows every input.
- Can I afford it: price and what it is, Pay in full / On EMI, answer as you type. The verdict is a pill with word + icon + colour, then the one number (a month or a day left), then plain lines.
- Two research-based nudges: the price in days of usual income, and for unplanned buys a pause (a day from ₹5,000, a week from ₹25,000) because waiting lets the urgency fade.
- "Save for it" (start a jar) sits in the sheet footer only when the answer is Not yet.

## Add and Edit (researched)
- Goal: an entry in under 5 seconds and 3 taps (trackers people abandon take ~30 s with many fields). NN/g EAS: eliminate, automate, simplify.
- Amount first and big, then "What was it?" right under it (typing it picks the category from past entries), then the day as pills: Today, Yesterday, Earlier (opens a day stepper).
- Usuals row when the amount is empty, matching past notes while typing; both fill everything in one tap.
- Save button names the amount ("Save ₹120") and, when off, says why ("Enter an amount", "Pick a category").
- No blocking pop-ups: saving shows a toast "Saved: ₹120 on milk" with Undo; Edit saves and returns with a toast; Delete can be undone.
- Add and Edit share one AmountCard so they look and behave the same.

## Add v2: payment-app feel (user asked: premium, Gen Z, animated)
- No custom keypad (user rejected it): the phone's own number keyboard opens straight away. An invisible input sits over the big animated digits, so tapping the amount opens the keyboard.
- Amount is huge with Indian commas; each digit springs up into place and pops out when deleted; the size steps down as it grows; a blinking caret.
- Spent / Money in is a sliding pill that turns green for money in, together with the amount and the background.
- The background glow takes the colour of the picked category and cross-fades when it changes.
- Categories are one swipeable row; the picked one lifts with a ring in its own colour.
- Save is never a dead button: tapped too early it shakes the missing part (amount or categories) and its label says what is needed. After saving it turns green with a tick, money in gets a small colour burst, then the form clears.
- Everything respects Reduce Motion.

## SVG (react-native-svg 15)
- Rings (ActivityRing) are one SVG stroke with round caps and a soft gradient in their colour; they sweep to their value (900 ms ease-out), still under Reduce Motion.
- Add shows "what this does to today": a half-circle gauge around the amount, green to amber to red against today's safe-to-spend, a knob at the end, and the words under it ("Leaves ₹31 for today", "₹120 over what you can spend today"). Only for Spent, only when Safe to spend is known.
- Put accessibility props on a wrapping View, not on <Svg> (web warns).
- SVG is native: the phone needs a new dev build after it was added.

## Insights (researched)
- A month told as a story: the headline first (spent so far, change against the same days last month, where it went), then "What stands out" as swipeable one-idea cards, then detail. Research: recaps people engage with are personal, give context to every number, and read from one screen; finance recaps should help habits, not shame.
- Donut only for ≤ 5 slices (top 4 + Everything else) with a legend of label, % and amount next to it; slices sweep in.
- Month switcher is a row of pills that opens on This month.
- Trend lines use monotone curves (no overshoot: never draw money that isn't there) with soft gradient fills that draw in; months are tappable pills under the chart, legend above.
- Sections fade up one after another when the month changes.

## Invest (broker-style, step 16)
- Layout follows Groww and Kite: market strip on top, one portfolio card (Current value; Invested, Total returns, 1D returns in three ruled cells), then tabs.
- Tabs: Holdings, Watchlist, SIPs, Analysis. Sliding underline, sticky under the header while scrolling.
- Holding row: name and quantity left, a 1-month sparkline in the middle, value and P&L right, LTP and day change on the second line. The LTP flashes green or red when the price moves.
- Sort chips on Holdings: Current value, Returns %, Today, A to Z.
- Charts: StockChart (gradient area, dashed base at previous close on 1D, drag to scrub). The big price follows the finger and the line under it shows the change from the start of the range and the time.
- Green and red only mean up and down against a stated base. Never decorative.
- Copy: "+₹1,240 (+2.10%)", no arrows or triangles, no middle-dot chains.
- Step 16b (Groww and Angel One patterns): the portfolio card is label-left, value-right rows (Invested, 1D returns, Total returns, XIRR), as on Groww. An eye toggle hides rupee amounts but keeps percentages, as on Angel One.
- Rows show "LTP ₹152.81 (−1.89%)". Watchlist rows show the change in points and percent. Tapping the chosen sort again reverses it.
- Stock sheet: "Performance" with today's and the 52-week low and high on a grey track with a triangle marker, and sentence-case labels (no ALL CAPS). "Your investment" lists Shares, Avg. price, Current value, Invested, Total returns and 1D returns.
- Tab switches stay near-instant (120 ms). Groww users complain about slow tab animations.
- Pull down to refresh prices.

## Settings (step 17)
- Follows Android's settings guidance: a short overview where every row shows its current value, and you tap a row to change just that one thing.
- Each value sheet has its own Save button. Switches save the moment you flip them. There is no page-wide "Save changes".
- The reminder choices (how often, briefing time, quiet hours, the 7 switches) are one level down, in the Notifications sheet. The overview row sums them up, for example "Everything. Briefing at 9 AM", "7 on".
- Groups: profile card, Money, Bank SMS, Alerts, Look and privacy, Your data, then Sign out and Delete account. Labels are sentence case with no ALL CAPS section labels.
- Switches use the shared spring SwitchKnob, and the whole row is the tap target.

## Sign in and Create account (step 18)
- One AuthScreen for both, switched by a segmented control. Everything above the card is centred: the app icon, then the "Corpus" wordmark in Bricolage Grotesque Bold (Font.brand, used only for the wordmark), then a one-line tagline, then a "safe to spend today" arc that tracks the form: ₹0 at the start, one step for each finished field up to ₹48, then ₹100 when you press the button. It drops back to ₹48 if sign-in fails.
- Form research (Baymard, web.dev): no confirm-password field, a show-password eye instead. Autofill hints are set (email, current-password, new-password). The keyboard's Next and Go keys work. Errors sit under their field.
- Forgot password sends a Firebase reset email. The message never says whether the email has an account.
- Sign up shows a privacy policy link. The wordmark is "Corpus" in sentence case on both the splash and the sign-in screen.

## Setup (step 19)
- Six steps, each a big plain question with one line under it and no ALL CAPS eyebrows. A single progress bar springs forward, and steps slide in from the right going forward and from the left going back.
- Pick cards: the whole card is the tap target, with a square check for "pick all" and a round dot for "pick one". The chosen card gets a ring, and the "what this means for you" line opens only once chosen. Suggested options get a small green "Suggested" pill.
- The budget step shows the live daily number (budget ÷ 30) and what is left to save, so the choice feels concrete.
- The review uses the same Group lists as Settings. The welcome step's promise list (icon + title + text rows) was cut as filler, along with its incorrect "no SMS reading" line.
- Step 19b: each step has its own Aura colour (teal, blue, green, orange, yellow, purple), which crossfades as you move. The first step greets you in the Bricolage wordmark font ("Welcome to Corpus" becomes "Hi, Logesh" as you type).
- The budget step has a drag slider in ₹500 steps (a screen reader steps it by ₹500), three preset buttons and a spend / save split bar, all moving the live daily number. Check marks spring in when you pick.
- The review opens with DailyGauge (shared with sign-in in components/charts): the ring sweeps and the daily number counts up together, then the Income, Budget and Jars groups arrive one after another. Finish fires celebrate().

## Jars (step 20)
- LiquidJar (components/charts) is a glass mason jar drawn in SVG. The liquid inside, in the jar's colour, rolls in a slow wave and springs up when money goes in.
- Built from moving layers, not an animated SVG path, because animated path shapes do not render on web. Still under Reduce Motion, and hidden from screen readers.
- The Jars list is a two-column grid of JarTiles: the jar, the name, the amount in bold, "62% of ₹84K" and a thin bar in the jar's colour. The + sits outside the tile's tap area. Tiles arrive one after another.
- The jar detail hero is a large centred jar, 120 × 156, with the amount counting up under it.

## Income (step 21)
- Each income source has its own colour, assigned in the order it was added (sourceColor), so two clients never share one. The same colour shows on the list icon, the progress bar, the donut slice and the detail page.
- The hero adds a donut of this month's money by source, with a legend of name and %, plus a grey "No source" slice. That sits above the 6-month bars.
- The "Got paid" pill is filled while a source has not paid yet this month and plain once it has, so the list shows who is still to pay. The detail page's Got paid button takes the source's colour.

## Year report and Tax summary (step 22)
- Both use the shared Screen frame, Stepper and Segmented. All ALL CAPS section labels, "·" chains, arrows, "⬇" and "•" are gone.
- Year report: the hero is what you saved, big, with "32% of what came in" and an Earned / Spent / Invested strip. Below it: the AreaTrend chart (tap a month for its numbers), a "Where it went" donut with legend, Biggest spends as GroupRows with category icons, a "Look closer" group (last month's review, Tax summary), Data health, and Export rows with a CSV tag.
- Tax summary: the hero is the ITR due date and the days left. Then cards with a title and a pill (Schedule CG, Other sources, Old regime only) and label-left, amount-right lines. Capital gains has a real "Download for your CA" button. "Before you file" is a list with an icon on each row.
- Fix: Screen keyed flattened fragment children by their own keys, which clashed (".0" twice). Keys now include the position.

## Category detail (step 23)
- Shared Screen frame with the category's colour as the Aura. The hero has the category icon, the month name, the amount counting up, "N spends, about ₹X each", and a comparison in words ("12% more than Oct 1 to 22", red for more, green for less). No ▲▼ arrows.
- A limit bar in the category colour (red when over). With no limit, a "Set a monthly limit" button goes to Budgets.
- Last 6 months uses MonthBars, which now has optional selected / onSelect so the page controls the month. A dashed "Usual" line marks the 5-month average.
- New "Where it went" card: notes that repeat or take 20% or more of the month (Swiggy, Uber), with a bar and "5 times, 40% of food".

## Whole-app copy pass (step 24)
- Every user-facing "·" chain, "—", ▲▼ → ⬇ ↻ ✓ and emoji in screens, sheets, toasts, phone notifications and notification buttons was rewritten as plain sentences or commas. Ups and downs are said in words ("12% more than Oct", "up 3").
- ALL CAPS labels became sentence case (form labels, report card labels, Toast actions), and the shared form-label style lost its letter-spacing.
- Removed dead code: GoalSheet (emoji goals, already moved to jars), ScreenHeader and SectionLabel with their styles, and four unused style files.
- Left as they are: "—" as the empty value in number cells, and arrows inside code comments.

## Insights v3 (step 25)
- The hero (spent, change, donut, came in / kept / % of income) stays on top. Under it a sticky switch for Overview, Spending, Income and Trends, so each view is one short scroll.
- Overview: "Where the month is heading" (month-end estimate that counts one big spend once, a budget bar with a tick for today, and how much a day keeps you inside), What stands out, Where your income went.
- Spending: Where your money went, Day by day, "Your week" (average spend per weekday over 3 months, the costliest day in orange, said in words), "Small spends add up" (spends under ₹200), Biggest spends.
- Income: Where it came from, "How much you kept" (savings rate per month, green at 20% or more, yellow under, red when negative).
- Trends: Last 6 months, "Against your usual" (categories up or down at least ₹300 against the 3 months before, over the same days; tap to open).
- Step 25b, more visual: PillTabs (components/ui) has icon-over-word tabs with a filled pill that springs across.
- BurnChart (components/charts) shows your spending adding up day by day as a drawn line with a gradient underneath. A dashed line is even spending to the budget, and a dotted line runs to the month-end estimate. Green when you finish under budget, red when over, and the card says the same in words.
- Weekday and "kept" bars grow up one after another. Small spends show as a grid of dots, one per spend, that pop in. "What stands out" cards use the pastel tones with a solid icon square.
- Step 25c, futuristic: RadialRings (components/charts) shows the top 4 categories as concentric rings of light, each a gradient from white into its colour, with a soft wide copy underneath as a glow. They sweep in one after another and replace the hero donut on Insights.
- BurnChart got a glow under its line and a pulsing "you are here" ring on today. That ring is an Animated.View, because animated SVG radius does not render on web.
- PillTabs uses an indigo-to-teal gradient pill with a coloured shadow. Bars have a light catch at the top. Small-spend dots glow. Insights cards have a hairline edge, and the Aura is indigo with teal.
- Web note: never use SVG rotation/origin props (they turn into an invalid DOM transform-origin). Use transform="rotate(-90 cx cy)".

## Today hero, futuristic (step 26)
- The daily number now sits inside large rings of light (RadialRings with a set fraction per ring): the outer ring is money used, in the status colour on its own tint, and the inner ring is days through the month in blue. Behind them a halo ring in the status colour slowly breathes.
- The status pill sits centred above. "You can spend about ₹220–280 today" sits inside the rings, sized to fit, with the context line, chips and legend centred under it.
- "Add spend" casts a soft glow in the brand colour. The secondary buttons and every Group card in the app now have a hairline edge.
- Step 26b, Today layout: hero ring (196, so Add spend is on the first screen without scrolling), then Add / Scan / Afford, then the pulse strip (three tiles: Spent today, This week, next bill with days to go; each opens its screen), then your usuals, then Needs you, Month review, Up next, This week, Your money, Found for you, progress (Wealth score, Debt plan, SIPs), and Recent last.
- This week: gradient bars grow in, today is orange with a glow, the rest indigo, and a dashed line marks your average day.
- Your money is now a two-column bento of tiles: icon, a 14-day spark, the label, the figure in bold (₹ amount or %), and a status line or alert. "Spent today" moved from the hero chips to the pulse strip.
- Step 26c, "Your numbers" (Today, right under the tiles): a sideways row of curiosity cards, each with one number and one sentence about what changed.
  - Net worth leads: wider, with an indigo edge, a glow and a gradient wash. It shows the change since last month's snapshot and a spark.
  - Then: Wealth score (with the change since last month, or the next step), This month vs last (same days, two bars), Kept this month (%), Closest jar goal (liquid jar), and Debt-free by.
  - The Wealth score card lower on Today and the Net worth tile in Your money were removed, since they now live here.
- Step 26d, Your numbers as holo cards on a loop:
  - Each card is dark glass in either theme. It has a radial glow in its own accent (net worth indigo, score purple, month orange, kept teal, jar yellow, debt pink) from the top-right, a faint display grid, a gradient edge from its accent to teal, a coloured shadow and a glowing dot by the label. Numbers are white.
  - The row glides left on its own at 26 px a second and loops through a second copy, like a train. Touch or swipe to take over; it waits 2.5 s after you let go before gliding again. It never moves on its own under Reduce Motion, and the copy is hidden from screen readers.

## Month Wrapped (story)
- Route `/wrapped?month=YYYY-MM` (defaults to last month), opens with a fade. Screen in `src/screens/wrapped/WrappedScreen.tsx`, data in `src/utils/wrapped.ts`.
- Always a dark stage (`Corpus.bg` in dark, `Corpus.text` in light) with `Corpus.sheen` text and an Aura that changes colour per card.
- Story controls: segment bars at the top, 5.2 s per card, tap the left third to go back, anywhere else for next, hold to pause. Reduce Motion stops auto-advance.
- Cards appear only when there is data: intro, spent, top category ring, biggest day, your regular, no-spend calendar, little things, kept ring, net worth, wealth score, badge.
- Big numbers count up with `useTween` at `Type.story` (64, new token).
- Badge is a persona picked in priority order (Saver, Comeback, Minimalist, Tracker, Steady Hands, Snacker, Just Getting Started).
- Share sends percentages and the badge only, never amounts. Web uses the browser share sheet, or copies the text.
- Entry points: "Play your {month} Wrapped" on the Today month card, and a Wrapped button in the Insights header (plays the month being viewed).

## Year heatmap ("Your year in days")
- `src/components/charts/YearHeatmap.tsx`, data from `src/utils/yearDays.ts`. One column per week (Monday first), 53 weeks, scrolled to today. Cells 13 px with a 3 px gap.
- Dark card in both themes (same stage as the Today number cards) so the colours glow. New `Heat` tokens: four greens, four oranges, and one red for over budget.
- Two views. Good days: brightest green means nothing spent, then three steps under the daily budget (monthly budget split across the month's days, or your usual day when no budget is set), red means over. Spending: four orange steps by quartile.
- Stats on top: current run of days at or under budget, best run, no-spend days. Today's cell pulses (off with Reduce Motion). Tap a day for the date, amount, entries and how many times over budget.
- Days before your first entry show as empty outlines, so a new user does not see a wall of fake "no spend" days.
- Placed first in Insights > Trends, and in the Year report after Month by month.

## PillTabs, futuristic pass
- Dark capsule in both themes. The lit pill stretches: leading edge springs fast, trailing edge catches up, clamped inside the capsule.
- Each tab has its own colour pair; colour layers crossfade by position, so the pill changes colour as it slides (Insights: indigo, orange, green, teal).
- A short bar marks the active label; the active icon lifts a little. No looping sheen, no glow (the user called those AI slop).

## Insights content: impressive through interaction, not decoration
- Rule from the user: no glows, dot grids, scan lines or other background effects. Make the data itself do more.
- Hero amount is an Odometer (`components/ui/Odometer.tsx`): digits roll to the new value when you switch months, matched from the right.
- Day by day (`DailyChart`): drag across the bars (or tap) to read any day. Readout shows the day, its amount, and how much had gone out by then with the share of the monthly budget. A thin crosshair marks the day. Bars rise from the baseline when the month changes.
- Where your money went (`CategoryBars`): bars grow in on month change. Tap a row to open it in place: the last 6 months for that category (this month in its colour), usual monthly amount and how far above or below, the top 3 things by note, and a link to all entries. Changes above 200% show in rupees.
- Your week (`Weekdays`): tap a day; the line under it says the average, how it compares with your usual day (for example 2.3x), and what it mostly goes on with the share.
- Small spends (`SmallDots`): one dot per spend in its category colour, no glow. Tap a dot for what it was, the date and amount. A line projects the month over a year and what skipping half would keep.
- How much you kept (`Rates`): dashed 20% line; tap a month to switch Insights to it; the line under shows in, out and kept for the month on screen.
- Where your income went (`CashFlowBar`): fills from the left; tap a part or its row to pick it out, with one sentence on what that part means.
- Where your income came from (`IncomeSources`): bars grow in.

## Your numbers, soft redesign (replaces the holo train)
- The user found the holo cards (glow, grid, gradient edge, glowing dot) AI-looking and the looping train hard to swipe.
- Each card is a soft pastel surface from the `Pastel` family (net worth lilac, score sky, month peach, kept mint, goal butter, debt rose), the same family as the Insights notes. Text and pictures use the card's own ink, so nothing glows or clashes. Up and down are shown by a small arrow chip and the words, not by red and green.
- Layout: label with a small corner arrow (it opens), big number, one line, picture pinned to the bottom (area line, ring, two bars, jar, or a meter with a 20% tick).
- Swiping is a native horizontal scroll that snaps one card at a time (`snapToInterval`, `disableIntervalMomentum`; CSS scroll snap on web). The next card peeks in so you know there is more.
- It glides to the next card every 5 s and back to the first at the end; it waits 7 s after you touch it. Reduce Motion stops it. Page dots under the row stretch with the scroll position.
- Cards use `minHeight` (not a fixed height) with overflow hidden, so long lines never push the picture over the text. A card can set `side` to put its picture next to the number (Wealth score ring). The score line keeps only the first sentence of the next fix.
- Each card has a quiet background picture (`CardArt.tsx`), original SVG shapes in the card's own colour at low opacity, anchored bottom right so the words stay clear: hills and a moon (net worth), a dial (score), a low sun with bands (this month vs last), a sprout (kept), stacked coins (goal), steps down to a flag (debt-free). No photos to load, works in both themes.

## Your money (Today), upgrade and placement
- Moved up to sit right under Your numbers: first the figures you are curious about, then where your money lives. It was below Up next and This week.
- Layout: Accounts leads across the full width with the money you have in big type (and a 14-day spark when balances moved); Budgets, Jars, People and Income sit in a 2 by 2 grid under it. No more odd fifth tile.
- Each tile: coloured icon, name and a chevron, then the figure and a short line saying what it means ("used, ₹2.96K left", "saved, 3% of goals", "to pay back, ₹10K to get", "came in this month"). Budgets and Jars get a thin progress bar. Alerts (old balances, over budget, time to repay) turn the line amber or red with an alert icon.
- Data now comes as separate `figure` and `status` instead of parsing one string.

## Today, second block: usuals, needs you, up next, this week
- Your usuals: small cards (icon, name, amount, a plus) in a row that runs to the screen edge, ending in a dashed "Other" card that opens Add. Tapping logs it and the card shows a green tick and "Logged" for a moment. Header says "One tap logs it".
- Needs you: one shared card look (`needStyles` in CatchUpCard): icon, what it is, one action. Catch-up card says "Last entry 18 Nov" with a "Catch up" button. Money reminders: icon header with the count, rows with a status tag (Overdue, Today, Soon, Later) instead of coloured dots.
- Up next: a short calendar. Each bill has a date block (day and month) on the left, turning amber when due today or tomorrow; the total due this week sits by the heading; the footer reads "All bills, ₹x a month".
- This week: no black tracks, no glow or sheen. Bars only on days with spending (today orange, other days indigo, amount above each), a short grey dash for days with nothing, a faint dot for days still to come. The total is big, with a line comparing last week up to the same day (amber when more, green when less).
- Your usuals removed from Today (the user found it didn't make sense there). The same one-tap picks still show on the Add screen as chips when the amount is empty, which is where you are when you log.

## Today, last block: up next, for you, debt plan, recent
- SIPs due in the next 7 days now sit in Up next next to bills, with a green date block and "SIP, in 6 days"; the heading shows what goes out this week. The separate "SIPs. Next ₹200 on 1 Dec" link card is gone.
- For you: icon and title on one line, the body and actions indented under the title, actions as small pills (filled for the main one, outlined for the other) instead of two full-width buttons. "2 more" opens the rest in place.
- Debt plan card shows only when it needs you (a debt just cleared, this month's extra payment to confirm, or a debt that won't clear) and now sits in Needs you with the shared card look. The debt-free date already lives in Your numbers, so the always-on card was a repeat.
- This week shrinks to a slim row of dashes when nothing has been spent yet.
- Recent shows the day for older entries: "Food, Wed 18 Nov, 9:11 pm", "Yesterday, 9:11 pm".

## Today hero, upgraded (kept the rings)
- Font: Instrument Serif italic (`Font.serif`, loaded from @expo-google-fonts/instrument-serif) for the one soft word, "to spend", under the amount. Never body text.
- Status chip now says how far ahead or behind you are: "On track, ₹1,205 ahead" (money left against what would be left if every day cost the same), with a small dot.
- Dial: one tick per day of the money month around the rings. Past days light up one by one as the rings sweep in, today is a longer bright tick, days ahead stay faint.
- Even-pace dot: a white dot on the money ring at the share of the month gone. Ring short of the dot means you are ahead. The legend explains it ("Even pace").
- Jarvy (`components/fx/Jarvy.tsx`): tiny jar in the top right, liquid = money left, eyes = mood (happy when well ahead, calm, look when tight, worried with a sweat drop when over, sleepy). One blink on arrival, nothing loops. Eyes use `Corpus.jarInk`.
- Under the dial: one sentence ("You're ₹1,205 ahead of an even month.") and a stats strip: Left this month, A day from here, Kept for bills or jars (or Spent today). The old chips are folded into one quiet note line.
- Fixed nested buttons in Up next: the card is a plain container; each bill row, SIP row and the footer is its own tap target.

## Today: month sentence, sticky note, tickets (from style board version 4)
- Month sentence (`MonthSentence.tsx`) under the three quick tiles: "November so far: ₹7,545, mostly [Bills] and [Shopping]. You kept 48% of what came in." Words laid out one by one so pills wrap with the text; punctuation hugs the word before it. Numbers get a marker colour (`Marker.fact`, `good`, `look`); category pills open that category for this month.
- For you is a yellow sticky note (`Note` tokens, same paper in both themes) with a strip of tape, tilted 1.2 degrees, one tip at a time with "1 of 3" and "Next". Actions are a filled ink pill and an outlined one.
- Up next bills and SIPs are ticket stubs: the date on a tinted stub (amber when due today or tomorrow, green for SIPs), a dashed tear line with two notches, then name, when, amount. "All bills, ₹x a month" sits under the tickets as a plain link.

## Your money, upgrade 2: a picture in every tile
- Tiles take an optional `visual` (drawn along the bottom) and `corner` (replaces the chevron), exported from `Shortcuts.tsx`.
- Accounts: one bar split by account (biggest first, each its own colour), the top three named under it ("Bank account ₹5K, Cash ₹100"), and card dues on their own red line ("₹25K due on SBI").
- Budgets: a bar with a white tick at the even pace for today's date; the line says under, on or ahead of the even pace, amber when ahead, red when over.
- Jars: a small liquid jar in the corner filled to your goals' progress; the line says "goals not started yet" at 0%.
- People: the net in big type ("₹40K, you owe, all in") with a two-sided bar, green for what you get and pink for what you pay, each labelled.
- Income: three small bars for the last three months, this month solid.

## Insights: talking hero, receipt, story badge
- Hero reads "You spent / ₹7,545 (rolling digits) / so far." with "so far." or "in October." in the serif italic.
- Where it went is a receipt (`Receipt.tsx`): header with the dates ("1 to 26 Nov. Tap a line"), each category name joined to its amount by a dotted leader, a dashed rule, "Total spent", and a torn zigzag bottom edge. The rows still open in place.
- `WrappedPromo.tsx`: lilac card "Your October story" with a round yellow "open me" badge (text around the edge, gift in the middle) tilted like a sticker. Shown on Overview for any past month you open, and for last month during the first 10 days of a new month. Opens /wrapped for that month.

## Challenges
- Five short goals, checked automatically from what you log (`utils/challenges.ts`), saved in `settings.challenges` (active, at most 2, and done):
  - 7 days under budget: each day at or under the daily budget (monthly budget split over the month's days, or a usual day over the last 30 days). Autopay bills don't count.
  - No-spend weekend: the next Saturday and Sunday with nothing spent.
  - No [shopping, food, fun or travel] for 7 days: you pick the category.
  - Log every day for a week: at least one entry each day.
  - ₹1,000 into a jar within 14 days: net jar deposits.
- Card (`ChallengeCard.tsx`): the yellow sticky-note paper, tilted slightly, with a "Challenge" tag, days left, the title, a big count (Bricolage) and one round mark per day: filled with a tick when passed, red with a cross when missed, dashed for today, faint for days ahead. Money challenges show a bar instead. Won: "Collect badge" (confetti, moves to badges). Missed: "Start again" or "Let it go".
- Screen /challenges: intro line, the running ones, "Pick one to start" with a Start pill on each, then "Your badges", round stickers tilted at different angles, locked and dashed until earned, with a 2x count when earned again.
- Today: the first running challenge shows as a compact card under the month sentence; with none running and none earned, a "Try a 7-day challenge" row links to the screen.
- Challenges, round 2 (UI and UX):
  - Each challenge has its own pastel tone, a length ("7 days") and a level (Easy, Medium, Hard).
  - Screen: a yellow hero "Small wins, *every week.*" with Jarvy, a stats strip (badges x/5, running x/2, finished), the running cards, then "Pick your first" as a swipeable row of tall cards in each challenge's tone: the badge you'd earn, length and level chips, title, what counts (with your daily budget for the budget one), category chips for the skip one, and a full-width Start. A "badge shelf" sets the badges on two planks. Three small steps close the page: Pick one, Live as usual, Corpus checks each day.
  - Today: with nothing running, a yellow `ChallengeInvite` banner ("Try a 7-day challenge", Pick one) with three badges fanned out on the right, placed right under the month sentence. With one running, the yellow challenge card sits there instead.
  - Badges under 70 px show only their icon.

## Today polish pass (26 Nov)

Small fixes, section by section. No new components.

- Header: greeting and name on the top line, then "Today" with the short date beside it ("Thu 26 Nov").
- Hero: the budget note now reads "Set by your monthly budget, which is lower than what came in".
- Your money: Jars status reads "saved, goals at 0%". Income bars show the amount above each bar.
- Money reminders: a shortfall for the next 30 days is no longer marked Overdue. It shows "Plan ahead" in amber, titled "short for bills and card dues".
- Up next: smaller ticket notches (14px) and 12px between tickets.
- This week: when nothing is spent yet, the empty bars are hidden; only the total and the last-week line remain.

## Subscription radar (27 Nov)

New screen at /subscriptions: every plan you pay for again and again in one place.

- What counts: bills that aren't loans, rent, utilities, insurance, fees, tax or SIPs, and aren't variable or fixed-term. Plus repeating payments found in your spends that aren't bills yet (from detect.ts).
- Radar dial (lilac hero): the next 30 days as a clock face, today at the top, going clockwise. Each plan is a dot on the day it charges, bigger when it costs more; found-but-not-a-bill dots have a dashed edge. Tap a dot and the centre shows its name, amount and when. Otherwise the centre shows the monthly total with "a month" in the serif. Dots pop in one after another once; nothing loops.
- Stats strip: a year, a day, share of your pay (or the plan count when there's no income).
- Price went up: a sticky note per bill whose last charge was more than 3% above the one before.
- Found in your spends: dashed cards with "Add as a bill" and "Not a plan" (same dismiss key as For you).
- Your plans: costliest first, the charge and the yearly cost, a thin share bar (hidden with one plan). Paused plans sit below, dimmed, with what pausing saves a year.
- Ways in: a lilac Subscriptions card on Bills (replaces the old "entertainment subscriptions" sentence) and a line under Up next on Today when you have any.
- Logic in src/utils/subscriptions.ts (subscriptionRadar, isSubscription, usualIncome).

## Add tab pass (28 Nov)

- Categories: a grid of four instead of a sideways row, so all eight spend categories are in view (income's four fit one row). The picked one still lifts and gets a ring; the shake on a missing category stays.
- Safe-to-spend line under the arc: a small Jarvy (32px) replaces the dot. Its jar holds what's left of today and drains as you type; eyes go calm, then look when it takes over 75%, then worried past the line. Colour follows the arc tone. TodayArc takes a `jar` prop, so other uses keep the dot.

## Invest tab pass (28 Nov)

The first try (a put-in vs grew bar with a key) was the generic dashboard look and was dropped. Invest now uses the same objects as Today:

- Header: "Invest" uses the large bold title like Insights and Today.
- A talking sentence under the portfolio card, the same MonthSentence as Today: "So far: You put in ₹5,108. It grew ₹223, and [Parag Parikh] did the most." Numbers get the marker highlight (green for a gain, amber for a loss). The holding is a pill in its sticker colour; tap it to open that holding. Hidden when amounts are hidden.
- Holdings: each row starts with a round, slightly tilted sticker with the initials (PP, SI, KG), coloured by asset type: funds lilac, stocks and ETFs sky, gold butter, crypto peach, NPS rose, FD, EPF and PPF mint. Names and the units line wrap to two lines.
- SIPs: "SIPs coming up" as ticket stubs, the same Ticket as Up next on Today (green stub with the date, perforation, notches). Tap one to open that SIP. The "did it go through?" check stays as a card above the tickets.
- The sticky tab bar stays at index 4: the sentence slot is always a View so the index doesn't shift.

## Holding logos (28 Nov)

- The holding sticker now shows the real logo when there is one: the icon sits on a white round badge with a ring in the asset type's colour, tilted like the initials sticker. If there is no match, or the image fails, the initials sticker shows instead.
- Matching (src/utils/logos.ts): mutual funds and NPS by fund house words in the name (about 45 houses); ETFs by symbol (anything ending in BEES is Nippon India, SETF is SBI, and so on); about 150 bigger NSE companies by symbol; the top coins by CoinGecko id; FDs by bank name; EPF to the EPFO. PPF and small companies keep their initials.
- Privacy: in the app the icon comes through our own /api/logo function on Vercel (api/logo.js), which asks Google's favicon service and caches the result for 30 days. Only a website name goes to the server, never the user's data, and no outside service sees which holdings a person has. While developing on localhost the icon loads from Google directly, because the function only exists once deployed.

## Settings pass (29 Nov)

- Profile becomes a lilac member card: "Corpus member" label, Jarvy tilted in the corner (happy when you have a logging streak), your name large with a small pencil, email under it, a dashed tear line with notches like the bill tickets, then three facts: member since (from the account's creation date), entries logged (says "entries, past year" once the account is older than a year, since it counts the last 12 months), and the logging streak ("Start today" at zero). Tapping the card still opens the name editor.
- Footer: a dashed "Private by design" stamp: no bank logins, no ads or trackers, receipts and bank SMS read on the phone, then the version.
- The settings rows themselves are unchanged.

## Bills pass (29 Nov)

- Hero: a talking headline with one soft serif line, in three states: "All paid / for November." with "₹4,490 across 2 bills"; "₹1,200 / still to pay." with "₹x of ₹y paid so far"; "Nothing due / this month." The month rail and the usual month and year strip stay.
- The loan notice is now a yellow sticky note with tape ("Worth a look / ₹36,046 still owed / interest still ahead, paying a little early cuts that") and a dark button that opens the loan ("See how with EMI").
- Bill rows: the category icon is replaced by a date stub for the next payment (day and month) with a dashed tear line, like the tickets on Today. The stub is green when paid this month, amber when the row's status is a warning, red when late, grey with a pause sign when paused, neutral otherwise.

## Reference picks (29 Nov) and Jars tiles

From the three reference shots the user shared, kept: bright pastel tiles on the dark background with dark ink (like the lilac and yellow tiles), a status pill at the top of a tile, rows of rounded pips for progress, an illustration peeking in from a tile's corner, a name with a small chevron, a week strip of day capsules, and an avatar sitting in a notch cut into a card. Left out: 3D renders, ALL CAPS labels, glows, the light theme.

- New token `PastelBright`: the light pastel set, used for tiles that stay bright paper in dark mode too.
- Jar tiles: bright paper in the jar's colour (the six jar colours map to butter, mint, sky, lilac, peach, rose). A status pill at the top ("62%", "Goal reached", "Growing", "No goal"), the name with a chevron (wraps to two lines), ten pips for progress right under the name at full width, and the amount large at the bottom with "of ₹63K" under it. Jarvy peeks in from the bottom-right corner, filled to the goal level: asleep when the jar is empty, calm while saving, happy when the goal is reached. The + button is a dark circle in the tile's ink colour.

## Background: paper band instead of glow (29 Nov)

- Pushed screens (Screen component) no longer have the two drifting lights (Aura). Instead a flat band of bright pastel paper sits behind the large title, in the screen's colour family (picked from the tone's hue: rose, peach, butter, mint, sky, lilac; greys get lilac). It has 40px rounded bottom corners and scrolls away with the page; the first card overlaps its bottom edge, so cards sit on the colour like the references.
- The title and subtitle on the band use the paper's dark ink (new `ink` option on the nav chrome).
- The screen's icon sits in the band's bottom-right corner, 168px, tilted -14deg, at 30% in the paper's icon colour, like a big sticker (Bills: receipt, Jars: flask, Subscriptions: radio, Challenges: trophy and so on). Screens can pass their own `icon`.
- The four tabs use the same band now (shared PaperBand component in src/components/fx/PaperBand.tsx, with paperOf and paper helpers):
  - Today: the paper follows your money, mint when on track, butter when careful, rose when over, lilac before there's data. The header (greeting, "Today", date) takes the paper's ink. No icon sticker; Jarvy is in the hero.
  - Insights: sky paper with a bar-chart sticker; the month pills sit on its lower edge.
  - Add: the paper takes the colour of what you're logging (sky by default, peach for Food, mint for Money in and so on) and changes as you pick, with a short fade.
  - Invest: mint while the portfolio is up, rose while it's down, with a trending-up sticker. The market status line on the paper uses the ink colour so it stays readable.
- Aura is still used on sign-in, onboarding and Wrapped.

## Scroll fix and more reference pieces (29 Nov)

- Fix: Insights and Invest went back to a plain ScrollView. The animated scroll view broke their sticky tab bars on web (the tabs jumped to the top early and covered the cards). The paper band now follows the offset through onScroll and setValue instead.
- Today, This week is now a week strip (from the references): seven day capsules Mon to Sun, today filled in the text colour, a dot on days you spent (orange today, indigo other days), days to come faint. Tap a day to read it under the strip ("Wed 26: ₹350 on 2 entries", "Today: nothing spent"). The header row opens Insights; the capsules are their own buttons (no button inside a button).
- Your numbers: a status pill at the top right of each card, outlined in the card's colour, replacing the corner arrow when there's something to say: Net worth Growing or Dipped, Wealth score Strong, Good or Building, This month vs last Watch or Lighter, Kept Healthy, Okay or Short, Debt-free Shrinking.
- Settings: Jarvy sits in a round notch cut into the member card's top-right corner (from the profile reference). The notch is filled with the band's colour so it reads as a cut-out; Settings' band is sky so the lilac card stands apart, and it has no icon sticker (Screen takes icon="" for none).

## Budgets pass (30 Nov)

- Summary: a talking headline, "November budget / ₹2,955 / left." (or "over."), with "₹7,545 spent of ₹10,500" under it; without any budget, "₹x / spent so far." The On track pill, pace bar, Left, A day, Days left strip and the Monthly budget row stay.
- Your limits: bright paper tiles, two per row (a lone last tile stretches full width), in the category's paper colour (paper() from PaperBand). Each tile: status pill (On track, Nearly used, or Over filled in the ink colour), the category icon, name with chevron, ten pips for how much of the limit is used (a small gap after the pip where even pace would be by today), what's left large, and "left, ₹x a day", "left of ₹2K" or "over ₹500" under it. BudgetCard rows are no longer used on this screen.
- Categories without a limit stay as the quiet list with "Set limit".

## Accounts pass (30 Nov)

- Hero: "You have / ₹5,100 / in hand." When balances haven't moved at all in the range, the empty flat chart, range pills and legend are hidden; the "No change in 2 weeks" pill says it.
- Stale balances: a yellow sticky note with tape ("Worth a look / Balances are 33 days old / Check your bank and card apps and update here, so Safe to spend stays right") and an "Update balances" button.
- Next 30 days is a receipt (the Receipt component from Insights, which now takes totalLabel and totalColor): You have, Bills due, Card dues, a dashed rule, then "Short by" in red or "Free to spend" in green, with the torn edge. The pay day and idle money tips sit under it.
- Account rows: banks and cards show their logo on a white round badge with a ring in the account's colour when the name matches a bank (SBI, HDFC, ICICI…), else the type icon.
- Logo list cleanup: every website in src/utils/logos.ts was checked by eye. About 45 gave Google's grey globe (government sites, some PSU and newer bank domains); they were swapped for a working brand site (TCS and Tata Tech: tata.com, HCL: hcl.com, Naukri, NTPC: ntpc.com, Titan: titan.co.in, Trent: westside.com, Grasim: adityabirla.com, ACC and Ambuja: adani.com, SBI: onlinesbi.sbi, ICICI Pru AMC: icicibank.com) or removed (they keep the initials sticker). EPF and gold bonds no longer try a logo. api/logo.js also compares each icon with Google's globe and answers 404 when it matches, so a globe never reaches the app.

## People pass (30 Nov)

- Hero: "All in / ₹40,000 / to pay back." (warning colour) or "coming back." (green), or "All square". The tug bar stays, with "You'll get back ₹x" and "You owe ₹y" at its two ends.
- Open IOUs are paper slips: mint when they owe you, peach when you owe them (PastelBright). The avatar sits on a stub with a dashed tear line and notches, then "IOU from" or "IOU to", the name, "Opened 5 weeks ago" or a red tilted "Overdue" stamp, and the amount large on the right. Slips tilt slightly, alternating. Settled people keep the plain list.

## Net worth pass (30 Nov)

- Hero: the number gets a soft serif line under it that changes with the view: "yours, all in." (Everything), "ready to use." (Ready cash), "without the house." (Without home).
- Old values and the jars check are one yellow sticky note ("Worth a look / 3 values are old / Bank account, Cash, SBI. Update them so this number is right.") with an "Update values" button that opens Accounts.
- Where your wealth sits: the treemap has a `paper` option, used here: each block is the bright pastel of its colour with dark ink, 18px corners and 6px gaps, like the jar and budget tiles.

## Income and Reports pass (30 Nov)

Income
- Hero: "November / ₹14,500 / came in." ("nothing in yet." at zero). The source donut only shows with two or more sources; with one it said nothing new.
- Sources are pay slips (StreamCard `card` option): paid this month on mint paper with a tilted "Paid" stamp, ink text and an outlined "Got paid" button; not paid yet as a dashed outline card with the dark "Got paid" button, so what's still to come stands apart. "No source picked" income stays a plain row.

Reports (Year report)
- Hero: "Saved in FY 2026-27 / ₹26,335 / kept so far." ("kept." for a past year, "over." when spending beat earning).
- Where it went is a receipt (same Receipt as Insights and Accounts): each category with its colour dot, a dotted leader, the amount and its share, the "averaged a month" line, then Total spent and the torn edge. The donut is gone from this screen.

## Your money: paper tiles with illustrations (30 Nov)

- Every tile is bright paper in its own colour (Accounts sky, Budgets peach, Jars butter, People rose, Income mint) with dark ink text. The small icon square is gone; the label is bold with a chevron right after it.
- Each tile has a big flat illustration peeking in from the top-right corner, tilted 8deg (src/screens/home/components/MoneyArt.tsx): bold shapes in the tile's colour, white paper (Corpus.sheen) and a 2.5px ink outline for a slightly cartoon sticker look. Accounts: a wallet with a card sliding out. Budgets: a pie with one slice pulled out. Jars: Jarvy, filled to the closest goal, asleep when empty. People: two people with a ₹ coin between them. Income: a stack of coins with an up arrow, kept to the top half so the figure stays clear. 86px on half tiles, 124px on the wide Accounts tile.
- The little charts inside (account split, pace bar, get and pay bar, income months) take the paper's ink through a context, so tracks, labels and bars stay readable on paper.

## Today below Your money: paper and illustrations (30 Nov)

- MoneyArt has three more drawings: notebook (a notebook with a pencil), alarm (an alarm clock with two bells), calendar (a calendar page with this week's row marked).
- Needs you: the catch-up card is butter paper with the notebook peeking in and an ink "Catch up" button; Money reminders is rose paper with the alarm clock, ink text, rows split by a faint ink rule, and outlined tag pills ("Plan ahead", "Soon"), with Overdue filled in ink so it still stands out. needStyles has `paper` and `art` for this.
- Up next: tickets are paper tickets, sky for a bill, peach when it's close, mint for an SIP, with the date stub in the ticket's strong colour and white date text, the tear line in faint ink. The same Ticket shows on Invest's SIPs.
- This week: lilac paper with the calendar drawing; the day capsules use the paper's ink (today filled with ink), the spend dots use the paper's icon colour (today orange).
- Recent stays a plain list on a card: it's your own entries, and plain rows read fastest.

## Test builds and updates (30 Nov)

- Over-the-air updates: app.json has `updates.url` (the EAS project) with checks on load, and `runtimeVersion` uses the fingerprint policy, so an update only reaches builds with the same native parts; a change to native code needs a new APK. Build profiles have channels: preview, production, development.
- `npm run ship -- "what changed"` publishes the current JavaScript to the preview channel; installed test builds download it on open and show it on the next open.
- .github/workflows/release-apk.yml: pushing a tag like v1.0.0-beta.1 builds the preview APK on EAS and publishes it as a pre-release on the public logeshk48/corpus-app repo (secrets EXPO_TOKEN and RELEASES_TOKEN). The first build has to run on the laptop so EAS can create the signing key.
- Preview builds auto-increment their version code, so a newer APK installs over an older one.

## Feedback round 1 (3 Dec)

From friends testing the APK:
- "Ask cash or bank when spending": the account picker is on for Add and Edit. On Add it sits right under Today / Yesterday / Earlier, labelled "Paid from" (spends) or "Received in" (income, cash, bank and wallets only). Chips are filled in the text colour when picked, like the day pills. It starts on your default account, then follows the account you last used for the picked category (food from cash, rent from the bank) until you pick one yourself; picking an income source picks the account it's paid into.
- "Salary should go to the right account": income sources have an `accountId` ("Paid into" in the source sheet). "Got paid" shows "Goes into" with the source's account picked (else the default account), and the money is added to that account. The first account you pick for a source is remembered on it.
- "Separate sections for EMIs, credit cards and loans": the Bills screen lists payments in one section per kind, each with its total: EMIs and loans (a bill with loan details, an end month, or EMI or loan in its name; "₹x a month, ₹y still owed"), Credit cards (cards with a balance owed, from Accounts: pay-by date stub, % of limit used, "to pay"; tap opens Accounts), Money you borrowed (people you owe, from People: pay-back date or how long ago, Overdue when late; tap opens People), and Other bills. Bill rows keep their status (due tomorrow, late, paid, next date) and Pay button, sorted unpaid first by due date, then later, then paid. "Needs your amount" stays on top, the calendar under the sections, Finished and Paused at the bottom. Card and people rows use the new DueRow (same stub and tear line as BillRow).
- "Bills in the Your money area": one ink card under the Your money tiles, not more tiles (three extra tiles read as bulk). Receipt sticker in the corner, "Bills and EMIs", the total to pay this month (unpaid EMIs, unpaid other bills and card dues), a bar split by kind, then one row per kind: icon square in the kind's tint, name, next due or how to start, amount on the right (a green tick when paid, a plus when nothing is added), and a Late or Soon pill when it needs you. Rows open Bills (Cards opens Accounts until a card exists). The Accounts tile no longer repeats the card due line. `isEmi` lives in utils/bills so Bills and Today split bills the same way. Component: `src/screens/home/components/BillsCard.tsx`.
- Bills card colours: its own token set, `BillsInk` in theme.ts, with a light and a dark version. Deep ink paper (light #1E2A47, dark #141B2E with a #26314F edge so it lifts off pure black), white text, a blue-grey sub line, and one soft tint per kind (EMIs periwinkle, cards apricot, other bills aqua) used for both the bar and the icon squares. Late and Soon pills are soft coral and soft amber with dark ink. Every pair checked at 6.7:1 or more. No other card uses ink, so money you must pay reads apart from the pastel tiles.
- Colours follow the theme everywhere. `PastelBright` (the paper tiles: Your money, jars, budgets, people slips, reminders, catch up, week strip, screen bands) is now light pastel paper with deep ink in light theme and deep tinted paper with soft light ink in dark theme (the same six names, so every tile keeps its hue). `Note` (sticky notes, For you, challenges) is yellow paper in light and deep amber with pale yellow ink in dark. `BillsInk` has its own light and dark set. Stickers (MoneyArt) keep white paper in both themes; their outline is the tile's deep ink in light and `StickerInk` (near-black) in dark, so they still read as cut-out stickers on dark paper.
- Today order: the challenge card (or the invite to start one) moved to the very end, after Recent. It is a nice extra, not money you need to act on.
- Today's hero, second idea: the 232 px dial is gone so the whole top fits on one phone screen (hero, Add spend, Scan / Afford, the three pulse tiles). The card now reads top to bottom: status pill and Jarvy, "Today, about" with the range big on the left and a serif "to spend", the ahead / a-day line, then the month as a strip of day boxes (one per day of the money month). Colour fills as many days' worth of money as you have used; today's box is taller with a dark outline. Colour ending before today's box means ahead of an even month, past it means behind. Legend: "Used 41%" and "Today, day 3 of 31". The three numbers stay under it, and the budget note is one line. Pulse tiles are shorter: icon and label share one line.
- Today's hero, made from research on what people love in money apps (Monzo, Copilot, CRED, Cleo, Gen Z UX studies): meaning over raw numbers, every day under the limit as a small visible win, a voice with personality, a card that feels physical, no clutter or confetti.
  - Voice line under the amount, hype when it goes well and a gentle roast when it doesn't: "Steady. Spend like this and the month works out.", "Look at you, ₹x ahead of plan.", "4 days in a row under your limit. Keep the streak.", "Easy now. Most of today's money is spoken for.", "Oops, today got away. Tomorrow resets to ₹x a day."
  - Day strip = small wins: past days fill green when you spent under the daily amount, amber when over (bills left out, they're planned), today is outlined, days ahead stay empty. Boxes light up one by one when the card arrives. Legend: "2 under", "1 over" (only when there is one), "Day 3 of 31".
  - Physical card (the CRED idea, kept flat): a solid edge in the status colour under the card (green, amber or red), and the card sinks into it when pressed. No blur, no glow.
- Today's hero, final for now (after the user turned down the day strip, the sticker card and the dark panel): built from the user's reference cards (pastel "Today's rings" card on a dark dashboard). Pastel paper that follows money status (peach when on track, butter when tight, rose when over; theme-aware through PastelBright), "Today you can spend" with a dark status pill on the right ("On track" or "₹x ahead"), the range in 64 px ink, one plain voice line, then three separate rings side by side in the card's own colour family: Money left (deep ink, % inside), Month left (the paper's bright tone, days inside), Used today (soft ink, % of today's amount). Each ring has its label and value under it. Foot: seven pips (last six days filled when under the daily amount, today outlined, days ahead faint) and "₹350 kept for bills". No mascot on this card, no stickers, no outlines, no glow.
- Hero amount set like a price tag, smaller: a small soft rupee sign, the two numbers at 40 px bold, and a serif italic "to" between them ("₹180 to 230") instead of one 64 px "₹180–230".
- Hero premium pass (same layout): each ring has a watch-bezel of 40 fine ticks (every tenth longer, ticks behind the arc darker), the arc fades from 45% to full along its length, and a white knob with a coloured rim marks where it ends. Faint orbit lines (four circles at 9% ink) come from the card's top-right corner with a small body in the paper's bright tone on one of them. Pips are small dots; today is a long capsule. All flat: no glow, no blur, no shadows.
- Shared pieces for the premium look: `components/charts/BezelRing.tsx` (bezel ticks, fading arc, knob, value inside) and `components/fx/Orbits.tsx` (faint orbit lines from the top-right corner; `turn` moves the body). Today's hero now uses them.
- Insights headline in the same design: mint paper (the band is sky and the story card under it lilac, so it stands apart), orbit lines, "You spent" with a dark pill for the change against last month, the amount like a price tag ("₹ 4,140 so far" with the number rolling), one plain line, up to three bezel rings for the biggest categories (share inside, name and amount under, tap opens the category), then Came in / Kept / Of income under a hairline. The old category donut and its legend are gone from the top; the Spending tab's receipt has the full list.
- EMIs ask, they never record themselves (user feedback: "when the day comes it should show paid or not"). `isAuto` is false for any EMI (`isEmi`: loan details, an end month, or EMI or loan in the name), so on the due day the EMI shows under Needs you on Today as "Due today. Did it go through?" with "Yes, paid" (records the full amount on its due date, with Undo) and "Not yet" (opens the pay sheet: another amount, another date, or skip). The bill form hides "Records itself" for EMIs and says why in one line. It also asks "First payment in" (back up to 30 years, "−1 year" shortcut) above "Last payment in", with "This month is payment 4 of 15. Earlier ones count as paid" and "15 payments in all, 12 left". A start in the past marks the months before this one as paid, so nothing shows as late.
- EMI cards on Bills (user: "not detailed now"): each EMI in "EMIs and loans" is a full loan card, not a row. Lilac paper with orbit lines; name with "₹x a month, lender"; a status pill (Paid. Next 1 Jan / Due 5 Jan / Due today / 2 days late / Skipped / Paused); a bezel ring for % paid off; Still owed big; Ends and EMIs left side by side; one cell per EMI (paid in ink, the next one in the bright tone, the rest faint); a foot with interest still ahead and either "Pay ₹x" while the EMI is waiting or "Details". With no loan details it works from the first and last month (owed = payments left × EMI) and says "Add the rate to see interest". Component: `screens/bills/components/EmiCard.tsx`. The bill detail screen keeps the full loan panel (where each EMI goes, interest over the loan, pay extra and save).
- Adding a loan is one form now (user: "how to add loan"): Bills → Add → EMI or Loan (new template) turns on "Work out the EMI for me". It asks Price or loan amount, Interest rate (0 for no-cost EMI), Number of EMIs (3, 6, 9, 12, 18, 24 or typed), Lender (optional) and First payment in, and shows a green box: "₹4,991 a month. 18 EMIs, last one Nov 2027. ₹9,838 interest in all. 6 paid so far, ₹55,294 still owed." Saving stores the loan details, the EMI amount and the end month together, so the EMI card shows everything at once. Switch it off to type the EMI amount and last month by hand. Editing loan details stays on the EMI's own page.
- EMI reminders every month at 9 AM: 2 days before ("iPhone EMI ₹4,991 due in 2 days. On 5 Jan. Keep ₹4,991 in your bank so the auto-debit goes through"), the day before ("due tomorrow"), and on the day ("due today. Did it go through? Tap Paid once it's debited"), each with Paid and Remind tomorrow buttons. Other bills keep the day before and the day. Once paid, the rest are dropped (the plan is rebuilt when a bill changes). Bills and EMIs are first in the 3-a-day limit, and "Only urgent" mode keeps the due-day one. In the app, Today's Needs you shows the EMI from 3 days before until it's paid.
- Bills headline in the Today design: sky paper (the band is rose) with orbit lines, "December bills" with a dark pill (1 to pay / 2 late / All paid / Nothing due), the amount like a price tag ("₹ 350 still to pay"), the paid-so-far line, three bezel rings (Paid: share of the month's bills paid, with "1 of 2 bills"; Month left: days, with "Day 4 of 31"; Of income: bills against income, amber above 50%, with Healthy or Above 50%), the month line in the paper's ink (filled dot paid, hollow to pay, red late, a bright tick for today), then A usual month and A year. The separate Share of your income card and the "still owed" sticky note are gone: the ring and the EMI cards carry them.
- Add a credit card from Bills: Bills → Add shows a "Credit card" chip after the bill templates (and in the empty state's list). It closes the bill form and opens the account form with Card picked, titled "New credit card". The card is saved as an account (so it also shows on Accounts and as Paid from), and the toast says "SBI Card added. It shows under Credit cards when you owe on it."
- Budgets in the Today design. Headline: lilac paper (the band is peach) with orbit lines, "December budget" with a pill (On track in ink, Spending fast in amber, Over budget in red), what's left like a price tag ("₹ 6,360 left", "over" in red), "₹4,140 spent of ₹10,500", three bezel rings (Used: % of the budget, amber or red when fast or over; Month left: days; Limits: how many category limits are on track, "2/3"), then A day from here and Even pace by today, and the Monthly budget row in a soft ink panel. Category tiles keep their own paper colour; the ten pips became a 68 px bezel ring in the top-right corner with the % used, the pill and the name (with its icon) on the left, what's left below. BezelRing uses a smaller value under 80 px.
- Budget tiles, checked on screen: the pill on the left and a 64 px bezel ring on the right share the top row; the category (icon and full name) gets its own line under them so long names like Shopping aren't cut; what's left and the day amount at the bottom. 10× or more over shows as "8x" inside the ring. Tiles are shorter (min 150).
- Jars headline in the Today design: mint paper (the band is butter) with orbit lines, "Saved for your goals" with a dark pill (the saving streak, or Growing when something was added this month), "₹ 5,766 saved" like a price tag, the cash and invested line, three bezel rings (Goals: saved toward every goal against their total, "of ₹10.6 L"; This month: the month's plan done, "₹0 of ₹7.04K"; Month left: days "to add"), and under a hairline "₹7,043 more this month keeps every goal on schedule." The tip card and the jar tiles (with Jarvy) are unchanged.
- Credit cards and money you borrowed on Bills are cards now (`screens/bills/components/DueCard.tsx`), in the EMI card family: paper in their own tone (cards peach, people rose), an ink badge with a card icon or the person's initial, the name, a pill for when it's due (Pay by 12 Dec / Pay today / 3 days late; Pay back by 5 Jan / Overdue / No date; amber within 3 days, red when late), the amount like a price tag ("₹ 25,000 to pay"), one line ("Bill made on the 12th. ₹1,75,000 of the limit free" / "Borrowed 6 weeks ago. Tap to settle or set a date."), and for cards a 72 px bezel ring for the share of the limit used (amber above 70%). Cards open Accounts, people open People. Other bills stay as the dated ticket list.
- Dark theme pass on the new cards (Today, Insights, Bills, EMI and due cards, Budgets, Jars), checked on screen. Two fixes: text on the amber and red pills (Due today, late, Pay today, Overdue, Spending fast, Over budget) uses `Corpus.onGold`, white in light and black in dark, since those colours turn light in dark theme; the Bills month line's "to pay" dot is hollow in the paper's own colour instead of white, so paid and to pay stay apart in dark.
- Feedback from inside the app: Settings → Help us improve → Send feedback opens a sheet with four tiles (Something broke, An idea, Confusing, I love this), a "Tell us" box whose placeholder changes with the tile, and a note on what is sent (first name, app version, phone type; never email, amounts or entries). It writes to a top-level `feedback` collection; the Firestore rule allows create only (signed in, own uid, one of the four kinds, 1 to 2000 characters) and no reads, so feedback is read in the Firebase console. The rule needs deploying.
- Accounts headline in the Today design: mint paper (the band is sky) with orbit lines, "You have" with a dark pill for the change over the chart's range (red when down), "₹ 10,100 in hand", the after-card-dues line, three bezel rings (Lasts: days the money lasts at your usual pace, amber under 15; Card limit: dues against every card's limit, tap opens the card or adds one; Up to date: balances checked this week, tap opens the check-in), then the candle chart and its range pills inside the same card. The separate Card dues / Lasts strip is gone.
- People headline in the Today design: sky paper (the band is rose) with orbit lines, "All in" with a dark pill (how many people, or "2 overdue" in red), the net like a price tag ("₹ 50,000 to pay back" / "coming back", or All square), three bezel rings (You'll get back and You owe as shares of the total, owe in amber; Overdue: open people past their date, red when any). The split bar and its two lines are gone; the rings carry them.
- Income headline in the Today design: butter paper (the band is mint) with orbit lines, the month with a dark pill ("₹23,000 to come", All in, Above usual), "₹ 5,000 came in", the line against expected or usual, three bezel rings (Of expected / Of usual: this month against it; Sources: how many sources paid this month; Month left), then the sources donut (when more than one) and the six-month bars inside the same card. The expected-amount bar is gone; the first ring carries it.
- Net worth headline in the Today design: lilac paper (the band is sky, and it matches the Net worth card on Today) with orbit lines, the Everything / Ready cash switch on top, the view's label with a dark pill for the change since last month (red when down), "₹ 2,84,034 yours, all in", three bezel rings (Debt: what you owe against what you own, amber above 30%, red above 50%; Ready to use: liquid share of what you own; Lasts: months of usual spending your ready cash covers, amber under 3, "6 is safe"), then the trend line in the paper's ink inside the same card.
- Invest keeps its own headline (Current value, Live pill, 1D returns, Total returns, XIRR as plain rows). The user tried the ring version and turned it down: rings don't suit portfolio returns. Leave Invest's headline as it is.
- Every other money screen opens with the same headline: pastel paper in a tone that differs from its band, orbit lines, a dark status pill, the amount like a price tag with a serif word, three bezel rings with a label and a value under each, and readings under a hairline. Today peach, Insights mint, Bills sky, Budgets lilac, Jars mint, Accounts mint, People sky, Income butter, Net worth lilac.
- Screen guides for new users (`components/ScreenGuide.tsx`): the first time someone opens Today, Add, Insights, Bills, Budgets, Jars, Accounts, People, Income, Net worth or Invest, a lilac card says "New here?" with the screen's name ("This is Today", "Everything that repeats", "Where your money sits") and three plain lines on what it shows and what to tap, each with a small icon, then a Got it button. Got it saves the screen in `settings.seenGuides`, so it never comes back; Settings → Help us improve → Show screen guides again clears the list. Placement: under the main buttons on Today, above the headline elsewhere, under the sticky tabs on Insights and inside the always-present slot on Invest (so sticky tab indexes don't move), and above the amount on Add (not on the first-run Add, which has its own line).
- Getting-started journey, part 1 (`utils/journey.ts`, `home/components/JourneyCard.tsx`, `hooks/useJourneyVisit.ts`). Ten steps in order: log your first spend, add an account, add your income, add a bill or EMI, set a monthly budget, start a jar, see Insights, note money with a friend (optional), add an investment (optional), see Net worth. Each step is done by the real thing in the data (first spend, first account and so on), Insights and Net worth by opening them, optional ones also by "Not for me". On Today, under the main buttons, a lilac card shows "Getting started, step 7 of 10", ten dots joined by a line (done dots filled with a tick, the current one a larger ring in the bright tone, the line filled up to it), the step's title, one line on why, and a Go button to the right screen. When everything is done it says "You have explored all of Corpus" with Close the tour (saves `journey.doneAt`). It replaces the Today screen guide. State lives in `settings.journey` (visited, skipped, doneAt).
- The getting-started tour is a pop-up, not a card in the page (user: it must catch attention). On Today the screen dims (Corpus.scrim) and the journey card springs up from the bottom, above the tab bar, with Go, Not for me on optional steps, and Later. Later (or tapping the dimmed area) tucks it into a dark "Getting started 8/10" pill bottom-right above the tab bar; tapping the pill opens it again. Later is remembered for the current step and this app session only, so the next step, or the next launch, pops up again. Go also tucks it away before opening the screen. Component: `home/components/JourneyPopup.tsx` (wraps JourneyCard).
- Journey part 2, screen guides: on screens where you add something (Add, Accounts, Income, Bills, Budgets, Jars, People, Invest) the guide is labelled "Getting started", stays until the screen's first entry exists, and has one button that opens that entry's form (Add your first account, Add an income source, Add a bill or EMI, Set a monthly budget, Start a jar, Add money lent or borrowed, Search stocks and funds; Add has none since the amount field is right there). People and Invest also have Not for me, which skips their tour step. Insights and Net worth keep "New here?" with Got it. No guide shows once the tour is closed. On Accounts, Bills, Jars and People the guide sits above the empty state too, so a new user sees it on the empty screen.
- Journey part 3 (`components/JourneyWatcher.tsx`, mounted with the tabs, and `utils/journeyStore.ts`): when a step becomes done by a real action (not by skipping), a toast with the colour burst says what it opened up and offers the next step, e.g. "Done: add where your money sits. Pick this account when you add a spend, and its balance moves by itself." with "Next: add your income" that opens Income; the last one says "Tour done. You have explored all of Corpus." The first look after opening the app is the baseline, so existing data never fires toasts. The tab bar shows a small lilac dot on the tab the next step lives behind (Add, Insights or Invest; Today for steps opened from Today's cards), hidden on the tab you're on and once the tour is over.
- Journey part 4: Settings → Help us improve → Restart the tour clears `settings.journey` and `seenGuides` and goes to Today, where the pop-up starts again. Steps your data already covers stay done; looked-at steps (Insights, Net worth) and skipped ones come back. Its subtitle says whether the tour is closed or still running.
- Empty states, checked screen by screen for a new user: Today, Insights, Bills, Budgets, Jars, Accounts, People and Invest already had proper empty screens or wording. Income and Net worth showed rings with nothing in them ("—", "0/0"): their rings now appear only once there is something to measure (an income source or money in; something owned or owed), and a new user gets one plain line instead ("Add where your money comes from, like your salary, and tap Got paid when it arrives." / "Add your accounts, investments, gold or a house, and your loans, to see it add up."). Rule: never show a ring with nothing to measure.

## Today hero, version 5: the jar is the meter (from the Style Board, page "Version 5, the jar")
- The ring hero is replaced by `JarMeter` (src/components/fx/JarMeter.tsx) on a plain card (Corpus.card, hairline border, radius 30).
- Liquid = money left this month (available / (available + spent)). Dashed tick on the side = where an even month would be (daysLeft / cycleDays).
- Mood by the jar's rule: more than 5% above the line is On track (green), within 5% is Careful (amber), more than 5% below is Over pace (red, sweat drop, "Best to Pause today."). Spending past today's amount can only make it stricter (chip says Over today). Money in today or yesterday: Money in (blue, happy eyes, "From now, about ₹X a day.").
- Eyes: calm, look (careful), worried (over), happy (money in); half-closed after 2 days with nothing logged, asleep after 3. No guilt line, just "Add what you remember".
- Motion only answers a change: the level slides over 600 ms with a slosh that settles, eyes go wide while it moves, the colour fades over 400 ms. Tap the jar for one blink. Reduce Motion jumps to the end.
- Colours: `JarTone` (light and dark sets, liquid, foam, chip, chipBg) and `JarGlass` in theme.ts.
- One number, not a range: the range moved to the footer ("₹440 to ₹550 is fine").

## Today, version 5 order (rest of the board)
- Order under the jar: Today so far, Add spend + Scan a receipt + Can I afford it?, This week, the month sentence, Your numbers, then the rest. Up next stays the ticket-stub list it already was.
- Today so far (TodaySoFar.tsx): a line from 6 am to midnight, one dot per spend at its time, size by amount (square root, 10 to 24 px), colour by category chip, a "now" mark that moves each minute, "₹X of ₹Y" against today's amount (red when past it). Labels only where there's room (44 px apart).
- This week (WeekCard.tsx, rewritten): seven columns Monday first, short amount on top, a 40 px bar scaled to the week's biggest day, today outlined in amber, days to come faint. Header line compares with last week by the same day (green less, amber more). Tap a day to read it below.
- PulseStrip (Spent today, This week, Next bill tiles) is off Today: the three things now have their own rows. File kept, unused.

## Haptics (src/utils/haptics.ts)
- Only for something you just did. Never on a timer, never while scrolling, nothing on web.
- tap (light): a spend saved. success: money in (Add income, Got paid), a bill or EMI marked paid. nudge (warning): Save with no amount or no category. error: saving failed. tick (selection): tapping the jar, picking a day in This week.
- The jar itself stays silent when its level or colour changes: the save already gave the tap, and a second buzz a second later feels like a mistake.
- expo-haptics is native: it needs a new APK. With the fingerprint runtime, older APKs simply stop getting updates until they install the new one.

## The jar explained where people look
- "How it works" on the jar opens the existing sheet, which now starts with Reading the jar: one sentence on the dashed line and four small jars (On track, Careful, Over pace, Money in), each with a two-word reason.
- The Today guide's first line now talks about the jar, not "the top card".

## Tour pill moved into the header
- Later (or tapping the dim area) tucks the tour into a lilac chip in the Today title row ("Getting started 4/10", "Tour done" at the end) instead of a pill floating over the Can I afford it? button. Tap it to open the pop-up again.
- While the tour is active the chip takes the streak's place in that row; the streak comes back once the tour is closed.
- JourneyPopup and TourChip share one small store (useTourTucked), so they always agree.

## Add: the amount is the only required field
- From the India usability research (#2: save in 3 taps, amount the only required field). Save is ready as soon as there's an amount. No category picked: it's saved as Other, and a line under the categories says so ("No category? It goes in Other. You can change it later from Recent.").
- A typed note still guesses the category, and the usuals chips still fill amount and category in one tap.

## Don't count this (research #4)
- Edit an expense, turn on "Don't count this in spending". For a one-off paid from savings (a laptop, a wedding gift).
- It still moves the account balance. The jar, budgets, Insights, This week, Today so far, reports and challenges leave it out.
- How: `useTransactions` returns `transactions` (counted only, the default every total already uses) and `all` (every entry). `all` is used only where each entry must be seen: the Transactions list, Recent on Today, account balances (Today, Accounts, Bills, Inbox, Net worth, wealth score, low-balance reminders), duplicate checks (SMS review, data health), the CSV export (new column "Counted in spending") and the Settings entry count.
- Rows show ", not counted" after the time. The Transactions list's day and year totals skip them.

## Share with family (research #21)
- "Share {Month} with family" at the end of Insights' Overview tab, and a "Share with family" link on the month report card (first week of a month).
- Sends a short plain message: came in, spent (and change vs the month before), saved and the share of income, where most went, budget kept or not, invested. No app link, no balances or account names.
- Phone: the share sheet (WhatsApp, SMS). Browser: the share sheet where there is one, else copied. Shared helper: src/utils/shareText.ts.
