// The Library's "Write a story" tab: an adventure book made from the player's choices, read in library.js's reader.
// Its own world, not the King of the Mythical Creature Kingdom's: none of those books' places or characters.
// save.library.draft is the story being made; save.library.own the ones put on the shelf, each {id, title, who, name,
// skill, side, place, villain, deed, item, end}. library.js's libBook("o" + id) turns one into a book with stBook.
// Nobody gets hurt: villains are stopped, shrunk, cheered up or invited to tea.
const stCap = s => s.charAt(0).toUpperCase() + s.slice(1);
const ST_SKILL = {
  brave: { name: "Brave", icon: "🦁", is: "braver than anybody for a hundred miles",
    pass: H => `"I'm not scared," said ${H}, which wasn't quite true, and went first anyway.`,
    fight: H => `${H} didn't run away. ${H} stood right there and didn't even blink.` },
  clever: { name: "Clever", icon: "🧠", is: "cleverer than a whole library of books",
    pass: H => `${H} sat down, thought very hard for one whole minute, and then had a brilliant idea.`,
    fight: H => `${H} spotted something nobody else had noticed: a loose rope, a wobbly floorboard and a big bucket of custard. That gave ${H} an idea.` },
  fast: { name: "Super fast", icon: "⚡", is: "faster than a sneeze",
    pass: H => `${H} took a run-up and went so fast that ${H}'s feet hardly touched the ground.`,
    fight: H => `${H} zoomed left. ${H} zoomed right. ${H} zoomed round and round in circles until the villain was so dizzy they had to sit down.` },
  kind: { name: "Kind", icon: "💛", is: "kinder than a warm blanket on a cold night",
    pass: H => `${H} spoke to it gently, and shared the last of the sandwiches. After that it was happy to help.`,
    fight: H => `${H} didn't shout back. ${H} said, very quietly, "You don't seem very happy." And for a moment, the villain stopped.` },
  funny: { name: "Funny", icon: "🤪", is: "funnier than a tickling machine",
    pass: H => `${H} told a joke so silly that it laughed and laughed until it got out of the way.`,
    fight: H => `${H} pulled the silliest face in the history of faces. The villain tried not to laugh. The villain tried really, REALLY hard.` },
  strong: { name: "Strong", icon: "💪", is: "strong enough to lift a cow with one hand",
    pass: H => `${H} rolled up both sleeves, picked up the biggest rock there was, and made a way through.`,
    fight: H => `${H} grabbed the edge of the huge table and lifted it right over ${H}'s head, like a shield.` },
};
const ST_SIDE = {
  dragon: { name: "Tiny dragon", icon: "🐉", who: "Ember", intro: "a tiny dragon called Ember, no bigger than a teapot", panic: "was so worried that little puffs of smoke kept coming out of its nose",
    joke: "kept trying to toast marshmallows, and kept setting fire to the bag instead.", help: "took a huge breath and sneezed, so hard that a little ball of fire shot across the room and set everything free." },
  owl: { name: "Wise old owl", icon: "🦉", who: "Professor Hoot", intro: "a very old owl called Professor Hoot, who wore tiny spectacles", panic: "had flown so fast that its spectacles were on upside down",
    joke: "kept telling everybody facts. Did you know a snail can sleep for three years? Nobody did. Nobody asked, either.", help: "swooped down, grabbed it in both feet and flew it to safety." },
  goblin: { name: "Grumpy goblin", icon: "👺", who: "Snitch", intro: "a grumpy goblin called Snitch, who complained about absolutely everything", panic: "was crosser than ever, which is saying something",
    joke: "complained about the weather, the walking, the sandwiches and the colour of the sky. Then complained about complaining.", help: "said \"Oh, FINE,\" in the grumpiest voice ever, and picked the lock in two seconds flat." },
  robodog: { name: "Robot dog", icon: "🤖", who: "Bolt", intro: "a clanking robot dog called Bolt, with a wagging antenna for a tail", panic: "was beeping so fast that it sounded like an alarm clock",
    joke: "kept fetching sticks, even when nobody had thrown one. Bolt had fetched forty-two sticks by lunchtime.", help: "sniffed with its robot nose, beeped three times, and dug a tunnel straight to it." },
  ghost: { name: "Friendly ghost", icon: "👻", who: "Wisp", intro: "a friendly little ghost called Wisp, who was scared of the dark", panic: "was so frightened it had gone even paler than usual",
    joke: "kept floating through trees by accident and saying \"Ow,\" even though ghosts can't feel anything.", help: "floated straight through the wall, unlocked it from the other side, and said \"Boo,\" just to be polite." },
  unicorn: { name: "Unicorn", icon: "🦄", who: "Sparkle", intro: "a unicorn called Sparkle, who was not very good at being sparkly", panic: "was so upset that its horn had gone all droopy",
    joke: "tried very hard to make rainbows. It made one small grey one, then a sort of beige one.", help: "tapped it with its horn, and for the first time ever it really did sparkle: so brightly that everything came undone." },
};
const ST_PLACE = {
  mountains: { name: "the Frostfang Mountains", icon: "🏔️", look: "The wind howled like wolves, and the snow was as deep as a house.",
    stop: "Then they came to a bridge made of ice, over a gap so deep you couldn't see the bottom. It creaked. It cracked.", past: "And just like that, they were across, as the bridge fell away behind them with a CRASH.", find: "inside a cave of glittering blue ice" },
  sea: { name: "the Sunken City", icon: "🐙", look: "They sailed out to sea, then put on bubble helmets and sank down, down, down, past fish as big as buses.",
    stop: "At the city gate lay a giant octopus, fast asleep, with all eight arms wrapped round the door.", past: "Very slowly, one arm at a time, the octopus let go, rolled over and started to snore.", find: "inside an enormous clam shell, on the floor of an old temple" },
  forest: { name: "the Whispering Forest", icon: "🌲", look: "The trees whispered secrets as they walked past. Most of the secrets were about other trees.",
    stop: "Then the paths began to move. Every way they turned, they ended up right back where they started.", past: "At last the trees gave up, the paths stood still, and the way ahead was clear.", find: "in a hollow at the top of the oldest tree" },
  volcano: { name: "Volcano Island", icon: "🌋", look: "The ground was hot enough to fry an egg on, and the sky was full of smoke.",
    stop: "In their way was a river of bubbling, glowing lava, with no bridge at all.", past: "Hop, skip and JUMP, from one cool black stepping stone to the next, they made it to the other side.", find: "in a nest in the rocks, still warm" },
  clouds: { name: "the Castle in the Clouds", icon: "☁️", look: "They climbed a beanstalk so tall that it went right through the clouds, and there, floating in the sky, was a castle.",
    stop: "But the castle's stairs kept vanishing, one step at a time, as soon as anybody stood on them.", past: "Up and up they went, step after step, until they were standing at the very top.", find: "inside a cloud shaped exactly like a sheep" },
  clockwork: { name: "Clockwork City", icon: "⚙️", look: "Everything in the city ticked and whirred: clockwork birds, clockwork trams, even clockwork cats.",
    stop: "The only way in was through a wall of giant spinning gears, turning faster and faster.", past: "They slipped through the gears in the tiny gap between one TICK and the next TOCK.", find: "inside a broken cuckoo clock" },
};
const ST_VILLAIN = {
  giant: { name: "the Grumbling Giant", icon: "🗿", hue: "#a86e3c", look: "as tall as ten houses, with a beard full of birds' nests", lair: "a cave as big as a cathedral",
    shout: "FEE FI FO… OH, WHO CARES! GO AWAY!", attack: "reached down with an enormous hand", why: "my tooth hurts so much, and nobody ever comes to help" },
  witch: { name: "the Ice Witch", icon: "❄️", hue: "#5ab0e0", look: "as blue as a glacier, with eyes like frozen stars", lair: "a palace made entirely of icicles",
    shout: "NOBODY WILL EVER BE WARM AGAIN!", attack: "sent a blizzard whirling round the room", why: "nobody has ever, ever invited me to a party" },
  pirate: { name: "Captain Bonejaw", icon: "🏴‍☠️", hue: "#4a5a7a", look: "a sky pirate with a hook for a hand and a beard full of seagulls", lair: "a flying pirate ship with tattered black sails",
    shout: "ARRR! IT'S ALL MINE NOW!", attack: "swung down on a rope, waving his hook", why: "my crew sailed off without me, and I've had nobody to play cards with for a hundred years" },
  mud: { name: "the Mud King", icon: "👑", hue: "#7a6a3a", look: "made entirely of mud, with a crown of rotten sticks", lair: "a squelchy throne in the middle of a bubbling swamp",
    shout: "SQUELCH! BOW DOWN TO THE MUD KING!", attack: "threw great big dollops of mud everywhere", why: "I hate being muddy, and I've never known how to have a bath" },
  shadow: { name: "the Shadow Beast", icon: "👁️", hue: "#5a3a8a", look: "a creature of darkness with a hundred glowing eyes", lair: "a tall black tower with no windows at all",
    shout: "DARKNESS FOREVER! HA HA HA!", attack: "spread out like a cloud of ink until the whole room went dark", why: "I'm scared of the dark, really truly scared, and I didn't want anybody to know" },
  gloom: { name: "Professor Gloom", icon: "🌧️", hue: "#6a7a8a", look: "a gloomy inventor in a cape made of rain clouds", lair: "a laboratory full of fizzing, buzzing, bubbling machines",
    shout: "MY MISERY MACHINE WILL MAKE THE WHOLE WORLD SAD!", attack: "pulled a big lever, and the Misery Machine began to rumble", why: "I've forgotten how to smile, and I wanted everybody else to forget too" },
};
const ST_DEED = {
  sun: { name: "Stole the sun", icon: "☀️", did: "stolen the sun", then: "Now it was dark all day long. The flowers had stopped growing, and the birds didn't know when to sing.",
    want: "Give back the sun!", hid: "the sun, squashed into a glass jar", fixed: "The sun shot out of the jar and up into the sky, and everything was bright and warm again." },
  rivers: { name: "Froze the rivers", icon: "🧊", did: "frozen every river and every lake", then: "The fish were stuck, the boats were stuck, and nobody could even have a bath.",
    want: "Unfreeze the rivers!", hid: "a big golden key with a snowflake on it", fixed: "As soon as the key turned, CRACK! Every river in the land began to flow again." },
  eggs: { name: "Took the dragon eggs", icon: "🥚", did: "taken all the dragon eggs from the dragons' nests", then: "The mother dragons were so sad that they cried hot tears, and their tears made the rain go steamy.",
    want: "Give the dragons their eggs back!", hid: "a big basket of speckled dragon eggs, wrapped up warm", fixed: "They carried the basket all the way home, and every egg hatched on the very same day." },
  colours: { name: "Stole the colours", icon: "🎨", did: "stolen every colour in the world", then: "Everything had gone grey. Grey grass, grey sky, grey ice cream. Even rainbows were grey.",
    want: "Give everybody their colours back!", hid: "a huge paint pot, glowing with every colour there is", fixed: "The pot tipped over, and colours splashed out across the whole world: red, orange, yellow, green, blue and purple!" },
  sleep: { name: "Sent everyone to sleep", icon: "😴", did: "sent the whole town to sleep", then: "Everybody had nodded off: the baker, the teacher, the mayor and even the dogs. Snoring filled the streets.",
    want: "Wake everybody up!", hid: "an enormous alarm clock", fixed: "BRRRRING! The alarm went off, and all over town people sat up, yawned and said, \"What did I miss?\"" },
  laughs: { name: "Stole the laughter", icon: "😂", did: "stolen all the laughter", then: "Nobody could laugh any more. The jokes still worked. The laughs just wouldn't come out.",
    want: "Give everybody their laughs back!", hid: "a big wooden box, wobbling and giggling all by itself", fixed: "The lid flew off, and out came every laugh in the world: giggles, chuckles, snorts and a very loud guffaw." },
};
const ST_ITEM = {
  map: { title: "The Magic Map", name: "a map that drew itself", icon: "🗺️", power: "Wherever you are, it draws the way to wherever you want to go.",
    use: "unrolled the map. Lines spread across it, and they showed a secret door right behind the throne." },
  feather: { title: "The Golden Feather", name: "a golden feather", icon: "🪶", power: "Hold it tight and you can fly!",
    use: "held the golden feather tight, and floated up, up and up, right out of reach, all the way to the top shelf." },
  lantern: { title: "The Lantern of Seeing", name: "a lantern that sees through anything", icon: "🏮", power: "Its light can see through walls, and floors, and even fibs.",
    use: "held up the lantern. Its light shone straight through the walls and showed what was hidden inside them." },
  boots: { title: "The Thunder Boots", name: "a pair of thunder boots", icon: "🥾", power: "Stamp your foot in them and you'll make a clap of thunder.",
    use: "stamped as hard as possible. BOOM! The thunder shook the whole place, and something fell off a high shelf with a clatter." },
  whistle: { title: "The Silver Whistle", name: "a silver whistle", icon: "🎶", power: "Blow it and any animal will come to help.",
    use: "blew the whistle. In flew a hundred birds, in scuttled a thousand mice, and they found what was hidden in no time." },
  snacks: { title: "The Never-Ending Snacks", name: "a bag of never-ending snacks", icon: "🍪", power: "However much you take out, there's always more inside.",
    use: "held out the bag of snacks. Even villains get hungry, and while the villain munched, there was time to look around." },
};
const ST_END = {
  friends: { name: "Best friends", icon: "🤝", title: "A New Friend", lines: (H, S, V, P, why) => [`Then ${V} sat down with a bump and began to cry.`, `"I only did it because ${why}," ${V} sniffed.`,
    `${H} sat down too, and listened. And when ${V} had finished, ${H} said, "Well, you don't have to be on your own any more."`, `From that day on, ${V} came for tea every Sunday. ${S} even let ${V} have the biggest slice of cake. Well, nearly the biggest.`] },
  tiny: { name: "Shrunk", icon: "🔍", title: "Smaller and Smaller", lines: (H, S, V) => [`${stCap(V)} was so cross, and stamped so hard, that something very strange began to happen.`, `${stCap(V)} began to shrink. Smaller, and smaller, and SMALLER, until ${V} was no bigger than a pea.`,
    `"Put me down!" squeaked ${V}, in the tiniest voice you ever heard.`, `These days, ${V} lives in a teacup on ${H}'s windowsill, and is really quite nice. Mostly.`] },
  party: { name: "A big party", icon: "🎉", title: "The Biggest Party Ever", lines: (H, S, V) => [`Everybody from miles around came to say thank you, and they had the biggest party there has ever been.`, `There was music, and dancing, and a cake as tall as a tree.`,
    `${H} danced all night, and ${S} danced on the table, which was against the rules.`, `And right at the back, trying not to be seen, was ${V}, dancing the worst dance anybody had ever seen. Somebody had to invite them. So ${H} did.`] },
  ruler: { name: "Crowned!", icon: "👑", title: "Long Live the New Ruler", lines: (H, S, V, P) => [`Everybody in ${P} gathered in the great hall. Trumpets played. Flags waved.`, `"For saving us all," said the oldest of them, "we would like you to be our ruler."`,
    `And so ${H} was crowned the ruler of ${P}, with ${S} as chief helper and official snack taster.`, `The very first new rule was that ${V} had to say sorry to everybody. It took three whole days.`] },
  globe: { name: "Snow globe", icon: "🔮", title: "Trapped in a Snow Globe", lines: (H, S, V) => [`${stCap(V)} roared and charged, slipped on a marble, and went flying across the room.`, `Straight into an old snow globe that was standing on a shelf. POP! The lid closed with a click.`,
    `Now ${V} lives inside it, on ${H}'s bookshelf. Give it a shake, and you can see ${V} shaking a tiny fist and shouting very tiny words.`, `Nobody is quite sure what ${V} is shouting. It's probably best not to know.`] },
  home: { name: "Home for tea", icon: "🫖", title: "Home in Time for Tea", lines: (H, S, V) => [`They rushed all the way home, and got there just in time for tea.`, `"Where have you been?" everybody asked. "We've been saving the world," said ${H}. Everybody laughed. Nobody believed a word of it.`,
    `Nobody except ${S}, who was hiding under the bed, eating the last biscuit.`, `And somewhere far away, ${V} was making a new plan. But that is a story for another day.`] },
};
// The panel's rows: the draft's key, title, list.
const ST_ROWS = [["skill", "What's our hero like?", ST_SKILL], ["side", "Who comes along?", ST_SIDE], ["place", "Where is the adventure?", ST_PLACE], ["villain", "Who's the villain?", ST_VILLAIN],
  ["deed", "What have they done?", ST_DEED], ["item", "What magic thing do they find?", ST_ITEM], ["end", "How does it end?", ST_END]];
