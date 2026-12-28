# Heart Minutes

A heart rate workout app that runs in the browser. It reads a Bluetooth chest
strap live and tracks how long you spend at the heart rates you choose.

**Open it:** https://vccoffey.github.io/heart-minutes/

## Workouts

- **Buckets:** set a number of minutes to spend at or above each of three heart
  rates. Hard minutes count toward the easier goals too.
- **Journey:** follow a moving target through a warm-up, one or more climbs with
  rests between them, and a cool-down. Each climb asks you to hold the zone at
  the top for 3 minutes, or longer if you like.

## What you need

- A Bluetooth heart rate strap. It is built around the H808S, but any strap with
  the standard heart rate service should connect.
- A browser with Web Bluetooth: Chrome on a laptop or Android, or Bluefy on iPad.

Wear the strap before you press Connect. It sleeps when it's off your chest.

## Your data

Workouts and settings stay in your browser on that device. **Export all** saves
them as a JSON file. Clearing the browser's data for the site deletes them.

## Development

There is no build step and nothing to install.

- `index.html`: the page, with its screens, drawing, sound and Bluetooth
- `journey.js`: the rules of a journey
- `zone.js`: time in a zone, and where a heart rate sits in it
- `record.js`: brings workouts saved by older versions up to date

To run it locally:

```sh
npx serve
```

Then open http://localhost:3000. To try it without a strap, open
http://localhost:3000/test/app and press Connect: a slider at the bottom sets the
heart rate.

Run the tests with `npm test`. They need the Node version in `.node-version`.

Push with [`gpush`](https://github.com/nitidbit/gpush), not `git push`. It runs the
checks in `gpushrc.yml`, including a Claude code review, and pushes only if they
pass.

GitHub Pages serves the `main` branch, so pushing to `main` publishes the app.
