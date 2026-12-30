# The 32 prompts behind Effective Brick

[Play Effective Brick](https://effective-brick.modestglove128.chatgpt.site/) · [Back to the project](../README.md) · [Plain text](transcript.txt) · [Watch the trailer](https://effective-brick.modestglove128.chatgpt.site/trailer)

The first design brief asks for ten cards. Twenty-four messages later, the question is whether a neighbor will remember you. Follow [the deck](#04-ten-cards-and-a-budget) through to [the decision about residents](#28-a-city-that-remembers).

These are the creator’s messages in order, from 19 to 30 December 2026. Each blockquote is a prompt or a reply. The headings, context lines and links outside the quotes are editorial notes. Spelling, corrections, the two separate “continue” messages and the leading zero in prompt 29 are preserved.

The record includes three answers to questions. The two reference videos, local attachment paths, app metadata, assistant replies and tool output are omitted. [The plain-text version](transcript.txt) contains just the numbered messages.

[01–03 · Where the idea came from](#where-the-idea-came-from) · [04–08 · The deck becomes a city](#the-deck-becomes-a-city) · [09–10 · The first residents](#the-first-residents) · [11–19 · A name and a first release](#a-name-and-a-first-release) · [20–24 · A second pass through the city](#a-second-pass-through-the-city) · [25–28 · A reason to come back](#a-reason-to-come-back) · [29–32 · Music, film and publication](#music-film-and-publication)

## Where the idea came from

### 01. A place to enter

> wanted to make a submission of astra worlds

The project began under the name Astra Worlds. This edition is prepared for [Astra Games](https://astra-games.ycombinator.com/).

### 02. Who brings the idea?

_Reply to a question about starting a new world or bringing an existing one._

> first explore the other projects get an sense of idea, the direction will be min eoriginal, ill give you the idea

The creator wanted to supply the premise. The next message changed the plan for looking at references.

### 03. A change of plan

> actually stop it must be my original ideation no?

The next prompt is the first design brief. It already contains the deck, the currency and three eras of architecture.

## The deck becomes a city

### 04. Ten cards and a budget

> lets make a roguelike card game, you design about 10 cards and have a currency system, you could swipe or left on a card and that card has the ability to build Architecture in your city (cards could be of different types medieval present future) and they could have different benefits like effect on economy or time reductions etc..

Each card spends money and construction days. Guild Works makes later buildings cheaper. The [card table](../GUIDE.md#the-ten-cards) gives the numbers, and [the rules](../src/rules.js) calculate the offer.

### 05. Build the models in code

> use no generative AI no imagen, use only native coded models!

The buildings start as [geometry](../src/mesh.js). The [district code](../src/districts.js) assembles that geometry into neighborhoods. The final game uses no image generator or imported 3D models.

### 06. A whole block at a time

> no it should feel like a proper city, like you insert segments of a city, cities skylines. keep the ui EA adjacent with the end game reaching post singularity utopia

The [site planner](../src/planner.js) lets the player choose an address. At 100 progress the city reaches [post-singularity utopia](../src/utopia.js), and the player can keep building.

### 07. Divide the design work

> launch subagents if needed one for modelling only, one for ideation (map to cities skylines) and one for a sense of abstraction

Three questions shaped the design. What belongs in a district? How should it connect to the street? What can the player recognize at card size? Compare the [city models](../src/models.js) with the [card art](../src/posters.js).

### 08. Step off the board

> launch more subagents one that keep track of the meta directve (sities skyliens but more exploratory in nature), once you create it you can roam the world too..

The player can leave the plan, walk through the streets and enter a building. [Roam](../src/roam.js) and the [street view](../src/street.js) share the city with the planner.

## The first residents

### 09. Keep the opening fast

> launch subagents and refine the 3d models make them look better, make sure the progression is NOT SLOW, its not a freemium game its an exploration it should be fast for an astra worlds submission, make the free roam better add interactables buildings cars etc.. add some tracing and optimize performancne.
>
> EA REFERENCES (effective altruism) must be there (very subtle only catchable by the finest eye) launch subagents 3

The opening Discovery deal reaches utopia in five builds. Try the [first minute](../GUIDE.md#your-first-minute), then ask Penn about his coffee budget. The [Discovery checks](../test/discovery.cjs) also play shuffled deals.

### 10. Populate the city with Dots

_A reference clip accompanied this message. The one-shot remark describes the clip._

> this was execluisvely one shot by 6.3 astra. perhaps if we can borrow some aesthetics from here, one solid change: populate the city with dots!

Scout and the residents have [jointed character models](../src/dot-model.js) and [street behavior](../src/dots.js). Tap someone on a sidewalk to say hello.

## A name and a first release

### 11. Effective Brick

> lets make it final, work on the logo and the name the name is effective brick

The name stuck. The [title screen](../src/title.js) now doubles as a dock where a neighbor can greet the player on a later visit.

### 12. The joke behind the name

> its a parody of the effective alrtruism moment lol

The running question became “How much good can one brick do?” The [Meridian Charter](../src/charter.js) takes it seriously enough to make the player plan jobs and transport.

### 13. A flying brick

> make the logo similar to e/acc logo but funny

The [pixel logo](../dist/Effective-Brick-Pixel-Logo.png) gives a brick a face and a trail of speed lines. The [badge renderer](../src/badge.js) draws it for the game.

### 14. Get it ready to ship

> yeah looks good polish it an then make it ready to ship.

The [build script](../build.cjs) packs the code, fonts and audio into [one offline HTML file](../dist/Effective-Brick.html).

### 15. Three minutes in Meridian Bay

> make a 3 minute walkthrough next.

The [walkthrough controller](../render/walkthrough.cjs) plays the city from the opening hand through a Charter victory. The [chapter script](../render/chapters.cjs) sets the timing.

### 16. Change the music

> remove the annoying chatgpt signature music, do something like the 6.3 astra launch video

The walkthrough uses the original score *Right of Way*. The [score](../render/underscore.cjs) and the [mixer](../render/mix.cjs) time it to the game. The launch video served as a reference.

### 17. A playable link

> host it on chatgpt sites so its ready for submission

The [web build](../render/site.cjs) separates the audio from the game so a player can [start in the browser](https://effective-brick.modestglove128.chatgpt.site/).

### 18. Open the doors

_Reply to the hosting visibility question._

> Yes, anyone with the link can play

The public game is on ChatGPT Sites. [Start on the train](https://effective-brick.modestglove128.chatgpt.site/#lasttrain) to see the scene from the trailer.

### 19. A cover for phones

> give me the portrait cover as well png

The [portrait renderer](../render/portrait.cjs) composes three covers. The [9 × 16 PNG](https://github.com/collatzy/game/releases/download/v3.5.0/Effective-Brick-Portrait.png) is the tall one.

## A second pass through the city

### 20. The long study session

_A second video accompanied this prompt as a reference for buildings._

> building can be inspired by this.
>
>
>
> I am going on a 12 hour study session, i grant you full permission to do anything you like for the development/welfare of the project. DO NOT DISTURB ME.
>
>
>
> some ideas
>
> 1\) you can go through a modern game's graphics menu and add all those effects ambient occlusion shadowmaps etc.. while keeping performance optimum<br>
> 2\) design better 3d models (NO DIFFUSION MODELS/IMAGEN is allowed)<br>
> 3\) work on animations/rigs/smoothness<br>
> 4\) add real gameplay depth (take inspiration from 4X games stellerais,cities skylines be strict about this)<br>
> 5\) add sound, codex can do sound now so you can as well the msot real<br>
> 6\) add authentic designs pencil made somewhere here and there<br>
> 7\) easter eggs, minigames inside it
>
> megacook

The [graphics options](../src/optics.js) cover the lighting pass. The campaign grew into a 16-round race with two rival cities. The [sketchbook](../src/pencil.js) and [minigames](../src/activities.js) give the player reasons to stop along the way.

### 21. Give the player the keys

> add vehicular modes of transport (if one wants to free roam)<br>
> more modes of freedom in open worl exploration<br>
> you can interact with ai agent<br>
> all names should indirectly reference some media (to add iconicness)<br>
> then we need game mechanics

[Ride a bike](https://effective-brick.modestglove128.chatgpt.site/#bike), [take a boat](https://effective-brick.modestglove128.chatgpt.site/#boat) or [fly](https://effective-brick.modestglove128.chatgpt.site/#plane). The [guide named Finch](../src/finch.js) uses local rules and the player’s city to answer questions.

### 22. A different interface

> the ui should feel like a classic 2d retro modern game, this currently feels like unaunthentic ai slop<br>
> [https://models.spriters-resource.com/](https://models.spriters-resource.com/)<br>
> here are some models you can use in the game (i have the permission)

The menus draw on [pixel lettering and controls](../src/enamel.js). The models stayed original. The resource link in this prompt and the next is part of the conversation.

### 23. A place to hang out

> give club penguin vibes if you feel my drift<br>
> [https://models.spriters-resource.com/](https://models.spriters-resource.com/)<br>
> also you are free to use models from here!

At [Club 88](https://effective-brick.modestglove128.chatgpt.site/#club), the player can walk over to a friend, put on a record or try the arcade. The [sprites](../src/puppets.js) and [room](../src/club.js) are built in code.

### 24. Another pass on the menus

> more retro/ taste (yes taste) color gradient for the menus they look unathunthetic slop...

The [opening screen](../src/title.js) puts the buttons over an animated [waterfront at sunset](../src/coast.js). The sign over the dock is also a way onto the train.

## A reason to come back

### 25. Why start a second city?

> after menus ui revamp is done (take inspiration from club penguin and the classicla greats) then find 2-3 directions for the gameplay loop that make it worthwhile to come back to and then discuss with me

The focus moves from the appearance of the menus to what a player might want to find on a return visit. The choice is recorded in [prompt 28](#28-a-city-that-remembers).

### 26. Continue

> continue

The first of two separate follow-ups. This turn stopped before completing.

### 27. Continue again

> continue

The second follow-up led to the choice below.

### 28. A city that remembers

_Answer to “What should bring you back to Effective Brick for a second or third session?”_

> Residents who remember your choices and change the city

[Letters](../src/letters.js) lead to twelve endings across six piers. Deliver a toy piano to Oat and it stays on his shelf when you start another city. The [return-trip test](../render/after-hours.cjs) plays through the deliveries and reloads.

## Music, film and publication

### 29. An original track

> 0build an original track

[The 12:12](https://effective-brick.modestglove128.chatgpt.site/#jukebox) is Echo’s Club 88 single, made with the Sound tool. On the B-side, [the game arranges](../src/pressing.js) four notes from the player and a part for each pier with a gift.

### 30. Show the difference

> unsloppify everything ship clear improvement deltas

[Compare ten scenes](https://effective-brick.modestglove128.chatgpt.site/trailer#stills) from versions 3.4 and 3.5. Choose **Train** to compare the old rooftop view with a seat in the carriage.

### 31. Three passes and a short film

> launch 3 subagents and improve everything else, complete the cycle and then record a production reasy video trailer (21 seconds all human Taste)

Three subagents worked on the streets, the card interface and Night Post. The [shot script](../render/last-train.cjs) plays the Metro Hub card and boards the train. [The Last Train](https://effective-brick.modestglove128.chatgpt.site/trailer) runs 630 frames at 30 fps.

### 32. Publishing the project

> now lets push this game and its code to my github (game), make it public
>
> then also made a prompt/transcripts read me, where you highlight every prompt i made<br>
> we are submitting for astra games &#64;ycombinator

This is the request to publish the [game and source](../README.md) and document the prompts for Astra Games. It closes this transcript.

---

[Play](https://effective-brick.modestglove128.chatgpt.site/) · [Browse the source](../src/) · [Read the guide](../GUIDE.md) · [Return to the first prompt](#01-a-place-to-enter)
