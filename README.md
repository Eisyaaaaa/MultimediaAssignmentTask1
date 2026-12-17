# Healthy Heroes Adventure

CSS3313 Multimedia Technology · Healthy Kids, Happy Lives · Team prototype

A short English game for children aged 7–9. Timo the tiger helps children practise kind choices, put together a Malaysian Healthy Plate and try active play.

## Play or edit

- To play, open **index.html** in a recent browser. Leave the files and assets folder together. No account, web service or installation is needed.
- To edit, open the **whole folder** in VS Code. Start with **content.js**. For example, edit a quiz option, save, refresh the browser and test the answer. The first answer is numbered 0, the second 1 and the third 2.
- For a portable copy, run `python3 build.py` in this folder after saving edits. This produces **Healthy-Heroes.html** with all the art, fonts and audio inside. Open that copy in a browser. Rebuild it whenever you change the source files.
- If your browser restricts local files, use `python3 -m http.server 8000 --bind 127.0.0.1` in this folder. Open http://127.0.0.1:8000/ and stop the server with Control+C when done.

## Quick demonstration

1. Tap **Hear Timo**. The speaker button controls narration and effects. The music note starts or stops the optional background track. Sound begins after a user action. Use Listen to hear the current instruction or feedback again.
2. Choose **Healthy Habits**. Help Timo invite Mia to play. In the second scene, try Run a race to hear a hint, then choose Roll a ball to each other. The ball appears between the friends. Complete the water break to earn the Kind Friend badge. Listen on the badge screen replays a short health note. Children never have to guess who has obesity.
3. Open **Build a Plate**. Try rice in the protein space. Timo names the right spot and its border lights up. Tap Grains to place the rice. The counter shows how many of the four foods are on the plate. Add fish, broccoli and banana. Children can drag, or choose a food and then its spot with two taps. Tab and Enter or Space work too. On short screens, drag near the edge to scroll. If you drop outside the plate, tap the right spot to finish the move. Clear resets an unfinished plate. Once all four foods are in place, pick a drink to go with the meal. Try sweet tea or sugary cola. Timo names the drink and explains how the choice affects your teeth. Tap Listen to hear the hint again. Choose plain water, then tap Finish to earn Plate Pro.
4. Open **Move with Me** and tap **Start**. Timo gives you five seconds to make space and sit or stand comfortably. Each of the three moves has its own countdown and a full 10 seconds of exercise, even on repeat. You can pause and resume during either part. Leaving the tab pauses the activity. The timer measures time only. There is no camera or motion tracking.
5. Choose **Hero Quiz**. The first choice on each question counts for one point if correct. Each answer gets an explanation. Completing five questions earns Quiz Explorer, even when the child is still learning. For a score of 4 out of 5, choose Try 1 question again to practise the one you missed. Each practice round keeps the original score and badges. Leaving the results ends that practice session. Replaying starts at zero and keeps the best score.
6. **My badges** shows progress. **Home** or Escape leaves a mission. Continue opens the first unfinished mission from the beginning. To prepare for another player, use My badges → Start over → Clear badges and score.

The game keeps completed badges, best score and audio choices in this browser when storage is allowed. Local-file storage can vary by browser and file location. There is no login, name collection, tracking or remote database. Within a session, play still works if storage is unavailable. Tabs sharing the same browser storage share progress and sound settings. Starting over clears those shared badges and scores.

## How the code fits together

| File | What to change |
| --- | --- |
| index.html | The page shell and the order in which the scripts load. |
| content.js | Mission names, questions, correct answers, food groups, movement cues and voice text. |
| game.js | The shared click handler calls a function for each action. The show function swaps the current screen. The place function checks food groups. The run function manages the timer. The finish function saves badges. |
| style.css | Layout, fonts, button states, focus outlines, motion and phone breakpoints. |
| coach.js and icons.js | The animated tiger and rabbit, rolling ball, answer pictures and menu icons. |
| assets | Artwork, food pictures, fonts with their licences, music, effects and narration. |
| VOICE-SCRIPT.md | All 59 spoken clips for the person recording new audio. |
| tests/game.cjs | Optional automated tests. The game itself needs no testing packages. |

The plate uses two equal quarters and one half. One fruit and one vegetable are required in the shared half for this sorting activity. The icons represent food groups. They do not measure servings. The game never weighs a child or judges health by appearance.

