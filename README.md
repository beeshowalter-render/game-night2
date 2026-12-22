# Gibberish Diner

A party game for 3 to 8 people, each on their own phone.

## How to play

- One person opens a table and shares the link or 4-letter code.
- Everyone gets the same silly order and a different plate of 54 words.
- You have 2 minutes to answer using only your words. One plate swap per round.
- Everyone votes for a favorite (not their own). Each vote is a slice of pie.
- Use the round's house special word and get at least one vote: bonus slice.
- First to 10 slices wins. Ties share the win.

## Run it

    npm start

Then open http://localhost:3000. It has no dependencies.

## Put it online with Render

1. Put these files in a GitHub repo.
2. In Render, choose New > Blueprint and pick the repo.
3. Open the URL Render gives you.

Keep it at one instance: tables live in memory, so a restart or deploy clears games in progress.

## Make it yours

- `content.js`: orders, words and house specials
- `server.js`: `BUILD_SECONDS`, `VOTE_SECONDS`, `GOAL`, `PLATE`
- `public/index.html`: the whole look
