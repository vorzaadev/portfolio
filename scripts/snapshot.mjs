// Saves the current Roblox stats into snapshot.json.
// The page fetches live stats itself; this file is only the fallback it shows
// if the live fetch fails. Run it before pushing: node scripts/snapshot.mjs
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('..', import.meta.url);
const content = JSON.parse(await readFile(new URL('content.json', root), 'utf8'));
const prev = await readFile(new URL('snapshot.json', root), 'utf8').then(JSON.parse).catch(() => ({ games: {}, groups: {} }));

const get = async (url) => {
  const r = await fetch(url, { headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
};

const snap = { updatedAt: new Date().toISOString(), avatar: prev.avatar || null, games: {}, groups: {} };

// Games: placeId -> universeId -> stats + icon
for (const g of content.games) {
  const key = String(g.placeId);
  let universeId = prev.games?.[key]?.universeId;
  if (!universeId) universeId = (await get(`https://apis.roblox.com/universes/v1/places/${g.placeId}/universe`)).universeId;
  snap.games[key] = { ...(prev.games?.[key] || {}), universeId };
}
const uids = Object.values(snap.games).map((g) => g.universeId).filter(Boolean);
if (uids.length) {
  const [info, icons] = await Promise.all([
    get(`https://games.roblox.com/v1/games?universeIds=${uids.join(',')}`),
    get(`https://thumbnails.roblox.com/v1/games/icons?universeIds=${uids.join(',')}&size=150x150&format=Png&isCircular=false`),
  ]);
  for (const g of Object.values(snap.games)) {
    const d = info.data.find((x) => x.id === g.universeId);
    const ic = icons.data.find((x) => x.targetId === g.universeId);
    if (d) Object.assign(g, { name: d.name, visits: d.visits, playing: d.playing, favorites: d.favoritedCount });
    if (ic?.imageUrl) g.icon = ic.imageUrl;
  }
}

// Groups: name, members, icon
const gids = content.groups.map((g) => g.groupId);
for (const id of gids) {
  const d = await get(`https://groups.roblox.com/v1/groups/${id}`);
  snap.groups[String(id)] = { name: d.name, members: d.memberCount };
}
if (gids.length) {
  const icons = await get(`https://thumbnails.roblox.com/v1/groups/icons?groupIds=${gids.join(',')}&size=150x150&format=Png&isCircular=false`);
  for (const ic of icons.data) if (ic.imageUrl) snap.groups[String(ic.targetId)].icon = ic.imageUrl;
}

// Avatar
try {
  const a = await get(`https://thumbnails.roblox.com/v1/users/avatar?userIds=${content.robloxUserId}&size=420x420&format=Png&isCircular=false`);
  if (a.data?.[0]?.imageUrl) snap.avatar = a.data[0].imageUrl;
} catch {}

await writeFile(new URL('snapshot.json', root), JSON.stringify(snap, null, 2) + '\n');
console.log(`snapshot: ${Object.keys(snap.games).length} games, ${Object.keys(snap.groups).length} groups`);
for (const [k, g] of Object.entries(snap.games)) console.log(' ', k, g.name, g.visits, g.playing);