const ST_START = { who: null, name: "Robin", skill: "brave", side: "dragon", place: "mountains", villain: "witch", deed: "sun", item: "feather", end: "friends", title: "", editing: null };
save.library.own = save.library.own || [];
save.library.draft = { ...ST_START, ...save.library.draft };
for (const [k, , list] of ST_ROWS) { if (!list[save.library.draft[k]]) save.library.draft[k] = ST_START[k]; save.library.own.forEach(o => { if (!list[o[k]]) o[k] = ST_START[k]; }); }

// The hero's name: a saved character (wedding.js's partnerOf), or the name typed in.
const stHero = o => partnerOf(o.who)?.one.name || o.name || "Robin";
const stTitle = o => o.title || `${stHero(o)} and ${ST_VILLAIN[o.villain].name}`;
// The book: {title, tag, hue, chapters: [{name, text: [lines]}]}, as library.js's reader wants.
function stBook(o) {
  const H = stHero(o), K = ST_SKILL[o.skill], S = ST_SIDE[o.side], P = ST_PLACE[o.place], V = ST_VILLAIN[o.villain], D = ST_DEED[o.deed], I = ST_ITEM[o.item], E = ST_END[o.end];
  const v = V.name, Pt = P.name.replace(/^the /, "The ");
  return { title: stTitle(o), tag: `Starring ${H}`, hue: V.hue, own: true, chapters: [
    { name: "Bad News", text: [`Once upon a time, in a little house at the edge of a little town, there lived ${H}.`, `${H} was ${K.is}.`,
      `One stormy night, there was a tap-tap-tap at the window. It was ${S.intro}.`, "HELP! HELP! HELP!", `${S.who} ${S.panic}.`,
      `"Terrible news!" said ${S.who}. "${stCap(v)} has ${D.did}!"`, D.then, `"${stCap(v)} lives far away, in ${P.name}," said ${S.who}. "And nobody who has gone there has ever come back. Well, not on time for dinner, anyway."`,
      `${H} put on a coat, packed some sandwiches, and opened the door.`, `"Then there's only one thing to do," said ${H}. "We're going to ${P.name}!"`] },
    { name: `The Journey to ${Pt}`, text: [`They walked for three days and three nights.`, P.look, `All the way there, ${S.who} ${S.joke}`, P.stop, `"What now?" said ${S.who}.`, K.pass(H), P.past] },
    { name: I.title, text: [`Deep in ${P.name}, ${P.find}, something was glowing.`, `${H} reached in, and pulled out ${I.name}!`,
      `"I've heard about those," said ${S.who}, eyes wide. "${I.power}"`, `${H} tucked it safely away. "That might come in handy," said ${H}.`] },
    { name: `The Lair of ${stCap(v)}`, text: [`At last they reached ${V.lair}.`, `The great door creaked open all by itself. CREEEEAK.`, `And there, on an enormous throne, sat ${v}.`, `${stCap(v)} was ${V.look}.`, V.shout,
      `${S.who} hid behind ${H}. ${H} took a deep breath.`, `"${D.want}" said ${H}.`, "NEVER!"] },
    { name: "The Big Showdown", text: [`${stCap(v)} ${V.attack}.`, K.fight(H), `Then ${H} remembered ${I.name.replace(/^an? /, "the ")}. ${H} ${I.use}`, `There it was: ${D.hid}! But it was locked up tight.`,
      `${S.who} ${S.help}`, D.fixed, `"HOORAY!"`] },
    { name: E.title, text: [...E.lines(H, S.who, v, P.name, V.why), "THE END"] },
  ] };
}
// A cover: the villain big, in its colour, and the title.
function stCover(o) {
  const V = ST_VILLAIN[o.villain], h = V.hue, T = titleLines(stTitle(o), 15);
  return `<svg viewBox="0 0 200 280" width="100%" height="100%"><rect x="2" y="2" width="196" height="276" rx="9" fill="${shade(h, .35)}" stroke="${shade(h, .2)}" stroke-width="4"/><rect x="4" y="4" width="15" height="272" rx="5" fill="#000" opacity=".3"/><rect x="27" y="11" width="162" height="258" rx="5" fill="none" stroke="#f2c230" stroke-width="2.5" stroke-dasharray="8 4"/>
    <circle cx="108" cy="104" r="58" fill="${h}" opacity=".45"/><text x="108" y="128" text-anchor="middle" font-size="70">${V.icon}</text><text x="40" y="58" font-size="26">${ST_SIDE[o.side].icon}</text><text x="150" y="180" font-size="26">${ST_ITEM[o.item].icon}</text>
    <text y="206" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="16" fill="#fff">${T.map((l, n) => `<tspan x="108" dy="${n ? 18 : 0}">${esc(l)}</tspan>`).join("")}</text></svg>`;
}

