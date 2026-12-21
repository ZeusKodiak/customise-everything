// The Library's adventure book (tab Adventure book → lbadv): one choose-your-own-adventure book, read in library.js's
// reader. At the bottom of each page you pick what to do, and that decides which page you turn to next: one book, many
// stories, twelve endings. Its own world, not the King of the Mythical Creature Kingdom's (none of those books' places or
// characters), told to "you". Nobody gets hurt: the worst that happens is getting lost and ending up home with cocoa.
// ADV: every page by a name that never changes ({n: the page number printed, pic, text, go: [[choice, page name]]}, or
// end: [icon, the ending's name] instead of go). save.library.adv: {at: the page you're on, path: the pages you came
// through (for Back), ends: {page name: 1} the endings found}. Saves keep names, so pages can be renumbered.
const ADV_TITLE = "The Lantern of Cloudhollow", ADV_HUE = "#e0a030";
const ADV = {
  start: { n: 1, pic: "🕯️", text: [
    "You live in Cloudhollow, a village so high up the mountains that the clouds come down the street like sheep.",
    "Every night the Great Lantern shines from the top of Lantern Hill. It keeps the Night Fog away, and it shows the sky-ships where to land.",
    "You are the Lamplighter's apprentice. And this morning, when you climb Lantern Hill, the Great Lantern is GONE. There's just an empty iron hook, swinging in the wind.",
    "Old Mistress Ember, the Lamplighter, is in bed with a terrible cold. \"You'll have to find it,\" she sniffs, \"before tonight.\" She lends you Pip, the little moth who lives in her hat. Pip glows very faintly, like a sleepy candle.",
    "On the hill you find three clues. Silvery footprints lead into the woods. A feather as big as a broom is caught on the railings. And from the old well comes a strange, deep humming."],
    go: [["Follow the silvery footprints", "woods"], ["Take the giant feather to the sky-harbour", "harbour"], ["Climb down the humming well", "well"]] },

  // The Whisperwood
  woods: { n: 7, pic: "🌲", text: [
    "The footprints shine like spilled moonlight. They're as big as a cat's, but with three soft toes.",
    "In the Whisperwood the trees whisper to each other. \"Who's that?\" \"It's the apprentice.\" \"Ooh, the apprentice!\"",
    "The path splits. To the left, a trail of glowing mushrooms. To the right, a little lane leading to a VERY big cottage with smoke curling from its chimney."],
    go: [["Take the mushroom trail", "mushrooms"], ["Knock at the very big cottage", "giant"]] },
  mushrooms: { n: 23, pic: "🍄", text: [
    "The trail leads to a village of mushroom folk, no taller than your knee. They're in the middle of a feast.",
    "\"A guest! A guest!\" they cheer, and pile a plate with tiny pancakes. There are about four hundred of them, and they smell wonderful.",
    "Pip flutters about nervously. The footprints carry on past the village, into the trees."],
    go: [["Sit down and eat the pancakes", "endPancakes"], ["Thank them, and ask about the footprints", "elder"]] },
  elder: { n: 31, pic: "🧓", text: [
    "The oldest mushroom has a beard of moss down to his toes. \"Those footprints?\" he says. \"A young cloud dragon came this way last night, carrying something bright. She looked lost, poor thing.\"",
    "\"She went towards Grumble Mountain. The quick way is straight across the Sticky Bog. The long way goes round.\""],
    go: [["Take the quick way across the bog", "bog"], ["Take the long way round", "bridge"]] },
  bog: { n: 12, pic: "🐸", text: [
    "The Sticky Bog goes SCHLUPP under your boots. Each step is harder than the last.",
    "There's a line of lily pads leading across, wobbling gently. And sitting on a log is a very large, very calm frog.",
    "\"Need a hand?\" asks the frog. \"Or a foot? We have plenty of feet.\""],
    go: [["Hop across the lily pads", "endBog"], ["Ask the frogs for help", "bridge"]] },
  giant: { n: 18, pic: "🧶", text: [
    "The door is opened by a giant. She's knitting a scarf so long it goes out of the window, round the garden and back in again.",
    "\"A cloud dragon?\" she says. \"Yes, I saw one last night. A little one, with a light in her arms. She was crying. She flew off towards Grumble Mountain.\"",
    "\"I'm going that way to deliver this scarf,\" she adds. \"You could ride in my hat, if you like. It's very cosy.\""],
    go: [["Ride in the giant's hat", "hat"], ["Say thank you, and walk", "bridge"]] },
  hat: { n: 3, pic: "🎩", text: [
    "The giant's hat is the cosiest place you've ever been. It's warm and woolly and it rocks gently with every enormous step.",
    "Pip curls up on the brim. Outside, the trees go past like grass. Your eyes feel heavy…"],
    go: [["Stay awake and watch the way", "path"], ["Have a little nap", "endHat"]] },
  bridge: { n: 26, pic: "🌉", text: [
    "At the foot of Grumble Mountain there's a rope bridge over a deep, misty gorge. Sitting in the middle of it, knitting a much smaller scarf, is a bridge troll.",
    "\"Nobody crosses my bridge,\" she says, \"without answering a riddle. Here it is: WHAT HAS HANDS, BUT CAN'T CLAP?\""],
    go: [["\"A clock!\"", "path"], ["\"A troll wearing mittens!\"", "endRiddle"]] },

  // The sky
  harbour: { n: 4, pic: "⛵", text: [
    "Down at the sky-harbour the sky-ships float at their moorings like balloons. None of them can sail. Without the Great Lantern, the Night Fog would swallow them up.",
    "Captain Gull of the good ship Puffin looks at your feather and whistles. \"That's a cloud dragon's feather! Smell it. It smells of the high wind. We could follow that wind, if we fly above the fog.\""],
    go: [["Fly up above the fog", "above"], ["Ask if you can steer the ship", "steer"]] },
  steer: { n: 35, pic: "☸️", text: [
    "Captain Gull hands you the wheel. You turn it left, and the Puffin swoops left. You turn it right, and she swoops right. You're a natural!",
    "\"Well I never,\" says the Captain. \"I've been looking for a new captain for years. My knees aren't what they were.\" She holds out her own captain's hat. \"Want it?\""],
    go: [["Put on the hat and sail off to see the world", "endCaptain"], ["Say thank you, but you have a lantern to find", "above"]] },
  above: { n: 15, pic: "☁️", text: [
    "The Puffin rises through the grey fog and pops out into dazzling sunshine. Below you, the clouds stretch out like a white sea.",
    "And swimming through that sea are cloud whales, huge and slow, singing songs that sound like a cello in a bathtub.",
    "The feather in your hand twitches. It's pointing at the peak of Grumble Mountain."],
    go: [["Follow the cloud whales", "whales"], ["Follow the feather to the mountain top", "peak"]] },
  whales: { n: 29, pic: "🐋", text: [
    "The oldest cloud whale opens one eye, as big as a pond. \"A little dragon? Yes. She flew past us, crying. She'd lost her family when they flew south. She was frightened of the dark, so she borrowed a light.\"",
    "\"If you want to see far, go up,\" rumbles the whale. \"Up where the stars fall. Or look in the cave on the mountain top.\""],
    go: [["Go up to where the stars fall", "stars"], ["Go to the cave on the mountain top", "peak"]] },
  stars: { n: 37, pic: "🌠", text: [
    "Up and up you go, until the sky turns deep blue and then black, and the stars are close enough to touch.",
    "Shooting stars whizz past like fireflies. One of them is slow and sleepy. It drifts right past you, humming to itself."],
    go: [["Catch the sleepy star in your hat", "endStar"], ["Leave the stars alone, and go back down to the mountain", "peak"]] },
  peak: { n: 20, pic: "🏔️", text: [
    "You land on the very top of Grumble Mountain. It's cold, and the wind tugs at your coat.",
    "Just below the summit there's a cave. A warm golden light flickers inside it, and you can hear somebody sniffling."],
    go: [["Go to the cave", "cave"]] },

  // Under the ground
  well: { n: 9, pic: "🪣", text: [
    "You climb into the bucket and Pip helps you wind the handle. Down, down, down you go, until your feet touch dry ground.",
    "There are two tunnels. From one comes the humming, louder now: it sounds like a choir. From the other comes a cold breeze and the clink of coins."],
    go: [["Follow the humming", "moles"], ["Follow the cold breeze", "market"]] },
  moles: { n: 33, pic: "⛏️", text: [
    "The humming is a hundred moles in tiny helmets, singing as they dig glow-crystals out of the walls.",
    "\"A VISITOR!\" they shout. \"A visitor taller than a teapot!\" The Mole Queen bustles up. She has a crown made from a thimble.",
    "\"You're just what we need,\" she says. \"Somebody who can reach the high shelves. Stay with us and be our king!\""],
    go: [["Say yes", "endMoles"], ["Say no thank you, and ask about the lantern", "queen"]] },
  queen: { n: 17, pic: "👑", text: [
    "\"The lantern? We felt something go by above us last night,\" says the Mole Queen. \"Something warm, going up Grumble Mountain.\"",
    "She gives you a glow-crystal for the way. \"You can climb the Long Stair,\" she says, \"or take the mole railway. It's quicker. It is also VERY bumpy.\""],
    go: [["Climb the Long Stair", "stair"], ["Ride the mole railway", "railway"]] },
  market: { n: 22, pic: "🎃", text: [
    "The breeze leads to an underground market, lit by hundreds of lanterns. The stallholders are goblins, and they are all shouting at once.",
    "\"LANTERNS! Lovely lanterns!\" shouts one, holding up a pumpkin with a candle in it. \"Only one button!\"",
    "A smaller goblin tugs your sleeve. \"I saw a cloud dragon go up the Long Stair last night,\" she whispers. \"Carrying a big lantern. Shiny!\""],
    go: [["Buy the pumpkin lantern for one button", "endPumpkin"], ["Thank her, and find the Long Stair", "stair"]] },
  stair: { n: 38, pic: "🪜", text: [
    "The Long Stair winds up through the inside of Grumble Mountain. There are a thousand steps. You count every one.",
    "At step one thousand there's a little door. Warm golden light shines round its edges, and you can hear somebody sniffling."],
    go: [["Open the door", "cave"]] },
  railway: { n: 6, pic: "🚂", text: [
    "The mole railway is a row of teacups on a track. You squeeze into one, Pip holds on tight, and WHOOSH!",
    "Up and down and round and round, faster and faster, through tunnels that sparkle with crystals. Pip is screaming with delight. So are you.",
    "With a bump, the teacup stops. You've come out right at the back of a cave, behind something big and bright."],
    go: [["Peep out from behind it", "dragon"]] },

  // The mountain and the dragon
  path: { n: 14, pic: "⛰️", text: [
    "The path up Grumble Mountain is steep. The Night Fog is creeping up behind you, grey and cold and thick as porridge.",
    "Pip's glow flickers. There's a shortcut, straight up through the fog. Or you could keep to the path, close to the rocks."],
    go: [["Take the shortcut through the fog", "endFog"], ["Keep close to the rocks", "cave"]] },
  cave: { n: 27, pic: "🕳️", text: [
    "The cave is warm. Golden light flickers on its walls. The sniffling is coming from deep inside.",
    "Pip hides in your pocket. You could tiptoe in quietly, or call out to let whoever it is know you're coming."],
    go: [["Tiptoe in", "dragon"], ["Call out \"Hello?\"", "hello"]] },
  dragon: { n: 2, pic: "🐉", text: [
    "There it is: the Great Lantern, shining away. And curled round it is a dragon.",
    "She's only as big as a pony, and she's made of something like cloud, all soft and grey and fluffy. Her eyes are red from crying.",
    "She sees you and squeaks, and hides behind the lantern. Which doesn't work, because the lantern is see-through."],
    go: [["Sit down and say hello softly", "hello"], ["Grab the lantern and run", "grab"]] },
  grab: { n: 34, pic: "🌧️", text: [
    "You grab the lantern. It's very heavy. And the little dragon bursts into tears so loudly that it starts to RAIN inside the cave.",
    "You stand there, getting wet, feeling terrible. Pip gives you a look. Moths are very good at looks."],
    go: [["Put the lantern down and say sorry", "hello"]] },
  hello: { n: 11, pic: "🌫️", text: [
    "\"Hello,\" you say softly. \"I'm the Lamplighter's apprentice. Are you all right?\"",
    "The dragon peeps out. \"I'm Nimbus,\" she sniffs. \"My family flew south with the warm winds, and I fell asleep and missed them. And it's so DARK at night up here. So I borrowed your lantern. I'm sorry.\"",
    "A big tear rolls down her nose and turns into a tiny raincloud."],
    go: [["Ask her to come home with you and the lantern", "endHome"], ["Help her find her family", "family"], ["Sing her a song to cheer her up", "song"]] },
  family: { n: 19, pic: "🧭", text: [
    "\"They'd see us from anywhere,\" you say, \"if we made a big enough light.\"",
    "Pip is jumping up and down in your pocket, flashing. Moths have cousins EVERYWHERE. And Nimbus is stretching her fluffy wings. \"I could carry you up,\" she says. \"Up where you can see the whole world.\""],
    go: [["Ask Pip to call all the moths", "endMoths"], ["Fly up into the sky on Nimbus", "stars"]] },
  song: { n: 25, pic: "🎵", text: [
    "You sing the silliest song you know: the one about the goat who wore wellies.",
    "Nimbus giggles. Then she laughs. Then she laughs so hard she rolls over. And something wonderful happens: her fluffy fur starts to GLOW, golden and warm, brighter than the lantern.",
    "\"Cloud dragons glow when they're happy,\" she says, amazed. \"I'd forgotten.\""],
    go: [["Ask her to light the Great Lantern every night", "endGlow"]] },

  // The endings
  endHome: { n: 39, pic: "🕯️", end: ["🏆", "The Lantern Comes Home"], text: [
    "You carry the Great Lantern down the mountain together, Nimbus holding one side and you the other.",
    "That night it shines from Lantern Hill again. The Night Fog rolls away, the sky-ships come home, and the whole village cheers.",
    "Nimbus lives in the lantern tower now. Mistress Ember says she's the best assistant she's ever had, apart from you."] },
  endGlow: { n: 32, pic: "✨", end: ["🐉", "A Dragon for a Lantern"], text: [
    "Every evening, Nimbus curls up inside the Great Lantern, you tell her a joke, and she glows so brightly that people can see Cloudhollow from three mountains away.",
    "In the spring her family flies back north, and they see the light, and they come to visit. All forty-two of them.",
    "It is a VERY crowded tower. Nobody minds."] },
  endMoths: { n: 30, pic: "🦋", end: ["🦋", "The River of Moths"], text: [
    "Pip calls, and the moths come. A hundred. A thousand. A million, glowing like sparks, until they make a shining river across the whole night sky.",
    "Far away in the south, a family of cloud dragons looks up and sees it. Before morning they're on Grumble Mountain, hugging Nimbus.",
    "The lantern goes home to Lantern Hill. And Pip is never sleepy again."] },
  endStar: { n: 21, pic: "⭐", end: ["⭐", "The Star Catcher"], text: [
    "The sleepy star curls up in your hat and goes to sleep. You carry it all the way home and hang it on the empty hook on Lantern Hill.",
    "It shines brighter than the Great Lantern ever did. The Night Fog takes one look at it and goes back down the valley.",
    "Somewhere up on Grumble Mountain, a little dragon sees the new light and stops feeling frightened of the dark. But that's another story."] },
  endCaptain: { n: 13, pic: "🧭", end: ["🏴", "Captain of the Sky"], text: [
    "You put on the captain's hat. It's much too big. You don't care.",
    "You sail the Puffin over oceans and deserts and cities made of glass. You have a hundred adventures, and you send postcards home every week.",
    "Back in Cloudhollow, Mistress Ember gets better and finds the lantern herself. But that's another story too."] },
  endMoles: { n: 36, pic: "👑", end: ["👑", "King of the Moles"], text: [
    "They crown you with a thimble. You reach the high shelves. You are a very good king.",
    "Every day you have glow-crystal soup, and every evening the moles sing to you. It's lovely, but it is rather dark down here, and you never did find that lantern.",
    "Maybe try another way?"] },
  endPancakes: { n: 8, pic: "🥞", end: ["🥞", "The Great Pancake Feast"], text: [
    "One pancake. Ten pancakes. Two hundred pancakes. They're delicious.",
    "You wake up the next morning in your own bed, with syrup in your hair and no idea how you got there. The lantern is still missing.",
    "Maybe try another way? And maybe have a smaller breakfast?"] },
  endHat: { n: 28, pic: "😴", end: ["🎩", "The Giant's Hat"], text: [
    "You sleep and sleep. When you wake up, the giant is lifting her hat off in her own kitchen, and you tumble out onto the table.",
    "\"Oh!\" she says. \"I forgot you were in there!\" She gives you a slice of cake the size of a door and carries you home.",
    "The lantern is still missing. Maybe try another way?"] },
  endFog: { n: 16, pic: "🌫️", end: ["🏡", "Lost in the Fog"], text: [
    "The fog is so thick you can't see your own feet. You walk and walk, round and round, until you bump into a door.",
    "It's YOUR front door. Somehow you've walked all the way home. Mistress Ember makes you a mug of cocoa with three marshmallows.",
    "The lantern is still missing. Maybe try another way?"] },
  endBog: { n: 24, pic: "🪷", end: ["🐸", "Stuck in the Sticky Bog"], text: [
    "You hop on the first lily pad. And the second. On the third one, your boots stick fast. SCHLUPP.",
    "You're stuck there all afternoon, until the frogs very kindly push you all the way back to the village, still standing on your lily pad.",
    "Everybody waves. The lantern is still missing. Maybe try another way?"] },
  endRiddle: { n: 10, pic: "🧤", end: ["🧤", "The Riddle Contest"], text: [
    "The troll laughs so much she drops her knitting into the gorge. \"A troll in mittens! That's the best wrong answer I've ever heard!\"",
    "She challenges you to a riddle contest. It goes on all night. You win, three hundred riddles to two hundred and ninety-nine.",
    "By then it's morning, and the lantern is still missing. Maybe try another way?"] },
  endPumpkin: { n: 5, pic: "🎃", end: ["🎃", "The Wrong Lantern"], text: [
    "You carry the pumpkin lantern proudly home and hang it on the hook on Lantern Hill.",
    "It's very small. It's very orange. The whole village comes out to look at it, and everybody is too polite to say anything.",
    "It does keep the fog away for exactly one night. But the real lantern is still missing. Maybe try another way?"] },
};
const ADV_ENDS = Object.keys(ADV).filter(k => ADV[k].end);
const ADV_BOOK = { title: ADV_TITLE, tag: "Choose your own adventure", hue: ADV_HUE, adv: 1, chapters: [] };
save.library.adv = { at: "start", path: ["start"], ends: {}, ...save.library.adv };
{ const A = save.library.adv; A.path = (A.path || []).filter(k => ADV[k]); if (!A.path.length) A.path = ["start"]; A.at = A.path.at(-1);
  for (const k in A.ends) if (!ADV[k]?.end) delete A.ends[k]; }
