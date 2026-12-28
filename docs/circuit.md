# Circuit

A planned third workout type, beside Buckets and Journey. Not built yet. The
moves are in [`exercises.js`](../exercises.js).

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
| up | you are below the zone | drive your heart rate into it |
| hold | you are in the zone | keep it there, for one or two cards |
| down | it is time to recover | let it fall to about 110 |

## A card

- Shows the move, huge, with its side if it has one, and what comes next.
- Your heart ends it, never before 30 seconds or after 2 minutes. No rep counts.
- One-sided moves say when to switch sides.
- Time above the zone counts, as it does in Journey.

**Buttons**

- **Skip:** not now. Deals another.
- **Kill:** never again. Deals another, with Undo for a few seconds.
- **Show me:** plays the example over the card, inside the app, from its start time.
- **Thumbs down:** beside the example. Drops that link and keeps the move.

## Choosing a move

- Only moves whose gear is checked, and that have not been killed.
- Favors the types of movement you have done least. Repeats are fine.
- `fresh` moves only once your heart rate has settled.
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
- Which moves drove your heart rate up most.

## Sounds

A new card, switch sides, and the goal reached. Mute works as it does now.

## Not in this version

- Strength work. Heavy sets need full rests that heart rate should not hurry.
- A "cover every type of movement" goal, for easy days.

## Worth checking

- Most example links were picked by title and not watched. The Milad ones were
  matched to his chapters and captions.
- Roles are guesses until real workouts say otherwise.