// The Write a story tab.
function stPanel() {
  const D = save.library.draft, hero = (k, s) => `<button class="card${D.who === `${k}:${s.id}` ? " on" : ""}" data-stwho="${k}:${s.id}">${cardPic(WED_KINDS[k][0], s.pick)}<div class="nm">${esc(s.name)}</div></button>`;
  const saved = Object.keys(WED_KINDS).flatMap(k => WED_KINDS[k][1]().map(s => hero(k, s))).join("");
  return `<p class="ptip">Make up your own adventure! Pick a hero and everything else, then tap <b>Write it</b> to read your book. It goes on the shelf.</p>
    <div class="bkownhead"><button class="ownname" data-sttitle>✏️ ${esc(stTitle(D))}</button><button class="big" data-stdice title="Make it all up">🎲</button><button class="big go" data-stwrite>📖 Write it!</button></div>
    <h3>Who's the hero?</h3><div class="gallery"><button class="card${D.who ? "" : " on"}" data-stname><div class="stnew">✏️</div><div class="nm">${esc(D.name)}</div></button>${saved}</div>` +
    ST_ROWS.map(([k, title, list]) => `<h3>${title}</h3><div class="strow">` + Object.entries(list).map(([v, o]) => `<button class="tbtn tbig${D[k] === v ? " on" : ""}" data-st="${k}:${v}"><span class="tpic">${o.icon}</span>${o.name}</button>`).join("") + `</div>`).join("") +
    (D.editing ? `<p class="ptip">You're changing a story that's already on the shelf. <button class="big" data-stnew>📝 Start a new one instead</button></p>` : "");
}
const stAny = L => { const k = Object.keys(L); return k[Math.random() * k.length | 0]; };
async function storyClick(t) {
  const D = save.library.draft, d = t.dataset, L = save.library;
  if (d.st) { const [k, v] = d.st.split(":"); D[k] = v; }
  else if (d.stwho) D.who = D.who === d.stwho ? null : d.stwho;
  else if ("stname" in d) { if (!D.who) { const n = await ask("What's the hero called?", "💾 Save", "Cancel", D.name, NAME_MAX); if (n === null || !n.trim()) return; D.name = n.trim(); } D.who = null; }
  else if ("sttitle" in d) { const n = await ask("What's the story called?", "💾 Save", "Cancel", stTitle(D), 40); if (n === null) return; D.title = n.trim() === stTitle({ ...D, title: "" }) ? "" : n.trim(); }
  else if ("stdice" in d) { for (const [k, , list] of ST_ROWS) D[k] = stAny(list); D.title = ""; }
  else if ("stnew" in d) Object.assign(D, { ...ST_START, who: D.who, name: D.name });
  else if ("stwrite" in d) {
    const keep = { ...D }; delete keep.editing;
    let o = L.own.find(x => x.id === D.editing);
    if (o) Object.assign(o, keep); else { o = { ...keep, id: Date.now() }; L.own.push(o); D.editing = o.id; }
    L.book = "o" + o.id; store(); render(); return openBook(L.book, 0);
  } else return false;
  store(); render(); return true;
}
// Change a story on the shelf: back into the draft.
function stEdit(id) { const o = save.library.own.find(x => x.id === id); if (!o) return; Object.assign(save.library.draft, o, { editing: id }); tab = "Write a story"; store(); render(); }
async function stRemove(id) {
  const o = save.library.own.find(x => x.id === id); if (!o || !await ask(`Take "${stTitle(o)}" off the shelf for good?`, "🗑️ Yes", "Keep it")) return;
  const L = save.library; L.own = L.own.filter(x => x !== o); if (L.book === "o" + id) L.book = 0; if (L.draft.editing === id) L.draft.editing = null; store(); render();
}
