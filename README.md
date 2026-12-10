# vor_zaa portfolio

The content behind https://vorzaa.carrd.co. The Carrd page only holds a two-line loader. Everything you see comes from this repo, so changes go live within about 10 minutes of a push, with no Carrd editing.

## Editing

Edit **content.json**:

- **Link a game:** add `{ "placeId": 123, "title": "Name", "role": "Scripter", "note": "" }` to `games`. The place ID is the number in the game's URL.
- **Link a group:** add `{ "groupId": 123, "title": "Name", "role": "Developer", "note": "" }` to `groups`. The group ID is the number in the community's URL.
- `title` is optional. Leave it out to use the game's or group's current Roblox name.

The icon, visits, current players and member count are fetched live from Roblox each time someone opens the page.

## Fallback stats

`snapshot.json` holds the last saved stats, which the page shows first and keeps if the live fetch fails. Refresh it with `node scripts/snapshot.mjs` (Node 18+) when you add games or groups.

## Carrd embed

```html
<style>html,body{background:#0d0d0f!important}body::before{display:none!important}#text01,#divider11,#text07,#buttons02,#buttons11,#divider12,#buttons07,#divider08,#text10,#buttons08,#buttons10{display:none!important}</style>
<div id="vz-root"></div>
<script src="https://vorzaadev.github.io/portfolio/site.js"></script>
```
