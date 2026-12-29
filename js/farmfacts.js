// The little banner of facts under the counters while a farm job is going on (farmwork.js), like the moon landing's captions: what's
// happening, and how it's really done. One line each, true, and in words a six-year-old can read. The names here start with fz or FZ.
// The first line of a list always comes first. The others take turns, starting further on each time the job's been done, so there's something new.
const FZ = {
  crop0: ["Ploughing turns the soil over, so roots can push down into it.", "The lines a plough makes in the soil are called furrows.", "It buries the weeds too. They rot, and that feeds the soil.", "Birds follow the plough, because it digs up worms.", "Long ago, oxen and horses pulled the plough."],
  crop1: ["Planting seeds is called sowing. This machine is a seed drill.", "Each seed goes under the soil, where it's dark and damp.", "The seeds are spread out, so every plant gets enough light and water.", "Before there were seed drills, farmers threw the seeds by hand."],
  crop2: ["Plants drink water through their roots.", "Leaves use sunlight, air and water to make the plant's food.", "Real crops take months to grow. Some wheat takes most of a year!", "Bees help many plants to make their fruit and seeds.", "Worms help too. Their tunnels let air and water into the soil."],
  crop3: ["Harvest is when the crop is ready, and it's time to gather it in.", "On big farms, a combine harvester cuts the wheat and shakes out the grain.", "Many farmers swap the fields round each year, to keep the soil healthy.", "Some seeds can be kept, to plant again next year."],
  milk: ["Milk is made in the udder, the pink bag under the cow.", "An udder has four teats. You milk two at a time.", "Cows make milk to feed their calves.", "A cow swallows grass, then brings it back up for another chew!", "Butter, cheese and yoghurt are all made from milk.", "The milk is heated up to kill germs, then put into bottles.", "Most cows are milked twice a day, usually by a machine."],
  shear: ["Taking a sheep's wool off is called shearing. It's like a haircut.", "The wool comes off in one big piece, called a fleece.", "An expert can shear a sheep in about two minutes.", "There's a grease in wool that helps to keep the rain out.", "Next the wool is washed, combed, and spun into yarn.", "Then the yarn is knitted into jumpers, hats and socks.", "The wool starts growing back straight away."],
  egg: ["A hen lays about one egg a day, with a day off now and then.", "Farmers collect the eggs every day, so they're fresh.", "An eggshell is made of the same stuff as chalk.", "Hens lay more eggs in summer, when the days are longer.", "Hens like to sleep up on a perch, where it feels safe.", "Brown eggs and white eggs taste the same."] };
const FZ_WHEN = {   // when something happens, once a game
  weed: "Weeds steal the crop's water and light, so farmers pull them up.", crow: "Crows eat seeds and young plants. That's what scarecrows are for!", sprout: "It's a sprout! The seed has split open, and up came a shoot.",
  leg: "Cows kick when a fly bites, or when they're cross. Farmers wait.", shorn: "Now she'll stay cool all summer, and the wool will grow back.",
  hatch: "Real chicks take 21 days to hatch. This one was in a hurry!", plop: "Hen poo is good for the soil. Farmers put it on their fields." };
const FZ_SECS = 8, fzKey = G => G.job === "crop" ? "crop" + G.step : G.job;
function fzShow(G, text) { G.fact = text; G.factAt = G.t; if (!G.blind) $("fjfact").innerHTML = `<span>${text}</span>`; }
function fzWhen(what) { const G = fj, L = G.facts ||= {}; if (L[what]) return; if (G.fact && G.t - G.factAt < 3) return; L[what] = 1; fzShow(G, FZ_WHEN[what]); }   // not if the last one's only just come up: it can wait until it happens again
function fzStep(G) {
  const k = fzKey(G), L = FZ[k], N = G.factN ||= {}; if (G.factK === k && G.t - G.factAt < FZ_SECS) return; G.factK = k;
  const n = N[k] = (N[k] ?? -1) + 1, more = L.length - 1; fzShow(G, n ? L[1 + (n - 1 + (save.farmwork.times[G.job] || 0) * 2) % more] : L[0]);
}
