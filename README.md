# Clear Day Calendar

Build a mobile app (installable web app that runs full-screen on the phone's home screen) that mainly tracks, like a calendar type of view on full screen, how many days I masturbated. If I masturbated on a day, it puts a watermark on that day. If not, the day is blue or green. Gamify it with a win streak, goals and similar.

Locked (decided by the user in chat):
- Calendar main screen: full-screen month view, swipe or arrows between months. Each day has three states: clean (green/blue), relapsed (watermark over the date, e.g. faint cross), not logged (neutral/grey). Tap to log today; tap any past day to set or change it.
- Past data: the user has an old paper log and will enter it manually by tapping past days on the calendar. "Don't have any import kind of data as such. I'll just type it or log it manually." So: no photo import, no range import, no file import.
- Streaks & stats: current streak at the top, best streak ever, total clean days, monthly clean days and success %. All recalculate automatically when past days are edited. Unlogged days count as neither clean nor relapsed.
- Gamification: goals the user picks (7, 30, 90 days or a custom number) with a progress ring; milestone badges at 3, 7, 14, 30, 60, 90 days; levels based on total clean days so a relapse doesn't wipe out all progress.
- "Don't include any emojis as such." Use no emojis anywhere in the UI; use icons instead.
- Mobile-first layout.

Open (builder decides): visual style, navigation, how to keep it private (neutral app name/icon, optional PIN lock, local data storage on the device without an account were suggested in chat but not confirmed by the user), empty states, and everything needed to make it work end to end. The user has not chosen the optional extras (relapse notes, urge button, daily reminder), so leave them out.

Build a real working app, not a clickable prototype.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a0184aa1-95da-4660-a7a3-b1aa5e570867).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