delete save.library.draft; if (!save.library.own?.length) delete save.library.own;   // the old story writer's, never used
const advFound = () => ADV_ENDS.filter(k => save.library.adv.ends[k]).length;

// The cover: Lantern Hill at night with the empty hook, the fog, and a little cloud dragon holding the lantern.
// The cover: one big glowing lantern over a hollow full of clouds, at night, with the title underneath. Nothing else,
// so it reads even small on the shelf.
function advCover() {
  const h = ADV_HUE, T = titleLines(ADV_TITLE, 14), fs = 19;
  const puff = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-40,10 q-4,-16 12,-18 q4,-16 22,-12 q10,-14 26,-4 q18,-4 20,14 q10,4 4,20Z" fill="${c}"/>`;
  return `<svg viewBox="0 0 200 280" width="100%" height="100%"><defs><radialGradient id="advglow"><stop offset="0" stop-color="#ffd97a" stop-opacity=".75"/><stop offset=".45" stop-color="${h}" stop-opacity=".3"/><stop offset="1" stop-color="${h}" stop-opacity="0"/></radialGradient><clipPath id="advpic"><rect x="27" y="11" width="162" height="182" rx="5"/></clipPath></defs>
    <rect x="2" y="2" width="196" height="276" rx="9" fill="#141a34" stroke="#0e1226" stroke-width="4"/><rect x="4" y="4" width="15" height="272" rx="5" fill="#000" opacity=".3"/>
    <g clip-path="url(#advpic)"><rect x="27" y="11" width="162" height="182" fill="#1c2546"/>${[[44, 30], [172, 36], [150, 20], [52, 76], [178, 92], [40, 120], [126, 24]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.4 : 2}" fill="#fff" opacity=".8"/>`).join("")}
      <circle cx="108" cy="104" r="78" fill="url(#advglow)"/>
      <path d="M108,26 v20" stroke="#3a2a14" stroke-width="3"/><circle cx="108" cy="50" r="7" fill="none" stroke="#c98a2a" stroke-width="4"/>
      <path d="M86,70 L94,58 H122 L130,70Z" fill="#c98a2a" stroke="#5a3a10" stroke-width="2.5"/>
      <rect x="86" y="70" width="44" height="58" rx="5" fill="#ffe7a0" stroke="#5a3a10" stroke-width="2.5"/>
      <path d="M108,112 q-11,-12 0,-30 q11,18 0,30Z" fill="#ff9a2a"/><path d="M108,110 q-5,-7 0,-16 q5,9 0,16Z" fill="#fff4c0"/>
      <path d="M100,70 v58 M116,70 v58" stroke="#8a5a1a" stroke-width="2.5" opacity=".7"/>
      <path d="M82,128 H134 L128,138 H88Z" fill="#c98a2a" stroke="#5a3a10" stroke-width="2.5"/>
      ${puff(48, 168, 1.3, "#8d9cc4")}${puff(168, 164, 1.4, "#8d9cc4")}${puff(108, 176, 1.6, "#b8c4e2")}${puff(56, 190, 1.5, "#dfe6f4")}${puff(160, 190, 1.5, "#dfe6f4")}
      <path d="M96,168 l8,-8 l8,8 v8 h-16Z" fill="#3a3050"/><rect x="101" y="168" width="6" height="6" fill="#ffd97a"/></g>
    <rect x="27" y="11" width="162" height="258" rx="5" fill="none" stroke="${h}" stroke-width="2.5" opacity=".8"/>
    <text y="${T.length > 1 ? 222 : 236}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${fs}" fill="#fff">${T.map((l, n) => `<tspan x="108" dy="${n ? fs + 3 : 0}">${esc(l)}</tspan>`).join("")}</text></svg>`;
}

// The reader (library.js's #bookbox, from bookDialog()): one page at a time, with the choices at the bottom.
function advOpen() {
  const d = bookDialog(); save.library.book = "adv"; reading = { b: "adv" };
  d.style.setProperty("--h", ADV_HUE); d.classList.remove("contents");
  d.innerHTML = `<div class="bktop"><b>${esc(ADV_TITLE)}</b><span><button class="big" data-list>🏁 Endings</button><button class="big" data-size="-1" title="Smaller words">A−</button><button class="big" data-size="1" title="Bigger words">A+</button><button class="big" data-padclose title="Close the book">✕</button></span></div>
    <div class="bkpage"><div class="bktext" id="bktext" tabindex="-1"></div><div class="bklist" id="advlist"></div></div>
    <div class="bkfoot"><button class="big" data-advback>◀ Back</button><span id="bkat"></span><button class="big" data-advagain>📖 Start again</button></div>`;
  if (!d.open) d.showModal();
  advShow(save.library.adv.at);
}
function advShow(k) {
  const A = save.library.adv, P = ADV[k], d = $("bookbox"), fresh = P.end && !A.ends[k];
  A.at = k; if (P.end) A.ends[k] = 1; store();
  d.classList.remove("contents");
  $("bktext").style.fontSize = save.library.size + "px";
  $("bktext").innerHTML = `<p class="bkn">Page ${P.n}</p><div class="advpic">${P.pic}</div>${P.text.map(bookLine).join("")}` + (P.end
    ? `<div class="advend"><p class="shout">THE END</p><p class="advname">${P.end[0]} ${esc(P.end[1])}${fresh ? ` <span class="advnew">New ending!</span>` : ""}</p><p>You've found ${advFound()} of the ${ADV_ENDS.length} endings.${advFound() < ADV_ENDS.length ? " Go back and choose something different, or start again from page 1." : " Every single one!"}</p></div>`
    : `<div class="advgo">${P.go.map(([t, to]) => `<button class="big advbtn" data-adv="${to}"><b>${esc(t)}</b><i>Turn to page ${ADV[to].n}</i></button>`).join("")}</div>`);
  $("bktext").scrollTop = 0; $("bktext").focus({ preventScroll: true });
  $("bkat").textContent = `Page ${P.n}`;
  d.querySelector("[data-advback]").disabled = A.path.length < 2;
  $("advlist").innerHTML = `<p class="ptip">${advFound()} of ${ADV_ENDS.length} endings found. Tap one you've found to read it again.</p>` + ADV_ENDS.map(e => A.ends[e]
    ? `<button class="big" data-adv="${e}">${ADV[e].end[0]} ${esc(ADV[e].end[1])}</button>` : `<button class="big" disabled>❓ Not found yet</button>`).join("");
}
function advGo(k) { if (!ADV[k]) return; save.library.adv.path.push(k); advShow(k); }
function advBack() { const A = save.library.adv; if (A.path.length < 2) return; A.path.pop(); advShow(A.path.at(-1)); }
function advAgain() { save.library.adv.path = ["start"]; advShow("start"); }

// The Adventure book tab.
function advPanel() {
  const A = save.library.adv, n = advFound();
  return `<p class="ptip">One book, lots of different adventures. At the bottom of every page you choose what to do, and that decides which page you turn to next. There are ${ADV_ENDS.length} different endings. Can you find them all?</p>
    <div class="books">${libCard("adv", ADV_BOOK, bookOf() === "adv")}</div>
    <p class="ptip"><button class="big go" data-advnew>📖 Start from page 1</button></p>
    <h3>Endings found: ${n} of ${ADV_ENDS.length}</h3><div class="advends">${ADV_ENDS.map(e => A.ends[e] ? `<span class="adve on">${ADV[e].end[0]} ${esc(ADV[e].end[1])}</span>` : `<span class="adve">❓ ???</span>`).join("")}</div>`;
}
