# I Will Miss You

[Open the flower](https://z9mb83.github.io/to-mansi-sharma/)

Tap to begin. The animated heart, rose geometry, music and camera path come from the original for-mansi project. After the bloom, drag to rotate, pinch or scroll to zoom, and use two fingers to pan. Tap the lettering for its message, language and English meaning. The plus button focuses on the petals. The frame button restores the whole rose. The envelope opens a letter. Press R to replay.

## Collection

Each of 20,000 curved surfaces carries a unique message. WebGL 2 renders the rose. A separate picking pass uses the same vertex shader to identify tapped text as the flower moves. Browse by number, language or phrase. Saved messages stay in local browser storage. Music uses Web Audio. Listen requires a compatible voice on the device.

- 394 direct translation pairs from [Tatoeba](https://tatoeba.org/) are included under [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/). Each card links to both contributors and sentences. Each record in translations.json holds the language code, original sentence, English sentence, original ID, original author, English ID and English author. Sentence pages use https://tatoeba.org/en/sentences/show/ followed by the ID.
- 19,606 original combinations use eight aligned language banks. These are variations on shared wishes and feelings, with English renderings. They have not all been independently reviewed by speakers.
- The card labels distinguish original variations from translated sentences. Language names include regional varieties and constructed languages.

## Build

Run `node build.cjs` with a modern Node installation. The build validates the collection and writes a self-contained index.html. Commit the rebuilt file to main for GitHub Pages. The page works offline. All rendering, music and interactions run in the browser.
