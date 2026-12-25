// The School's questions for English and Science (school.js draws the room, schoolquiz.js asks them; Maths makes its own up).
// Each is "question|right answer|wrong|wrong|wrong # what the teacher says afterwards", with one to three wrong ones, and nothing
// after them if there's nothing to say. For 6 to 8 year olds.
// Three rules: only one answer can be right, the facts must be true, and the spelling is British. Add as many as you like.
// ___ is a gap to fill in. A topic's key is saved with a player's choices, so never rename one.
const SC_ENGLISH = {
  gap: ["Missing words", "🧩", `The cat sat ___ the mat.|on|of|off to|at
We ___ going to the park.|are|is|am|be
I ___ seven years old.|am|is|are|be
She ate ___ apple.|an|a|some an|two # Use "an" before a vowel sound: an apple, an egg.
He has ___ red bike.|a|an|these|two # Use "an" before a vowel sound, and "a" before the others.
The dog ran ___ the road.|across|between|under of|among
I like jam ___ I don't like honey.|but|because|or if|so that # "But" joins two things that are different.
Put your coat on ___ it is cold.|because|but|or|until # "Because" tells you why.
Would you like milk ___ juice?|or|but|so|because # "Or" gives you a choice.
The fish swam ___ the water.|through|on top|beside of|onto
They ___ playing football yesterday.|were|was|are|is # "Were" is for more than one person in the past.
My gran ___ here last week.|was|were|is|are
The bird has two ___.|wings|wheels|sleeves|gloves
The sun rises in the ___.|morning|evening|midnight|bedtime
Brush your ___ before bed.|teeth|shoes on|ceiling|breakfast
The baby is asleep, so please be ___.|quiet|loud|noisy|quite # "Quiet" means not loud. "Quite" means fairly.
We need an umbrella ___ it might rain.|because|but|or|although
The elephant is much ___ than the mouse.|bigger|biggest|big|more big # Use "-er" to compare two things.
This is the ___ slide in the whole park!|tallest|taller|tall|more tall # Use "-est" for the most of all.
The rabbit hid ___ the bush so nobody could see it.|behind|above|onto|along
Wash your hands ___ you eat.|before|until|but|than
Can I have a ___ of water?|glass|slice|loaf|pair
We bought a ___ of bread.|loaf|glass|pair|bunch
I need a new ___ of socks.|pair|loaf|slice|cup
He opened the door ___ a key.|with|by of|from|at`],
  sound: ["Sound the same", "👂", `Look over ___! A dragon!|there|their|they're # "There" is a place, like "here".
The children put on ___ coats.|their|there|they're # "Their" means it belongs to them.
___ going to be late!|They're|Their|There # "They're" is short for "they are".
I have ___ hands.|two|to|too # "Two" is the number.
Can I come ___?|too|two|to # "Too" means "as well".
We went ___ the seaside.|to|two|too
Is this ___ hat?|your|you're # "Your" means it belongs to you.
___ my best friend.|You're|Your # "You're" is short for "you are".
I can ___ the birds singing.|hear|here # You hear with your ear. The word "ear" is hiding inside it!
Come over ___.|here|hear
The wind ___ my hat off.|blew|blue # "Blue" is a colour.
The sky is ___ today.|blue|blew
I can ___ a ship.|see|sea # "Sea" is where the ship is.
We paddled in the ___.|sea|see
Please ___ your name.|write|right
That's the ___ answer!|right|write
I ___ the answer!|know|no # The "k" in "know" is silent.
There is ___ milk left.|no|know
The ___ shone all day.|sun|son # A "son" is somebody's boy.
We ate ___ biscuits.|eight|ate
The ___ gave me a ride on its back.|horse|hoarse # "Hoarse" is how your voice sounds after shouting.
Mix the ___ to make a cake.|flour|flower # A "flower" grows in the garden.
A bee landed on the ___.|flower|flour
The knight fought all ___.|night|knight # Both of the words are in this one!
A grizzly ___ likes honey.|bear|bare
I ran down the ___.|stairs|stares # When someone "stares", they look for a long time.
We'll ___ at the school gate.|meet|meat`],
  opp: ["Opposites", "↔️", `What's the opposite of hot?|cold|warm|sunny|spicy
What's the opposite of up?|down|over|high|left
What's the opposite of early?|late|soon|quick|morning
What's the opposite of empty?|full|hollow|clean|light
What's the opposite of brave?|cowardly|strong|bold|kind
What's the opposite of ancient?|modern|old|dusty|huge
What's the opposite of noisy?|silent|loud|busy|clumsy
What's the opposite of heavy?|light|large|dark|solid
What's the opposite of shallow?|deep|wet|narrow|low
What's the opposite of smooth?|rough|soft|shiny|flat
What's the opposite of generous?|mean|giving|friendly|rich
What's the opposite of arrive?|leave|come|travel|stay
What's the opposite of asleep?|awake|tired|dreaming|snoring
What's the opposite of wide?|narrow|broad|long|big
What's the opposite of lost?|found|missing|gone|hidden
What's the opposite of strong?|weak|tough|tall|brave
What's the opposite of remember?|forget|think|learn|know
What's the opposite of tidy?|messy|neat|clean|empty
What's the opposite of polite?|rude|kind|quiet|proud
What's the opposite of begin?|end|start|go|try
What's the opposite of question?|answer|ask|puzzle|quiz
What's the opposite of sharp?|blunt|pointy|thin|quick
What word means the opposite of happy?|unhappy|happier|happily|happiness # "Un" at the front often makes a word mean its opposite.
What word means the opposite of kind?|unkind|kindest|kindly|kindness
What word means the opposite of appear?|disappear|appearing|appeared|unappear # "Dis" at the front can make an opposite too.`],
  spell: ["Spelling", "🐝", `Which one is spelled right?|because|becos|becuase|becouse # Big Elephants Can Always Understand Small Elephants!
Which one is spelled right?|friend|frend|freind|friand # There's an "end" in every friend.
Which one is spelled right?|people|peeple|peple|pepole
Which one is spelled right?|beautiful|beutiful|butiful|beautyful
Which one is spelled right?|colour|colur|coluor|culour
Which one is spelled right?|favourite|favrite|favourit|faverite
Which one is spelled right?|Wednesday|Wensday|Wednsday|Wendesday # Say it like this to spell it: Wed-nes-day.
Which one is spelled right?|February|Febuary|Februry|Febrary # Don't forget the first "r"!
Which one is spelled right?|school|skool|shcool|scool
Which one is spelled right?|said|sed|sayed|siad
Which one is spelled right?|would|woold|wuld|woud
Which one is spelled right?|knife|nife|knive|kniffe # The "k" is silent. So is the one in knight, knee and knot.
Which one is spelled right?|write a letter|rite a letter|wright a letter|wriet a letter
Which one is spelled right?|sugar|shugar|suger|shuger
Which one is spelled right?|every|evry|evrey|evary
Which one is spelled right?|water|worter|watter|wauter
Which one is spelled right?|whole|hoal|wholl|whoel # "Whole" means all of it. The "w" is silent.
Which one is spelled right?|half|harf|haff|hafl
Which one is spelled right?|children|childrun|childeren|chilldren
Which one is spelled right?|laugh|larf|laff|laugf # "gh" can sound like "f". Laugh! Cough! Enough!
Which one is spelled right?|castle|casle|carstle|cassel # The "t" is silent.
Which one is spelled right?|dinosaur|dinasaur|dinosore|dinosor
Which one is spelled right?|biscuit|biskit|biscit|bisciut
Which one is spelled right?|running|runing|runnning|runeing # Run has a short vowel, so the "n" doubles.
Which one is spelled right?|hoping for the best|hopeing for the best|hoppeing for the best|hopping for the best # Drop the "e" to add "ing". "Hopping" is what a frog does.`],
  past: ["Yesterday", "⏪", `Today I run. Yesterday I ___.|ran|runned|run|ranned
Today I go. Yesterday I ___.|went|goed|gone|wented
Today I eat. Yesterday I ___.|ate|eated|eat|eaten
Today I swim. Yesterday I ___.|swam|swimmed|swim|swammed
Today I jump. Yesterday I ___.|jumped|jamp|jump|jumpted # Most words just add "-ed" for the past.
Today I sing. Yesterday I ___.|sang|singed|sing|sanged
Today I see. Yesterday I ___.|saw|seed|sawed|see
Today I fly. Yesterday I ___.|flew|flied|flyed|flown
Today I think. Yesterday I ___.|thought|thinked|think|thunk
Today I buy. Yesterday I ___.|bought|buyed|brought|buy # "Bought" is from buy. "Brought" is from bring.
Today I bring a cake. Yesterday I ___ one.|brought|bringed|bought|brang
Today I make. Yesterday I ___.|made|maked|make|mades
Today I drink. Yesterday I ___.|drank|drinked|drink|dranked
Today I write. Yesterday I ___.|wrote|writed|written|write
Today I catch. Yesterday I ___.|caught|catched|catch|caughted
Today I sleep. Yesterday I ___.|slept|sleeped|sleep|slepted
Today I find. Yesterday I ___.|found|finded|find|founded
Today I hop. Yesterday I ___.|hopped|hoped|hop|hopt # Double the "p"! "Hoped" is from hope.
Today I cry. Yesterday I ___.|cried|cryed|cry|crid # The "y" changes to an "i" before "-ed".
Today I dig. Yesterday I ___.|dug|digged|dig|dugged
Today I tell. Yesterday I ___.|told|telled|tell|tolded
Today I give. Yesterday I ___.|gave|gived|given|give
Today I throw. Yesterday I ___.|threw|throwed|throw|through # "Through" sounds the same but means going in one side and out of the other.
Today I hide. Yesterday I ___.|hid|hided|hide|hidded`],
  many: ["More than one", "🐑", `One cat, two ___.|cats|cates|cat|cat's # No apostrophe is needed just to mean more than one.
One box, two ___.|boxes|boxs|box|boxen # Words ending in x, s, sh and ch add "-es".
One mouse, two ___.|mice|mouses|mouse|mices
One child, two ___.|children|childs|childrens|child
One foot, two ___.|feet|foots|feets|foot
One tooth, two ___.|teeth|tooths|teeths|tooth
One sheep, two ___.|sheep|sheeps|sheepes|shoop # Sheep never changes. Neither does deer!
One baby, two ___.|babies|babys|babyes|baby # The "y" changes to "ies".
One wolf, two ___.|wolves|wolfs|wolfes|wolf # The "f" changes to "ves".
One leaf, two ___.|leaves|leafs|leafes|leave
One man, two ___.|men|mans|mens|man
One goose, two ___.|geese|gooses|geeses|goose
One fox, two ___.|foxes|foxs|foxen|foxies
One monkey, two ___.|monkeys|monkies|monkeyes|monkey # There's a vowel before the "y", so it just adds "s".
One dish, two ___.|dishes|dishs|dishies|dish
One fairy, two ___.|fairies|fairys|fairyes|fairy
One knife, two ___.|knives|knifes|knifs|knive
One bus, two ___.|buses|buss|busies|bus
One potato, two ___.|potatoes|potatos|potatose|potato
One person, two ___.|people|persones|peoples|person
One woman, two ___.|women|womans|womens|woman
One dragon, two ___.|dragons|dragones|dragon|dragon's
One deer, two ___.|deer|deers|deeres|dears
One witch, two ___.|witches|witchs|witchies|witch`],
  rhyme: ["Rhymes", "🎵", `Which word rhymes with cat?|hat|cot|can|cut
Which word rhymes with moon?|spoon|moan|man|book
Which word rhymes with light?|kite|late|lit|let # Rhymes sound the same, even when they aren't spelled the same.
Which word rhymes with bear?|chair|beer|ear|hear
Which word rhymes with blue?|shoe|show|blow|toe
Which word rhymes with cake?|snake|cook|kick|cape
Which word rhymes with frog?|log|flag|fig|rug
Which word rhymes with green?|bean|grin|groan|brown
Which word rhymes with house?|mouse|horse|hose|nose
Which word rhymes with king?|wing|kind|pink|sink
Which word rhymes with star?|car|stir|stair|scare
Which word rhymes with train?|plane|tree|tram|tin
Which word rhymes with bed?|head|bead|bad|bird # "Head" is spelled with "ea", but it rhymes!
Which word rhymes with rain?|lane|run|ran|ring
Which word rhymes with fly?|pie|flea|play|flow
Which word rhymes with goat?|boat|boot|gate|bat
Which word rhymes with door?|four|deer|dare|day
Which word rhymes with sock?|clock|sack|sick|cook
Which word rhymes with key?|tea|kay|they|grey
Which word rhymes with ghost?|toast|lost|cost|goose
Which word rhymes with giant feet?|tiny seat|giant foot|tiny foot|giant hat
Which word rhymes with bread?|red|bead|bored|brood
Which word rhymes with who?|zoo|low|hoe|why`],
  dots: ["Punctuation", "❗", `Which ending goes here? What time is it_|?|.|!|, # It's a question, so it needs a question mark.
Which ending goes here? My dog is brown_|.|?|,|:
Which ending goes here? Where are my socks_|?|.|,|:
Which ending goes best? Look out, a T. rex_|!|?|,|: # An exclamation mark shows it's exciting or loud.
Which word needs a capital letter?|london|city|river|bridge # Names of places start with a capital: London.
Which word needs a capital letter?|monday|week|morning|day # Days of the week need capitals: Monday.
Which word needs a capital letter?|april|spring|month|year # Months need capitals: April.
Which word needs a capital letter?|emily|girl|sister|friend # People's names need capitals.
How do you make "do not" shorter?|don't|do'nt|dont|d'ont # The apostrophe goes where the "o" was.
How do you make "I am" shorter?|I'm|Im|I'am|Ia'm
How do you make "can not" shorter?|can't|ca'nt|cant'|cann't
How do you make "it is" shorter?|it's|its|its'|i'ts
How do you make "we will" shorter?|we'll|well|wel'l|we'ill
How do you make "she is" shorter?|she's|shes|shes'|sh'es
Which is right? The hat of Tom.|Tom's hat|Toms hat|Toms' hat|Tom hat's # The apostrophe shows it belongs to Tom.
Which one is written properly?|I like cake.|i like cake.|I like cake|i like Cake. # It starts with a capital, and so does the word "I". Then a full stop.
Which one is written properly?|Can we play?|can we play?|Can we play.|Can We play
What goes between things in a list? eggs_ milk and jam|,|.|?|! # A comma.
Which marks go round what somebody says?|"speech marks"|(brackets)|!exclamation marks!|.full stops.
What does every sentence start with?|a capital letter|a comma|a full stop|a number`],
  kinds: ["Kinds of word", "🏷️", `Which word is a noun (a thing)?|table|jump|quickly|green
Which word is a verb (a doing word)?|run|tree|happy|slowly
Which word is an adjective (it describes a thing)?|fluffy|kitten|sleep|under
Which word is a verb?|climb|mountain|tall|very
Which word is a noun?|teapot|pour|hot|gently
Which word is an adjective?|enormous|whale|swim|deep down
Which word is an adverb (how something is done)?|quietly|quiet|mouse|creep # Lots of adverbs end in "-ly".
What's the verb here? The frog jumped into the pond.|jumped|frog|pond|into
What's the noun here? The hungry dragon roared loudly.|dragon|hungry|roared|loudly
What's the adjective here? A spooky owl hooted.|spooky|owl|hooted|A
What's the adverb here? She slowly opened the box.|slowly|She|opened|box
What's the verb here? My brother eats noisy crisps.|eats|brother|noisy|crisps
What's the adjective here? He wore muddy boots.|muddy|He|wore|boots
What's the noun here? Please sing loudly on the bus.|bus|sing|loudly|on
Which word is a verb?|whisper|throat|soft|softly
Which word is a noun?|castle|build|strong|strongly
Which word is an adjective?|slimy|slug|slither|slowly
Which word is an adverb?|bravely|brave|knight|fight
Which pair is a noun, then a verb?|birds sing|sing loudly|pretty birds|loud song
Which pair is an adjective, then a noun?|giant pie|eat pie|pie quickly|pies cook`],
  mean: ["What does it mean?", "💡", `Which word means very big?|enormous|tiny|noisy|early
Which word means very small?|tiny|huge|angry|deep
Which word means very cold?|freezing|boiling|dusty|sleepy
Which word means very tired?|exhausted|excited|hungry|delighted
Which word means very happy?|delighted|furious|gloomy|nervous
Which word means very angry?|furious|cheerful|curious|calm
Which word means wanting to know more?|curious|bored|sleepy|fierce
Which word means very old?|ancient|modern|fresh|recent
Which word means a bit scared?|nervous|proud|jolly|clever
Which word means very funny?|hilarious|serious|miserable|ordinary
What does "creep" mean?|move quietly|shout loudly|jump high|run fast
What does "gobble" mean?|eat quickly|walk slowly|talk quietly|sleep well
What does "whisper" mean?|speak very quietly|speak very loudly|sing a song|say nothing
What does "ascend" mean?|go up|go down|go home|go round
What does "peckish" mean?|a bit hungry|very cross|quite sleepy|like a bird
What does "glimpse" mean?|see for a moment|hold tightly|fall over|eat a bit
What does "vanish" mean?|disappear|shine|paint a wall|arrive
What does "swift" mean?|fast|slow|sweet|heavy
What does "drenched" mean?|soaking wet|very dry|lost|dizzy
What's a "predator"?|an animal that hunts|a plant with spikes|a kind of weather|a baby animal
What's an "author"?|someone who writes books|someone who flies planes|someone who bakes|someone who paints
What's a "burrow"?|a hole an animal lives in|a kind of cheese|a wheeled cart|a loud noise`],
};
const SC_SCIENCE = {
  animals: ["Animals", "🐘", `Which animal is the tallest in the world?|giraffe|elephant|camel|ostrich # A giraffe's legs alone are taller than most grown-ups.
Which land animal is the fastest?|cheetah|lion|horse|greyhound # A cheetah can go as fast as a car on a big road, but only for a few seconds.
Which is the biggest animal that has ever lived?|blue whale|T. rex|elephant|great white shark # Its tongue weighs about as much as an elephant!
What do pandas mostly eat?|bamboo|fish|honey|ants
What is a baby kangaroo called?|joey|cub|calf|kid
What is a baby frog called?|tadpole|chick|caterpillar|cub
Which of these is a mammal?|dolphin|shark|salmon|penguin # Dolphins breathe air and feed their babies milk.
Which of these animals lays eggs?|crocodile|horse|bat|whale
Which bird can't fly?|penguin|owl|robin|eagle # Penguins use their wings to swim.
What do you call an animal that eats only plants?|herbivore|carnivore|omnivore|predator
What do you call an animal that eats only meat?|carnivore|herbivore|vegetarian|omnivore
What do you call an animal that eats plants and meat?|omnivore|herbivore|carnivore|insect # Most people are omnivores.
Which animal is awake at night?|hedgehog|squirrel|butterfly|hen # Animals that come out at night are called nocturnal.
Where do polar bears live?|the Arctic|Antarctica|Africa|Australia # There are no penguins there. They live at the other end of the world!
What covers a snake's body?|scales|feathers|fur|wool
What covers a bird's body?|feathers|scales|fur|shell
Which of these is a reptile?|tortoise|frog|hamster|trout
Which of these is an amphibian?|newt|lizard|mouse|sparrow # Amphibians live in water and on land.
What does a hedgehog do in winter?|hibernates|flies south|grows a shell|goes swimming # It sleeps through the cold until spring.
What is the only mammal that can really fly?|bat|flying squirrel|ostrich|flying fish # Flying squirrels only glide.
What is a group of lions called?|a pride|a herd|a shoal|a flock
How do fish breathe?|with gills|with lungs|through their tails|they don't
Which animal has black and white stripes?|zebra|panda|cow|penguin # No two zebras have the same stripes.
What does a camel keep in its hump?|fat|water|sand|air # Most people think it's water. It's really a store of food.`],
  dinos: ["Dinosaurs", "🦖", `What does the word "dinosaur" mean?|terrible lizard|giant bird|big teeth|old bones
What did Tyrannosaurus rex eat?|meat|leaves|grass|only fish
How many horns did Triceratops have on its face?|three|one|two|five # "Tri" means three, like a tricycle.
Which dinosaur had big plates along its back?|Stegosaurus|T. rex|Diplodocus|Velociraptor
Which dinosaur had a club on the end of its tail?|Ankylosaurus|Triceratops|Iguanodon|T. rex
How many fingers did T. rex have on each hand?|two|three|five|none
What do we call someone who studies fossils?|a palaeontologist|an astronaut|a dentist|a geographer
What is a fossil?|remains turned to stone|a kind of dinosaur|a very old book|a cave
Which animals living today are dinosaurs' closest relatives?|birds|snakes|elephants|frogs # Birds came from small feathered dinosaurs. Your chicken nugget is a cousin of T. rex!
What do scientists think wiped the big dinosaurs out?|a giant space rock|an ice cream|cavemen|sharks # It hit the Earth 66 million years ago.
Did people live at the same time as T. rex?|no, never|yes, always|only in England|only cavemen # People came along more than 65 million years later.
How big was a real Velociraptor?|about as big as a turkey|as big as a bus|as big as a house|as big as a horse # It had feathers, too.
Which of these was NOT a dinosaur?|Pterodactyl|T. rex|Stegosaurus|Triceratops # It was a flying reptile, called a pterosaur.
What did Diplodocus eat?|plants|other dinosaurs|fish|eggs
What was special about Diplodocus?|a very long neck and tail|three horns|huge wings|a sail on its back
Which dinosaur had a big sail on its back?|Spinosaurus|Triceratops|Diplodocus|Velociraptor
Which dinosaur had a spike on each thumb?|Iguanodon|T. rex|Stegosaurus|Diplodocus # When it was first found, people thought the spike went on its nose!
How were baby dinosaurs born?|they hatched from eggs|they grew on trees|from a pouch|like puppies
Who found amazing fossils on the beach at Lyme Regis?|Mary Anning|Florence Nightingale|Queen Victoria|Rosa Parks # She found her first big one when she was about 12.
Which of these lived in the sea?|Ichthyosaur|Triceratops|Stegosaurus|Ankylosaurus # It was a swimming reptile, not a dinosaur.
Which of these came first?|dinosaurs|people|cars|cats
What did Pachycephalosaurus have on its head?|a thick bony dome|a long feather|three horns|a crown
Why did T. rex have such big teeth?|to crunch meat and bones|to dig holes|to climb trees|to comb its hair # Some were as long as a banana.`],
  ice: ["Ice Age animals", "🦣", `Which Ice Age animal looked like a hairy elephant?|woolly mammoth|cave bear|woolly rhino|giant sloth
Why did mammoths have thick, shaggy hair?|to keep warm|to look scary|to float|to fly
Which Ice Age cat had two enormous front teeth?|sabre-toothed cat|cheetah|cave lion|tabby cat # Each one was nearly as long as a ruler.
Which animal alive today is most like a mammoth?|elephant|hippo|cow|bear
What did woolly mammoths eat?|grass and plants|other mammoths|fish|people
What did the woolly rhinoceros have on its nose?|two horns|a trunk|antlers|a beak
What was special about the giant deer, Megaloceros?|its huge antlers|its long trunk|its striped tail|its tiny feet # They could be more than three and a half metres across. That's wider than most bedrooms!
What was Megatherium?|a giant ground sloth|a giant spider|a giant penguin|a giant fish # It was as heavy as an elephant, and ate leaves.
Glyptodon was like a car-sized version of which animal?|armadillo|rabbit|snake|monkey
What did Ice Age people paint on cave walls?|animals|cars|robots|castles
What did Ice Age people use mammoth bones for?|building shelters|making cars|making glass|growing plants
Dire wolves were like which animal today?|wolves|cats|horses|seals
What covered lots of the land in the Ice Age?|thick sheets of ice|jungle|hot sand|lava
Which Ice Age animal is still alive today?|musk ox|woolly mammoth|giant sloth|sabre-toothed cat # They live in the far north. Reindeer were around in the Ice Age, too.
What were a mammoth's long curved teeth called?|tusks|horns|antlers|claws
What did cave bears mostly eat?|plants|mammoths|ice|people # They were huge, but mostly vegetarian.
Where have frozen mammoths been found?|in frozen ground in the north|in the desert|in the sea near Spain|up trees # One baby mammoth still had its fur and eyelashes.
Did mammoths live at the same time as people?|yes|no|only on the Moon|only on Tuesdays # People hunted them, and drew pictures of them.
Did dinosaurs live in the Ice Age?|no, they were long gone|yes, lots|only T. rex|only small ones # The big dinosaurs died out many millions of years before.
What did Ice Age people wear to keep warm?|animal furs|cotton T-shirts|plastic coats|nothing at all`],
  space: ["Space", "🪐", `What is the Sun?|a star|a planet|a moon|a comet # It's our nearest star. That's why it looks so big.
How many planets go round our Sun?|eight|seven|nine|twelve
Which planet do we live on?|Earth|Mars|Venus|Saturn
Which planet is the biggest?|Jupiter|Earth|Mars|Mercury # You could fit more than a thousand Earths inside it.
Which planet is called the Red Planet?|Mars|Venus|Neptune|Jupiter # It's red because of rust in its soil.
Which planet is closest to the Sun?|Mercury|Earth|Mars|Neptune
Which planet is the hottest?|Venus|Mercury|Mars|Jupiter # Its thick clouds trap the heat.
Which planet is famous for its big, bright rings?|Saturn|Mars|Earth|Venus # They're made of ice and rock.
Which planet is farthest from the Sun?|Neptune|Saturn|Mars|Earth
What goes round the Earth?|the Moon|the Sun|Mars|Saturn
Who was the first person to walk on the Moon?|Neil Armstrong|Tim Peake|Henry VIII|Christopher Columbus # That was in 1969.
How long does the Earth take to go round the Sun?|a year|a day|a week|a month
How long does the Earth take to spin round once?|a day|an hour|a week|a year # That's why we have day and night.
What pulls you back down when you jump?|gravity|wind|magnets|electricity
Why do astronauts need spacesuits?|there's no air in space|to look cool|it's raining|to go faster
What is a comet made of?|ice and dust|cheese|fire|metal # It grows a glowing tail when it gets near the Sun.
What are the round dents on the Moon called?|craters|caves|potholes|volcanoes # They were made by rocks from space.
What is our galaxy called?|the Milky Way|the Big Biscuit|the Solar Way|the Star Road
Why does the Moon shine?|the Sun lights it up|it's on fire|it has lamps|it's a star
What is Pluto?|a dwarf planet|a star|a moon of Earth|a galaxy
Which British astronaut went to the International Space Station?|Tim Peake|Neil Armstrong|David Attenborough|Isaac Newton
What do we use to look at faraway stars?|a telescope|a microscope|a stethoscope|a periscope
Where do astronauts float about and do experiments?|the Space Station|the Post Office|the North Pole|a submarine`],
  body: ["Your body", "🦴", `What pumps blood round your body?|heart|brain|lungs|stomach # It's about as big as your fist.
What do you breathe with?|lungs|liver|bones|kidneys
What do you think with?|brain|heart|skull|tongue
Where does your food go after you swallow it?|stomach|lungs|heart|brain
Which bone protects your brain?|skull|ribs|knee|spine
Which bones protect your heart and lungs?|ribs|toes|skull|hips
How many senses do most people have?|five|two|three|ten # Sight, hearing, smell, taste and touch.
What do you smell with?|nose|ears|tongue|elbow
What do you taste with?|tongue|teeth|nose|chin
What is the biggest organ of your body?|skin|heart|brain|stomach # Yes, skin counts!
What helps you move your bones?|muscles|hair|nails|blood
What is a knee?|a joint|a muscle|an organ|a sense # Joints are where your bones bend.
What colour is blood?|red|blue|green|yellow
Which food is best for growing strong bones?|milk and cheese|sweets|crisps|fizzy drinks # They have calcium in them.
What can too much sugar hurt?|teeth|hair|fingernails|eyelashes
Why do you sweat?|to cool down|to warm up|to grow|to sleep
Where is the smallest bone in your body?|in your ear|in your toe|in your nose|in your finger # It's smaller than a grain of rice.
Where is the longest bone in your body?|in your thigh|in your arm|in your back|in your neck
Why should you wash your hands?|to get rid of germs|to make them grow|to make them stronger|to cool the tap
What happens to your heart when you run?|it beats faster|it stops|it moves to your tummy|nothing
What do we call your first set of teeth?|milk teeth|biscuit teeth|false teeth|wisdom teeth
What is your backbone also called?|spine|skull|rib|shin`],
  plants: ["Plants", "🌻", `What do most plants grow from?|seeds|stones|sand|feathers
Which part of a plant is under the ground?|roots|petals|leaves|flower # They drink up water.
What do green plants need to make their food?|sunlight|moonlight|sugar cubes|darkness
Which part holds a plant up?|stem|petal|seed|root
What colour are most leaves?|green|blue|pink|black
What is a tree's thick wooden stem called?|trunk|branch|root|twig # Just like an elephant's nose!
Which tree grows from an acorn?|oak|apple|holly|palm
Which tree grows from a conker?|horse chestnut|oak|pine|willow
Which insect carries pollen from flower to flower?|bee|ant|spider|beetle grub
What do you call a tree that drops its leaves in autumn?|deciduous|evergreen|carnivorous|plastic
What do you call a tree that stays green all year?|evergreen|deciduous|everblue|autumnal
Which of these is a root that we eat?|carrot|apple|lettuce|pea
Which of these is a fruit?|strawberry|potato|carrot|cabbage
Where would you find a cactus growing wild?|in a desert|in the sea|at the North Pole|in a cave
What happens to a plant without water?|it wilts|it grows faster|it turns blue|it walks off
Which plant eats flies?|Venus flytrap|daisy|sunflower|dandelion
What can we count to tell how old a cut tree is?|its rings|its leaves|its branches|its birds # There's one ring for every year.
Which part of a plant is often bright, to attract insects?|petals|roots|stem|bark
What do plants give out that we need to breathe?|oxygen|smoke|bubbles|perfume
How do dandelion seeds travel?|they blow in the wind|they swim|they roll uphill|by bus`],
  stuff: ["What things are made of", "🧱", `What is a window made of?|glass|wool|wood|paper
Which of these is see-through?|glass|brick|cardboard|steel # See-through things are called transparent.
Which of these is waterproof?|plastic|paper|cotton|cardboard
What will a magnet pick up?|an iron nail|a wooden spoon|a plastic cup|a sock
Where does wool come from?|sheep|trees|fish|the ground
Where does wood come from?|trees|sheep|rocks|the sea
What is paper made from?|wood|plastic|glass|milk
What does water turn into when it freezes?|ice|steam|sand|oil
What does ice turn into when it warms up?|water|snow|glass|salt
What does water turn into when it boils?|steam|ice|milk|oil
Which of these is a liquid?|milk|brick|ice cube|spoon
Which of these is a solid?|a rock|orange juice|air|steam
Which of these is a gas?|air|water|butter|sand
Which would be best for a boat?|wood|paper|sugar|sponge
Which of these is stretchy?|an elastic band|a brick|a plate|a pencil
What happens to chocolate in the hot sun?|it melts|it freezes|it grows|it gets harder
Which would make the warmest coat?|wool|tin foil|paper|glass
What do we use sand to make?|glass|wood|wool|cheese # Sand is heated until it melts.
Which of these floats?|a cork|a stone|a key|a coin
Which of these sinks?|a metal spoon|a feather|a leaf|a beach ball
Which lets electricity through?|metal|wood|plastic|rubber
What can we do with old bottles and cans?|recycle them|eat them|plant them|post them to the Moon`],
  sea: ["Under the sea", "🐙", `How many arms does an octopus have?|eight|six|ten|four # It also has three hearts!
Which is the biggest fish in the sea?|whale shark|goldfish|cod|blue whale # A blue whale is a mammal, not a fish.
How do whales breathe?|they come up for air|through gills|through their tails|they don't
What is a baby seal called?|a pup|a kitten|a foal|a duckling
Which sea animal walks sideways?|crab|dolphin|turtle|jellyfish
What does a jellyfish not have?|a brain|tentacles|a body|a sting # It has no bones and no heart, either.
Who looks after the eggs in a seahorse family?|the dad|the mum|the gran|nobody # Dad carries them in a pouch.
What happens to a pufferfish when it's frightened?|it blows up like a balloon|it turns into sand|it sings|it shrinks
What is coral?|lots of tiny animals|a kind of rock|a plant|old bones
What is the deepest part of the ocean called?|the Mariana Trench|the Big Hole|the Channel|the Bath # It's deeper than Mount Everest is tall.
Why is it dark in the deep sea?|sunlight can't reach it|it's painted black|the fish turn it off|it's full of ink
How does an anglerfish catch its dinner?|with a glowing lure|with a net|by singing|with its tail
Where does a hermit crab live?|in an empty shell|in a nest|up a tree|in a web
How do dolphins find things in dark water?|they listen for echoes|with torches|with whiskers|by smell # They click, and listen for the sound to bounce back.
Which of these is a real fish?|clownfish|teacherfish|plumberfish|astronautfish
What do sea turtles come onto the beach to do?|lay eggs|eat chips|sunbathe|sleep all winter
Which animal squirts ink to escape?|squid|crab|starfish|shark
Which animal can grow a lost arm back?|starfish|seal|penguin|cod
What makes the tides go in and out?|the Moon|the fish|boats|big whales
What is sea water full of?|salt|sugar|flour|pepper`],
  bugs: ["Minibeasts", "🐞", `How many legs does an insect have?|six|eight|four|ten
How many legs does a spider have?|eight|six|ten|four # So a spider is not an insect!
What does a caterpillar turn into?|a butterfly or moth|a beetle|a worm|a spider
What does a bee make?|honey|jam|milk|silk
What does a spider catch its food in?|a web|a bucket|a shell|a nest
Which minibeast carries its home on its back?|snail|slug|ant|worm
What do ladybirds love to eat?|greenfly|grass|cheese|ladybirds
Where do honeybees live together?|in a hive|in a web|in a shell|in a pond
What is a caterpillar's sleeping bag called?|a chrysalis|a cradle|a hammock|a hive # Inside it, it's changing into a butterfly.
Which of these is an insect?|ant|spider|worm|snail
Which of these is NOT an insect?|spider|bee|butterfly|beetle
Why are worms good for the garden?|they mix up the soil|they eat the birds|they water the plants|they sing
What does a firefly do?|glows in the dark|sets fire to things|breathes smoke|swims
Which insect is brilliant at jumping?|grasshopper|ladybird|bee|earwig
How strong is an ant?|it can lift much more than it weighs|it can't lift anything|it can lift a car|as strong as a horse
What does a slug leave behind it?|a slimy trail|footprints|honey|feathers
Which minibeast has the most legs?|millipede|spider|ant|beetle # "Millipede" means a thousand feet. Most have fewer than that!
What does a dragonfly eat?|other insects|leaves|honey|dragons
How does a bee tell its friends where flowers are?|it does a dance|it writes a note|it shouts|it draws a map
Where do you often find woodlice?|under logs and stones|in the sea|up in the clouds|in the fridge`],
  weather: ["Weather and seasons", "🌦️", `Which season comes after winter?|spring|summer|autumn|another winter
Which season is the hottest?|summer|winter|autumn|spring
In which season do lots of leaves fall?|autumn|spring|summer|winter
How many seasons are there in a year?|four|two|six|twelve
What do we call a storm with flashes and bangs?|a thunderstorm|a breeze|a drizzle|a heatwave
In a storm, which do you notice first?|lightning|thunder # Light travels much faster than sound.
What do you need to see a rainbow?|sun and rain|snow and wind|fog and frost|thunder and ice
What colour is at the top of a rainbow?|red|green|violet|blue
What are clouds made of?|tiny drops of water|cotton wool|smoke|candyfloss
What do we measure with a thermometer?|temperature|rain|wind|time
What is a very strong spinning wind called?|a tornado|a drizzle|a puddle|a frost
What falls from the sky as little balls of ice?|hail|fog|dew|sleet cake # Some hailstones have been bigger than a tennis ball.
What do we call a cloud on the ground?|fog|frost|snow|smoke
What shape are snowflakes?|six-sided|square|round like a ball|triangles
Where does the Sun rise?|in the east|in the west|in the north|in the south # And it sets in the west.
What season is it in Australia when it's winter here?|summer|winter|autumn|spring
What is it called when it doesn't rain for a long time?|a drought|a flood|a blizzard|a shower
What is it called when too much water covers the land?|a flood|a drought|a breeze|a frost
What is it called when there's lots of snow and strong wind?|a blizzard|a heatwave|a rainbow|a drizzle
What should you never look straight at?|the Sun|the Moon|a cloud|a puddle # It can hurt your eyes, even with sunglasses on.`],
};
