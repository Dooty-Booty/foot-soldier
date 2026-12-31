# Foot Soldier: design language
- Feeling: "I am one small soldier inside a huge cartoon castle war." Core action: one tap swings the sword.
- Genre: Atmosphere (full-screen 3D world, very little text, sound is design).
- The one unique thing: the two-castle card game seen through the eyes of a soldier in it.
- Look: inked outlines, flat toon shading. My side grey stone and red banners, their side sandstone and blue banners.
- Font: Grandstander. Accent: banner red #d63b2f. Ink #1d1a22, parchment #fff6e3. Radius 14. Spacing 4/8/16/24/32.
- Fixed rules from the user: you and every soldier have 50 health, our gate 50, the enemy gate always 3x (150). Breaking a gate opens the castle; carry the enemy king home to win, lose if they carry ours. The loser rebuilds and returns stronger. Cannons roll at most 10 m. Swords can be lost, then you punch. Soldiers act like people and sometimes run when hurt.
- No dark patterns, no emoji.
- From round 4 both armies are modern (M16, sniper on the castle wall, motorbike, tank). The king sits upstairs with royal guards (100 health). After a win their king is in our cage and the next army comes to free him.
- Two friends: one browser hosts the war, the other sees it turned around (both are red). Each side decides its own hits. Room code of 5, public relays to meet, then a direct line, relay as fallback. Both gates 150, no upgrades, all roles free. Code: "two friends, one war" in site/index.html, site/net.js. Test: node test/two.js <outDir> <modern 0|1> <relay only 0|1> [url]
