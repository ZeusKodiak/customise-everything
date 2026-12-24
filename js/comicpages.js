// The ready-made pages of the Library's comic book maker (comic.js), grouped by what they do in a story (CM_BEATS).
// A page is [key, name, layout, panels…]. The key is saved in people's comics, so never change or reuse one.
// Layouts (comic.js's CM_LAYOUT): 1 one big picture; 2 side by side; = one above the other; 3 wide one on top and two
// below; E two on top and a wide one below; 4 four.
// A panel is "place|who|caption|speech|sound". Places: CM_PLACES. Who: H the hero, S the sidekick, B the baddie, each with
// how far across (0-100), then *size %, ^how high up, ~tilt and f to face the other way; or @ and an emoji, the same way.
// Speech: "H:words / B:words"; ! at the front is a shout, ~ a thought; ? is somebody out of the picture.
// Sound: "BOOM!@x,y". {H}, {S} and {B} are their names. Every word can be changed by whoever is making the comic.
// Nobody gets hurt, and nobody gets shot: custard, bonks and dancing.
const CM_BEATS = {
  start: ["🌅", "How it starts", [
    ["st1", "A quiet day", "3", "meadow|H35 S68|It was a quiet day. Far too quiet.|H:Nothing EVER happens here.|", "meadow|H50*120||H:~I wish I had an adventure…|", "meadow|S50*130||S:!What's THAT?!|"],
    ["st2", "Meet the hero", "1", "city|H50*125|This is {H}, the bravest hero in town.|H:Hello! That's me!|TA-DA!@83,40"],
    ["st3", "Late again", "2", "home|H45 @💤76^62*34|Very early one morning…|?:!BRRRING!|", "home|H50*115||H:!I'M LATE!|ZOOM!@72,84"],
    ["st4", "The letter", "3", "home|H34 @✉️68^26*46|One day, a letter came.|H:Is it for me?|", "home|@📜50^14*110||?:Help! Come quickly!|", "home|H50*115||H:!I'd better go!|"],
    ["st5", "Long, long ago", "1", "castle|H24 S44 B78*120|Long, long ago, in a land far, far away…||"],
    ["st6", "Lost in space", "=", "space|H32^8 S68^12|Far out in space…|H:Are we nearly there? / S:No.|", "space|H32^8 S68^12 @🛸50^34*52|Three hours later…|H:Are we nearly there NOW? / S:!No!|"],
    ["st7", "New in town", "2", "city|H50|{H} had just moved in.|H:~I hope somebody's friendly.|", "city|S50*115||S:!Hello! Want to see something weird?|"],
  ]],
  trouble: ["⚡", "Uh-oh! Trouble", [
    ["tr1", "The baddie arrives", "=", "city|B50*120|Suddenly…|B:!I'M HERE!|THUD!@16,50", "city|H30 S70||H:!It's {B}! / S:!RUN!|"],
    ["tr2", "Who took it?", "2", "home|H45 @🍽️76^6*46||H:Where's my sandwich?|", "forest|B46 @🥪82^40*44||B:Mmm. Tasty.|MUNCH!@26,40"],
    ["tr3", "Captured!", "1", "castle|B27*115 S73*80 @🔒73^70*36|{S} has been captured!|B:You'll never escape! / S:!Heeeelp!|"],
    ["tr4", "The sky goes dark", "3", "night|H30 S62|All the lights went out.|H:Who turned off the sun?|", "night|H50*120||H:~I don't like this.|", "night|B50*125||B:Good evening.|"],
    ["tr5", "The evil plan", "2", "cave|B50||B:First I'll take ALL the cake.|", "cave|B50*125||B:!Then… THE WORLD!|MWAHAHA!@50,88"],
    ["tr6", "The mysterious egg", "2", "forest|H28 @🥚70*80||H:That's a very big egg.|", "forest|H28 @🐣70*90||H:Um. Hello?|CRACK!@74,44"],
    ["tr7", "Everything's gone green", "=", "slime|H30 S70|Slime. Slime everywhere.|H:Who sneezed? / S:Not me.|SPLAT!@50,60", "slime|B50*115||B:Bless me.|"],
  ]],
  go: ["🧭", "Off we go!", [
    ["go1", "Let's go!", "1", "meadow|H36 S64|And so the adventure began.|H:!Let's go! / S:Did you bring snacks?|"],
    ["go2", "Up, up and away", "2", "sky|H50^22~12||H:!Wheeeeeee!|WHOOSH!@34,88", "sky|S50^12~-10||S:!I'm looking down! I'm looking down!|"],
    ["go3", "Over land and sea", "4", "desert|H36 S66|Over the hot sand…||", "snow|H36 S66|…through the deep snow…|S:B-b-brrr.|", "underwater|H36^14 S66^20|…under the sea…|H:Blub.|", "volcano|H36 S66|…and past a volcano.|S:!Hot hot hot!|"],
    ["go4", "The spooky wood", "2", "night|H32 S68||S:Did you hear that?|HOOOOT@56,14", "night|H50*115||H:That was my tummy.|"],
    ["go5", "Blast off!", "=", "space|@🚀50^16*90|3… 2… 1…||BLAST OFF!@22,50", "space|H30^14 S70^20||H:!I can see my house!|"],
    ["go6", "Are we there yet?", "E", "desert|H36 S68||S:Are we there yet?|", "snow|H36 S68||S:Are we there yet?|", "sea|H32 S66|Four days later…|S:Are we there yet? / H:Yes.|"],
    ["go7", "The map", "2", "forest|@🗺️50^12*110||?:X marks the spot!|", "forest|H34 S70||H:It's this way. / S:It's upside down.|"],
  ]],
  meet: ["👋", "Meeting someone", [
    ["me1", "Friend or foe?", "2", "forest|H28 B72||H:!Who are YOU?|", "forest|B50*120||B:I was about to ask you that.|"],
    ["me2", "Follow me", "1", "forest|H30 S70|Somebody was waiting in the trees.|S:Psst! Follow me. / H:~Is this a good idea?|"],
    ["me3", "The password", "2", "castle|H28 S72||S:What's the password?|", "castle|H28 S72||H:Um… cheese? / S:!Correct!|DING!@50,14"],
    ["me4", "Best friends", "3", "meadow|H34 S66||H:I'm {H}. / S:I'm {S}.|", "meadow|H50*115||H:Do you like custard?|", "meadow|S50*125||S:!I LOVE custard!|"],
    ["me5", "The shop", "=", "city|H28 S72||H:One magic sword, please. / S:We only have magic spoons.|", "city|H40*110 @🥄68^28*56||H:!I'll take it!|KA-CHING!@20,50"],
    ["me6", "Nobody's scared", "1", "monster|H26*85 B70*115|It was very big. It had a lot of teeth.|H:You don't scare me! / B:Oh. Not even a bit?|"],
  ]],
  clue: ["🔍", "Clues and secrets", [
    ["cl1", "Footprints", "2", "snow|@🐾34^8*46 @🐾66^30*36|There was something in the snow…||", "snow|H32 S70||H:They're HUGE. / S:They're mine.|"],
    ["cl2", "The secret door", "2", "tower|H34 @🚪72^2*92||H:That wasn't there yesterday.|CREEEAK@52,14", "cave|H34 S70||H:!Wow! / S:!Wow! wow… wow…|"],
    ["cl3", "The treasure chest", "=", "cave|H26 S74 @🧰50*56||H:What's inside?|", "cave|H26 S74 @🧦50*70||S:It's… one sock. / H:!A GOLDEN sock!|"],
    ["cl4", "I have a plan", "3", "hq|H30 S70||H:I have a plan. / S:Is it a good one?|", "hq|H50*115||H:No.|", "hq|S50*125||S:!Let's do it!|"],
    ["cl5", "The magic book", "1", "tower|H30 @📖66^20*110|The old book began to glow.|H:It says… do not read this out loud. Oops.|FIZZZ!@80,40"],
    ["cl6", "A message in a bottle", "2", "sea|H32 @🍾70^4*56||H:There's a note inside!|", "sea|@📜50^14*110||?:Please send biscuits.|"],
  ]],
  fight: ["💥", "The big battle", [
    ["fi1", "Face to face", "1", "volcano|H26 B72*115|At last, they stood face to face.|H:!Give it back! / B:!Make me!|"],
    ["fi2", "POW!", "4", "monster|H50*120~-8||H:!Take THIS!|", "monster|B50*110~10|||POW!@50,34", "monster|B50*110||B:!And THAT!|", "monster|H50*120^12~14|||BOING!@50,30"],
    ["fi3", "Custard pies", "3", "castle|H24 S42 B78*110||H:!Ready… aim… CUSTARD!|", "castle|B50 @🥧44^56*58|||SPLAT!@50,30", "castle|B50||B:Mmm. Banana.|"],
    ["fi4", "Magic duel", "=", "tower|H20 B80 @✨50^30*56||H:!Zappity-ZOO!|ZING!@50,34", "tower|H20 @🐸80*62||?:Ribbit.|POOF!@80,30"],
    ["fi5", "Dance battle", "3", "city|H28~-8 B72~8|There was only one way to settle it.|B:!DANCE BATTLE!|", "city|H50~14*115|||WIGGLE!@50,24", "city|B50~-14*105|||WOBBLE!@50,24"],
    ["fi6", "The big chase", "E", "forest|H50~8||H:!Come back here!|", "desert|B50~-8||B:!Never!|", "snow|S16*70 H42~8 B80~8||S:Wait for meeee!|ZOOM!@60,42"],
    ["fi7", "Got you!", "2", "cave|B50 @🕸️50^14*150||B:!Curses!|", "cave|H34 S70||H:!We did it! / S:I helped.|"],
  ]],
  oops: ["🙈", "It all goes wrong", [
    ["oo1", "Down the hole", "2", "cave|H50^30~20||H:!Aaaaaaaaa…|", "cave|H50~-12|A bit later…|H:…aaaa. Oh. I've landed.|FLUMP!@50,24"],
    ["oo2", "The wrong way", "1", "volcano|H32 S66|They had taken a wrong turn.|S:You said it was a swimming pool. / H:It's quite warm.|"],
    ["oo3", "The plan goes wrong", "3", "hq|H34 S68||H:What does this button do? / S:!DON'T—|", "hq|H50||H:Oh.|BOOM!@50,84", "night|H50 @💨74^14*50||H:~I shouldn't have pressed it.|"],
    ["oo4", "All is lost", "3", "night|H50|It was hopeless.|H:We'll never win now.|", "night|S50*115||S:You're forgetting somebody.|", "night|S50*140||S:!ME!|"],
    ["oo5", "Stuck", "2", "slime|H50||H:I'm stuck.|SQUELCH@50,86", "slime|H32 S70||S:Hold on, I'll pull! / H:Now you're stuck.|"],
    ["oo6", "Raining custard", "1", "sky|H32 S66 @🍮20^70*40 @🍮50^56*44 @🍮82^66*40|And then it started to rain. Custard.|H:!Open your mouth! / S:!Mmmmmf!|SPLOSH!@50,90"],
  ]],
  twist: ["😲", "The big twist", [
    ["tw1", "I am your…", "3", "space|H26 B72||B:{H}… I am your… / H:!My DAD?!|", "space|B50*110||B:…dentist.|", "space|H50*120||H:!NOOOOOOO!|"],
    ["tw2", "It was you!", "2", "castle|H28 S72||H:So it was YOU all along!|GASP!@50,14", "castle|S50*125||S:I only wanted the last biscuit.|"],
    ["tw3", "Only lonely", "2", "monster|B50||B:Nobody ever comes to my birthday.|", "monster|H28 B72||H:When is it? / B:Today.|"],
    ["tw4", "It's behind you", "E", "cave|H40||H:Phew. It's gone.|", "cave|S50*120||S:Um. {H}?|", "cave|H26 S42 B80*120||S:!BEHIND YOU! / B:Hello again.|"],
    ["tw5", "It was all a dream", "2", "home|H50 @💤76^62*34|And then {H} woke up.|H:It was only a dream!|", "home|H28 B72||B:Was it?|"],
    ["tw6", "Two of them", "1", "city|H28 B72*105 H50*80f|There were two of them!|B:Which one's the real one? / H:!ME! No, ME!|"],
    ["tw7", "It's tiny!", "=", "night|H26 B74*125|The shadow was enormous…|H:!It's gigantic!|", "night|H34 B66*30|…but the monster wasn't.|H:Oh. / B:!Rar!|"],
  ]],
  silly: ["🤪", "Just silly", [
    ["si1", "Dance break", "4", "city|H50~-12*115|||BOOGIE!@50,22", "sea|S50~12*125|||WIGGLE!@50,22", "castle|B50~-12|||SHIMMY!@50,22", "meadow|H24~10 S50~-10 B78~10||?:!Everybody!|"],
    ["si2", "The burp", "2", "home|H30 S70||S:Pardon me. I think I'm going to…|", "home|S50*125~-6||S:Excuse me.|BUUURP!@50,20"],
    ["si3", "Snack time", "1", "meadow|H20 S50 B80 @🧺35*36 @🍕64*36|Everybody stopped for a snack.|H:Aren't you the baddie? / B:Baddies like jam.|"],
    ["si4", "Wrong comic", "2", "space|H34 S70|Meanwhile, under the sea…|H:This isn't the sea.|", "underwater|H34^10 S70^14|Sorry. Meanwhile, under the sea…|S:Glub.|"],
    ["si5", "The sneeze", "3", "snow|H50||H:Ah… ahh… AHHH…|", "snow|H50*110~-10|||CHOOO!@50,26", "snow|S50*110||S:You've blown all the snow away.|"],
    ["si6", "Bottoms", "=", "forest|H28 S72||H:Say something clever. / S:Bottoms.|", "forest|H28 S72 B50*70||B:!HA HA HA HA! / H:Everybody laughed for a week.|"],
  ]],
  end: ["🎉", "How it ends", [
    ["en1", "Hooray!", "1", "castle|H34 S64 @🎉14^50*50 @🎉86^50*50|{H} had saved the day!|H:!We did it! / S:!HOORAY!|"],
    ["en2", "Party time", "1", "city|H22 S46 B76 @🎂60*40 @🎈12^50*46 @🎈90^56*46|There was a very, very big party.|B:!This is the best day EVER!|"],
    ["en3", "Into the sunset", "=", "sunset|H42 S60|And they went home, a bit muddy.|S:Same time tomorrow? / H:!You bet!|", "sunset|H46*45 S56*45|||THE END@50,36"],
    ["en4", "Friends after all", "2", "meadow|H28 B72||B:Sorry I was a baddie. / H:That's all right.|", "meadow|H20 S48 B78||S:!Group hug!|SQUISH!@50,14"],
    ["en5", "Home in time for tea", "2", "home|H32 S70||H:What's for tea? / S:Custard.|", "home|H50*115||H:!PERFECT!|THE END@50,86"],
    ["en6", "To be continued…", "1", "night|B50*125|But somewhere, in the dark…|B:I'll be back.|TO BE CONTINUED…@50,90"],
    ["en7", "A statue", "1", "city|H50*95^16 S16*80 B86*80 @🗿50^-4*50|They built {H} a statue. Everyone agreed it was very good.|S:The nose is too big. / B:I like it.|THE END@50,92"],
  ]],
};
// Something else to say (the 🎲 beside a speech bubble), by how it's said.
const CM_LINES = {
  "": ["I've got a bad feeling about this.", "Has anyone seen my trousers?", "That's not supposed to happen.", "I'm not lost. I'm exploring.", "This calls for cake.", "Can we stop for a wee?", "I meant to do that.", "I'm allergic to Mondays.", "Don't touch that.", "I touched it.", "Trust me, I'm a professional.", "It followed me home. Can we keep it?", "I had that for breakfast.", "My gran does that.", "What's that smell?", "It was like that when I found it.", "I'll tell you when you're older.", "It's bigger on the inside.", "Five more minutes.", "Is it lunchtime yet?"],
  "!": ["NOT THE CUSTARD!", "CHAAAARGE!", "I'M A GENIUS!", "WHO ATE MY SANDWICH?!", "HOLD ON TIGHT!", "THIS IS THE BEST DAY EVER!", "IT'S ALIVE!", "NOBODY PANIC! PANIC!", "TO THE RESCUE!", "MY PANTS ARE ON BACKWARDS!", "LOOK OUT!", "YOU'LL NEVER CATCH ME!", "I CAN'T STOP!", "DO IT AGAIN!", "BANANAS!"],
  "~": ["I hope nobody noticed.", "I wonder what's for tea.", "Act normal. Act normal.", "That's a lot of teeth.", "I should have stayed in bed.", "What would a hero do?", "Don't laugh. Don't laugh.", "I've forgotten what we're doing."],
  cap: ["Meanwhile…", "Five minutes later…", "The next day…", "At exactly the same time…", "Nobody saw that coming.", "It was a very bad idea.", "And then things got worse.", "And then things got silly.", "In the middle of the night…", "It smelled of cheese.", "They all looked at each other.", "A hundred years later…"],
  sfx: ["BOOM!", "SPLAT!", "ZAP!", "WALLOP!", "FLUMP!", "KA-POW!", "SQUELCH!", "PARP!", "TWANG!", "CRUNCH!", "WHOOSH!", "PLOP!", "KABLAMMO!", "SPROING!", "THWACK!", "SPLOOSH!"],
};
