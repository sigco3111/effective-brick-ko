# Effective Brick

**[Play in your browser](https://effective-brick.modestglove128.chatgpt.site/) · [Watch the 21-second trailer](https://effective-brick.modestglove128.chatgpt.site/trailer) · [Read all 32 prompts](prompts/README.md) · [Download the offline game](https://github.com/collatzy/game/releases/download/v3.5.0/Effective-Brick.html)**

[![Effective Brick. Scout on the pier above Meridian Bay at sunset, beside the Castle Ward, Finance Row and Quantum Labs cards.](dist/Effective-Brick-Thumbnail.jpg)](https://effective-brick.modestglove128.chatgpt.site/)

Echo’s set ends at 12:10. The last train leaves at midnight. You can build a station by the water, or drive her home yourself.

In **Effective Brick**, you deal a city out of ten cards and then walk into it. Each card builds an entire neighborhood. Where you place it affects your budget or your progress toward post-singularity utopia. The opening deal takes five builds. What you do for the people who live there can last through your next city.

## One trip across Meridian Bay

| [1 · Put a district on the map](https://effective-brick.modestglove128.chatgpt.site/) | [2 · Catch the 12:12](https://effective-brick.modestglove128.chatgpt.site/#lasttrain) |
| --- | --- |
| [![A Finance Row card mid-swipe over the proposed waterfront site.](docs/stills/permit.webp)](https://effective-brick.modestglove128.chatgpt.site/) | [![Echo in headphones under the carriage clock.](docs/stills/train.webp)](https://effective-brick.modestglove128.chatgpt.site/#lasttrain) |
| Pick **Build a city**. Press **P** to compare sites. The waterfront pays a refund. Inland, building next to another era can earn progress. Swipe right to build. | Tap the train sign at the dock or use the link above. Ring the two overhead grips in the order on the clock. Press **Z** to play with Echo. |
| **[3 · Send Oat a piano](https://effective-brick.modestglove128.chatgpt.site/#letters)** | **[4 · Make a record](https://effective-brick.modestglove128.chatgpt.site/#duet)** |
| [![Oat at his pier with a parcel from Echo.](docs/stills/delivery.webp)](https://effective-brick.modestglove128.chatgpt.site/#letters) | [![The Club 88 jukebox playing Marginal Notes on Side B.](docs/stills/record.webp)](https://effective-brick.modestglove128.chatgpt.site/#duet) |
| Help two residents. From a reply, choose **Night Post** and take a gift across the bay. The next time you visit, it will still be on the pier. | At the piano, try **5 3 1 6**. Pick **Keep tune**, then **Cut record**. Every pier with a gift adds an instrument. Save the WAV and its own illustrated sleeve. |

For a longer game, [play the Meridian Charter](https://effective-brick.modestglove128.chatgpt.site/#charter). You have sixteen rounds and two rivals. Draw a cable line, see whose commute it changes and board it yourself.

[Player guide](GUIDE.md) · [All ten cards](GUIDE.md#the-ten-cards) · [Interactive field guide (PDF)](https://effective-brick.modestglove128.chatgpt.site/field-guide.pdf) · [Ten before-and-after scenes](https://effective-brick.modestglove128.chatgpt.site/trailer#stills)

## The prompts behind the game

> Residents who remember your choices and change the city

That answer to the replay question in [message 28](prompts/README.md#28-a-city-that-remembers) led to six resident piers, twelve letter endings and a ferry that runs between them. One reply can change what a different neighbor says.

For [YC’s Astra Games](https://astra-games.ycombinator.com/), the [prompt README](prompts/README.md) highlights every creator message in order, with links to the relevant scenes and code. The [plain-text transcript](prompts/transcript.txt) contains the same 32 messages without annotations. This was an iterative build with GPT‑6.3 Astra in Codex.

JavaScript builds the 3D models, character rigs and pixel art. The renderer uses WebGL shaders with a software fallback. The game uses no imported 3D models or AI-generated images. The Sound tool supplied Echo’s single *The 12:12*, ambience and foley. The game synthesizes *Right of Way* and arranges the player’s four notes into *Marginal Notes* locally.

## Run it locally

Open [`dist/Effective-Brick.html`](dist/Effective-Brick.html) in a browser after cloning the repository, or download the [standalone HTML](https://github.com/collatzy/game/releases/download/v3.5.0/Effective-Brick.html) and open it from disk. The game includes its fonts, art and audio. WebGL 2 gives the full lighting effects. Saves stay in the browser. Use **Save & share** to take a city between devices.

To rebuild from source, use Node.js. The build itself needs no packages.

```sh
git clone https://github.com/collatzy/game.git
cd game
node build.cjs
npm test
```

For the full portable checks and the split web build, install the locked development dependency.

```sh
npm ci
npm run verify
npm run web
```

Serve `dist/site/` as static files. The [release](https://github.com/collatzy/game/releases/tag/v3.5.0) also includes the hosted edition with the cinema and comparison gallery.

| Where to look | What happens there |
| --- | --- |
| [Rules](src/rules.js) · [Planner](src/planner.js) · [Charter](src/charter.js) | Card costs, site offers and the campaign |
| [Districts](src/districts.js) · [Streets](src/street.js) · [Dots](src/dot-model.js) | Procedural buildings, street views and character rigs |
| [Letters](src/letters.js) · [Night Post](src/postbag.js) · [Save files](src/vault.js) | Branching choices and what survives a restart |
| [Piano](src/duet.js) · [Records](src/pressing.js) · [Sleeves](src/sleeve.js) | How a four-note request becomes a record |
| [Trailer](render/last-train.cjs) · [Walkthrough](render/walkthrough.cjs) · [Return trip](render/after-hours.cjs) | Camera direction, game inputs and replay checks |

See the [developer notes](GUIDE.md#source-and-verification) for the native Windows graphics tests, film tools and build details. Instrument Sans and Outfit ship with their [font notices](fonts/).
