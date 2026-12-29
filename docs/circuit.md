# Circuit

The third workout type, beside Buckets and Journey. The rules are in
[`circuit.js`](../circuit.js) and the moves in [`exercises.js`](../exercises.js).

**The idea:** your heart picks the exercise. The app deals a move, watches what
your heart rate does, and deals the next one to suit.

In gym terms, it is heart-rate-regulated circuit training with active recovery.

## A workout

- **Goal:** minutes at or above the bottom of your zone. 9 to start with, in the
  140-160 zone. The zone is shared with Journey.
- **Order:** a 4-minute warm-up, then waves of up, hold and down until you have
  your minutes, then a 3-minute cool-down. The warm-up and cool-down use "down"
  moves.
- **Finish** ends it at any time. There is no extra rule for "you're not getting
  there".

| Role | Dealt when | Meant to |
|---|---|---|
| up | you are below the zone | drive your heart rate to the middle of it |
| hold | you are in the zone | keep it there, for one or two cards |
| down | it is time to recover, or you are above the zone | let it fall to about 110, or back to the middle of the zone |

An "up" ends at the middle of the zone, or eases off above it. Ending at
the bottom left the "hold" no room: in the first real workout, four of five fell out of
the zone within 30 seconds. Minutes still count from the bottom. A "hold" ends above
the zone (then ease off), below it (then "up"), or after 4 minutes of holding (then "down").

Easing off is a "down" move that only lasts until you are back at the middle of the zone,
and then you hold again. It doesn't restart the 4 minutes. Two full cards of it without
getting back into the zone lead to a full "down".

A "down" ends 30 beats below the zone, or after two full cards. What follows the
warm-up or two full "down" cards depends on where your heart rate is then, so an "up"
is only ever dealt below the zone.

Without a signal no minutes count, and only "down" moves are dealt. When it
returns, you go straight to what suits your heart rate. Time asleep counts for
nothing, and you keep the same move on waking if it still suits.

## A card

- Shows the move, huge, and what comes next. One-sided moves have a LEFT and RIGHT band,
  with the side you are on lit in its own color. It counts down whenever the time left is
  certain, and shows no number while your heart could still cut the side short.
- Your heart ends it, never before 30 seconds or after 2 minutes. No rep counts.
  The one exception: the warm-up and cool-down end on time, whatever the card.
- One-sided moves switch every 30 seconds, and last at least a minute. When the card is due
  to end, the first side stops early, after at least 10 seconds, and the second gets the
  same time. Left and right take turns at going first.
- Time above the zone counts, as it does in Journey.

**Buttons**

- **Skip:** not now. Deals another, to suit your heart rate at that moment.
- **Kill:** never again. Deals another, with Undo for a few seconds.
- Skip and Kill ignore a tap within a moment of a new card, so a double tap can't
  remove a move you haven't seen.
- **Show me:** plays the example on the card, inside the app, from its start time. Only the
  LEFT and RIGHT band stays in view. The button then says **Hide video**.
- **Thumbs down:** beside the example. Drops that link and keeps the move.

## Choosing a move

- Only moves whose gear is checked, and that have not been killed.
- Favors the types of movement you have done least. Repeats are fine. A move you
  skip counts as done, so it doesn't come straight back.
- `fresh` moves only once your heart rate has settled, 25 beats below the zone. They
  are the release-and-catch and bottoms-up overhead ones. None come in the warm-up.
  A `fresh` move that is only a "hold" is never dealt, and the list says so.
- `late` moves, such as windmills, stay out of the warm-up too.
- `slides` moves only when `SLIDING_OK` is true.
- If nothing is left for a role, the card shows the heart rate target and "no
  exercises available", with the same time limits.

## Setup

- Checkboxes for gear, all off at first, remembered on each device.
- The list of moves, grouped by gear, each with a checkbox. Checking a killed move
  brings it back.
- **Add** a move, and tap any move to edit it. Only the name and role are needed.

Changes stay on that device. **Export all** includes them, so they can be copied
into `exercises.js` for every device.

## Afterward

- The heart rate graph with the moves marked on it.
- Minutes in the zone, peak, and the drop in a minute.
- Which "up" moves drove your heart rate up most.

## Learning the roles

Every card shows what a move really does to your heart rate, so saved workouts can
correct the roles. Each workout must therefore save, for every card, from the first
version on:

- the move's `id`, or none for a card with only a target
- the role it was dealt as
- when it started and ended
- how it ended: `heart`, `time`, `goal`, `skipped`, `killed`, `finished` or `away` (the device slept)

Heart rate is already saved every second. A move's `id` never changes, so renaming
a move keeps its history. Moves added in the app get their own `id` too.

When reading the data:

- Skip the first 15 to 20 seconds of a card. Heart rate lags, so they belong to the
  move before.
- Compare cards that started at a similar heart rate, and allow for tiredness late
  in a workout.
- Wait for 4 or 5 cards of a move before suggesting a new role.
- Suggest changes, never make them. You decide.

The first version only saves the data. Reading it comes later.

## Sounds

Made to be told apart from another room. Each plays once, and there is no voice.

- **New move:** three quick rising notes, the last one long.
- **Switch sides:** as loud, but a short, low knock-knock.
- **Goal reached:** four slow rising notes.
- **Finished:** the same, ending on a long low note.
- **Bottom of the zone reached:** a faint tick, since there is nothing to do about it.

Mute works as it does now.

## Not in this version

- Strength work. Heavy sets need full rests that heart rate should not hurry.
- A "cover every type of movement" goal, for easy days.

## Worth checking

- Most example links were picked by title and not watched. The Milad ones were
  matched to his chapters and captions.
- Roles are guesses until saved workouts say otherwise.