## Handoff for the design partner

Replace the supplied English synthetic narration with your own recordings if desired. Keep each MP3 filename and update its matching text when the wording changes. Use the script to divide recording work. Food pictures use a transparent 120 × 100 SVG canvas. Keep names unchanged when swapping illustrations. The home artwork is 1672 × 941 WebP. Leave open space for the title on the left and keep the character on the right.

The MP3 voice clips are pre-rendered. Changing text alone does not change the speech. Check the new clips by using Listen, then try a wrong and a correct answer in each mission. Rebuild the one-file version before presenting.

## Sources and production notes

- Assignment scope follows the CSS3313 team brief, **assmult.pdf**, pages 1–3, and the proposed division of work in **CSS3313_Team_Assignment_Task_Distribution.docx**. The game title, character and activity sequence are prototype choices.
- [Ministry of Health Malaysia, Malaysian Dietary Guidelines 2020, Chapter 1, printed page 12](https://hq.moh.gov.my/nutrition/wp-content/uploads/2024/03/latest-01.Buku-MDG-2020_12Mac2024.pdf#page=38) supports the plate proportions, example foods and water choice.
- [WHO, Childhood overweight and obesity](https://www.who.int/news-room/questions-and-answers/item/noncommunicable-diseases-childhood-overweight-and-obesity/) explains why obesity has several causes and why care should avoid stigma.
- [CDC, Risk Factors for Obesity](https://www.cdc.gov/obesity/risk-factors/risk-factors.html) lists sleep among several factors affecting health.
- [Ministry of Health Malaysia, Pinggan Sihat Malaysia](https://infosihat.moh.gov.my/images/media_sihat/infografik/pdf/22-Pinggan%20Sihat.pdf) illustrates the plate activity and plain water choice.
- [WHO, Sugars and dental caries](https://www.who.int/news-room/fact-sheets/detail/sugars-and-dental-caries) explains why sugary drinks can lead to tooth decay.
- [WHO, Physical activity](https://www.who.int/news-room/fact-sheets/detail/physical-activity) describes benefits for children’s muscles, fitness and heart health. The brief exercises here are practice examples.
- The prototype was built with AI assistance. The Timo home illustration was generated for this project and encoded as WebP. The coach uses SVG joint animations. The food and menu art use custom SVG paths. Lilita One and Nunito are bundled with their SIL Open Font Licences.
- Timo’s 59 English lines were generated locally with [Kokoro v1.0](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) using a blend of the US English voices af_heart (65%) and af_sarah (35%). Praat raised the pitch while preserving the speaking pace. Each line was levelled and saved as a mono MP3 at 24 kHz and 64 kbps. The game plays these files offline. The original 38.4-second instrumental loop and four sound effects were synthesized in code and encoded as stereo MP3 at 44.1 kHz and 128 kbps.

## Verification and remaining work

The automated checks use Node.js and jsdom. To repeat them in a development copy, install jsdom with `npm install --no-save --package-lock=false jsdom@31.3.0` and run `node --test tests/game.cjs`. The 27 checks cover spoken choice order, matching scripts and clip names, picture choices, the ball reveal, plate hints, drink choices and retries, missed-question practice, story retries, the plate, scoring, the five-second countdown, timer controls, badges, reset, audio settings, interrupted drags, keyboard focus, cross-tab updates, timer accuracy after pausing and storage failure. They use a simulated clock and audio player.

Before the drink choices were added, browser checks of the portable file on a local server covered the seated play scene, the Listen button, a wrong plate choice and correction, all four food placements, the transition from the five-second countdown to a 10-second move, a 4/5 quiz and a successful practice round. A further browser playthrough covered all four badges, a timed pause and resume, keyboard Clear, dragging rice into Grains at 375 × 667 and 320 × 568, and the plate at 812 × 375. Two tabs on the same local server shared test progress. Changing music and reloading preserved the badge. Resetting from one tab closed the reward screen in the other. Phone sizes were simulated using browser viewports.

Before submission, try the game on the actual presentation device. Check the new drink choices and Finish button on both desktop and phone screens. Check whether children can follow the directions without help. Team review and classroom testing remain open. The separate design report, storyboard and collaboration log are outside this development package. Record only work that each teammate actually did.
