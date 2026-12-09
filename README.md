# Tapkaro Invites

A mobile wedding invitation you can reuse for every couple. Guests tap the cover, pull the tassel, swipe the functions, open Maps, and RSVP on WhatsApp.

This demo is Aarohi & Vihaan, Pune, 14 February 2027.

## Make a new couple's invitation

1. Copy this folder.
2. Open `index.html` in any text editor.
3. Edit only the `CONFIG` block near the top. Change the words inside the quotes. Leave the labels on the left (`bride`, `venue`, `mapsUrl`…) and keep the commas.
4. Save, and open `index.html` in a browser.

Do not type a `"` character inside a value. Apostrophes are fine, as in `don't`.

`theme` is `"maroon"` (crimson and gold) or `"pastel"` (blush, sage and champagne).

`music` is `true` or `false`. When it is `true`, a guest can tap the music button. Nothing plays until they do. The tune is an original melody synthesised in the browser, not a recording.

`rsvp.number` is the family's WhatsApp number: country code first, digits only, no plus sign. `919999999999` is a fake placeholder. Replace it.

`mapsUrl` is a Google Maps link. Search the venue, tap Share, and paste the link inside the quotes.

To add a function, copy one whole `{ ... }` block inside `events`, including the comma. `icon` must be `haldi`, `mehendi`, `sangeet`, `pheras`, `reception`, or `diya`.

`couple.photo` is optional. Leave it as `""` for the lotus, or paste an `https` link to a portrait you have the right to use.

## The link preview

WhatsApp does not read `CONFIG`. When the names change, update the three lines marked `OG-PREVIEW` at the top of `index.html` so they match `CONFIG.preview`. Replace `og.jpg` (1200×630) if the picture still shows the previous couple.

## Fonts

Cormorant Garamond and Tiro Devanagari Hindi are included under the SIL Open Font License. See `FONTS-NOTICE.txt`.
