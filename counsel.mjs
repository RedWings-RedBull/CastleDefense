// The court convenes before the second defense, then every fifth siege.
// The resource figures below are village prices. Later cohorts bring larger
// cargoes, while changes in morale and renown stay within their own scales.
const hearings = new Map();
function hear(n, title, story, first, second) {
  hearings.set(n, { title, story, offers: [first, second] });
}

export function councilFor(n) {
  const event = hearings.get(n);
  if (!event) return null;
  const scale = 1 + Math.floor((n - 1) / 40) * 0.5;
  const options = event.offers.map(([label, base, outcome]) => {
    const effect = {};
    for (const [key, value] of Object.entries(base)) {
      effect[key] =
        key === "morale" || key === "renown"
          ? value
          : Math.round(value * scale);
    }
    return { label, effect, outcome };
  });
  return { title: event.title, story: event.story, options };
}

// I. Smoke on the Ford
hear(
  2,
  "The stray flock",
  "The missing shepherd’s ewes crowd the lane. His brother offers the watch a share of the wool if we shelter them. A drover is counting out silver.",
  [
    "Keep the flock",
    { food: 24, morale: 8 },
    "The children carry milk to the oldest houses. By noon every ewe has a name.",
  ],
  [
    "Sell the year’s wool",
    { gold: 32 },
    "The drover pays in advance. There is enough in the purse for a new recruit.",
  ],
);
hear(
  6,
  "A mill at rest",
  "The wheel has stopped. For once the miller’s apprentices have a day to give the village.",
  [
    "Clear storm timber",
    { wood: 36 },
    "The apprentices drag a season’s worth of fallen oak out of the channel.",
  ],
  [
    "Repair the hand mills",
    { gold: -12, food: 32, morale: 10 },
    "Even the smallest kitchens are grinding flour by dusk.",
  ],
);
hear(
  11,
  "The orchard lease",
  "A cider maker wants the whole apple crop. The families who planted the trees still count on a share.",
  [
    "Lease the orchard",
    { gold: 44, morale: -8 },
    "The cider maker pays well. The planters turn their empty baskets upside down.",
  ],
  [
    "Keep the common harvest",
    { food: 28, morale: 8 },
    "The families leave the sweetest fruit on the watch room steps.",
  ],
);
hear(
  16,
  "The boy at the reeds",
  "Siv would train our keenest young listener as a pilot. The bellmaker needs an apprentice too.",
  [
    "Buy him a boat",
    { wood: -16, food: 28, renown: 2 },
    "The boy finds a rich fishing pool by the sound of trout rising.",
  ],
  [
    "Give him the bell rope",
    { morale: 12, renown: 1 },
    "The smallest hand in the village now gives the clearest alarm.",
  ],
);
hear(
  21,
  "The widow’s ground",
  "A widow offers the use of a field full of old stones. She asks only that we remember the people who lie at its edge.",
  [
    "Raise a memorial",
    { gold: -14, morale: 15, renown: 2 },
    "The widow knows every name. For once someone takes the time to listen.",
  ],
  [
    "Clear the pasture",
    { stone: 22, food: 12 },
    "The graves stay untouched. The masons cart away two loads of loose stone.",
  ],
);
hear(
  26,
  "A road for all",
  "Travelers wait on the hill. We can guide them safely across the ford or invite them to stay and trade.",
  [
    "Lead them across",
    { renown: 2, wood: 16 },
    "The carters leave a stack of boards and carry word of our hospitality west.",
  ],
  [
    "Hold a fair",
    { food: -16, gold: 40, morale: 6 },
    "There is dancing at the ford while the last stalls are still counting silver.",
  ],
);
hear(
  31,
  "The abbot’s wage",
  "The old man who read our charter will take payment in kind. The choice of gift will determine what his house can spare.",
  [
    "Send grain to the abbey",
    { food: -14, stone: 32, renown: 1 },
    "The brothers return with dressed stone from their old cloister.",
  ],
  [
    "Lend him the town clerk",
    { gold: 22, morale: 5 },
    "The abbot sends a small purse. The clerk comes home with enough stories for a winter.",
  ],
);
hear(
  36,
  "The silent foundry",
  "The old foundry is up for sale. Its roof is sound oak. Mara thinks her family’s old tools might still lie under it.",
  [
    "Buy back the tools",
    { gold: -18, renown: 2, morale: 10 },
    "Mara recognizes her mother’s hand on every worn handle.",
  ],
  [
    "Bid for the roof",
    { wood: 30, stone: 10 },
    "The neighbors earn the timbers by taking down the roof themselves.",
  ],
);

// II. The Winter Ferry
hear(
  41,
  "An old man’s keys",
  "Rowan asks for one last favor. Let him put his old watch coat to good use.",
  [
    "Give it to the ferrymen",
    { food: 20, morale: 8 },
    "Siv brings a basket of trout in thanks.",
  ],
  [
    "Auction it for the watch",
    { gold: 30, renown: 1 },
    "Three families bid against each other until the seams give way.",
  ],
);
hear(
  46,
  "The stranded boat",
  "A damaged boat lies in the shallows. Its rightful crew may never return.",
  [
    "Set it afloat again",
    { wood: -20, gold: 42, renown: 2 },
    "Its first cargo earns back the price of the planks.",
  ],
  [
    "Salvage the hull",
    { wood: 36 },
    "The old oak will carry a different kind of weight now.",
  ],
);
hear(
  51,
  "Edith’s passengers",
  "The first refugees insist on paying for their beds. They have little except their labor.",
  [
    "Waive the debt",
    { renown: 2, morale: 10 },
    "Edith tells the other pilots there is a welcome here.",
  ],
  [
    "Ask for river stones",
    { stone: 28 },
    "The crews make a neat pile beside the landing.",
  ],
);
hear(
  56,
  "The fastest horse",
  "Two mounts are for hire. Siv wants the faster mare. Her owner wants a season’s rent.",
  [
    "Pay for the mare",
    { gold: -18, morale: 12, renown: 2 },
    "Three anxious families receive news before nightfall.",
  ],
  [
    "Borrow a pack pony",
    { food: 24, wood: 10 },
    "The pony comes home laden with gifts from the sisters.",
  ],
);
hear(
  61,
  "The floating chapel",
  "The raft has room for one more shelter. The sisters offer a choice.",
  [
    "Build a soup kitchen",
    { wood: -16, food: 36, morale: 8 },
    "A pot of thick broth never leaves the stove.",
  ],
  [
    "Invite a scrivener",
    { gold: 24, renown: 1 },
    "A clerk earns his keep writing letters for the boatmen.",
  ],
);
hear(
  66,
  "A map on linen",
  "Edith’s chart would fetch a good price from merchants. The pilots want free copies.",
  [
    "Sell it to merchants",
    { gold: 46, morale: -6 },
    "The buyers leave with full sails and empty purses.",
  ],
  [
    "Teach the pilots",
    { renown: 2, food: 24 },
    "The pilots share the shallows with their neighbors.",
  ],
);
hear(
  71,
  "The scholar’s ink",
  "Our visitor needs more writing material. The abbey can spare skins or a man who knows shorthand.",
  [
    "Buy the skins",
    { gold: -22, renown: 3, morale: 10 },
    "Every witness goes home with a copy.",
  ],
  [
    "Borrow the scribe",
    { wood: 24, renown: 1 },
    "One quick hand frees six others to work in the woods.",
  ],
);
hear(
  76,
  "Frayed rope",
  "Siv retires the net that caught a scholar. The fishers and the stone yard both want it.",
  [
    "Mend the net",
    { food: 34 },
    "The next catch is considerably less learned.",
  ],
  [
    "Give it to the yard",
    { stone: 22, morale: 5 },
    "The masons haul heavy loads in slings of old cord.",
  ],
);

// III. The Salt Census
hear(
  81,
  "The salt sheds",
  "A broken roof lets rain into the salt. What can we save before the clerks arrive?",
  [
    "Cure the winter fish",
    { food: 38 },
    "The smokehouse smells of alder and pepper.",
  ],
  [
    "Hire the coopers",
    { gold: -18, wood: 34, renown: 2 },
    "The coopers save the cargo and leave the spare staves.",
  ],
);
hear(
  86,
  "Names in the ledger",
  "A family is paying tax for grandparents long gone. The clerk accepts either testimony or a fee.",
  [
    "Call their neighbors",
    { renown: 2, morale: 8 },
    "The court learns more family history than it bargained for.",
  ],
  [
    "Advance the fee",
    { gold: -16, stone: 30, morale: 8 },
    "The family repays the favor in quarry work.",
  ],
);
hear(
  91,
  "The widow’s wagon",
  "An old wedding cart comes out of storage. A collector wants its carved panels.",
  [
    "Sell the carvings",
    { gold: 38 },
    "Two gilded roses pay for a winter’s worth of repairs.",
  ],
  [
    "Restore the cart",
    { wood: -14, food: 32, renown: 2 },
    "It carries bread from the upland farms once again.",
  ],
);
hear(
  96,
  "Two orders",
  "The crowd wants to hear Anselm’s contradictory letters. Reading both aloud could cost us custom.",
  [
    "Read both aloud",
    { renown: 3, morale: 8 },
    "The laughter carries across the ford.",
  ],
  [
    "Hold a private hearing",
    { gold: 34, morale: -5 },
    "The traders keep their stalls. The people wait outside.",
  ],
);
hear(
  101,
  "The charcoal road",
  "Fen’s route passes a wood camp short of bread. The cutters offer two kinds of payment.",
  [
    "Send a full wagon",
    { food: -24, wood: 48, morale: 8 },
    "The cutters load every spare inch with seasoned timber.",
  ],
  [
    "Send a guide instead",
    { gold: 18, renown: 2 },
    "The first merchants reach camp and share their earnings.",
  ],
);
hear(
  106,
  "Geoffrey’s penance",
  "The clerk begs to make good his error with a week of honest service.",
  [
    "Audit the toll books",
    { gold: 32 },
    "Old debts come to light in the margins.",
  ],
  [
    "Teach the children",
    { renown: 2, morale: 10 },
    "By week’s end no child mistakes a cross for a warning.",
  ],
);
hear(
  111,
  "A widow’s welcome",
  "The widow would like a public supper. Her steward offers to cover the cost of something quieter.",
  [
    "Set the long table",
    { food: -20, morale: 16, renown: 3 },
    "The last guests are singing at dawn.",
  ],
  [
    "Accept his purse",
    { gold: 28, food: 10 },
    "The steward leaves the money and a fine wheel of cheese.",
  ],
);
hear(
  116,
  "The drain stones",
  "Old paving blocks lie beside the new salt pans. The masons will move them if asked.",
  [
    "Stock the stone yard",
    { stone: 32 },
    "The yard fills with hard, square blocks.",
  ],
  [
    "Pave the landing",
    { gold: -12, food: 34, morale: 9 },
    "Cartloads of produce reach the boats without sinking in mud.",
  ],
);

// IV. A Crown in Hiding
hear(
  121,
  "The lame pony",
  "The baker asks who will care for the little horse that carried the boy here.",
  [
    "Hire a farrier",
    { gold: -16, wood: 34, morale: 8 },
    "The pony takes to hauling firewood with surprising enthusiasm.",
  ],
  [
    "Find a quiet pasture",
    { renown: 2, food: 12 },
    "A shepherd takes the pony in and sends fresh milk.",
  ],
);
hear(
  126,
  "A roof for the widow",
  "The widow needs shelter. The orchard keepers offer a spare room if we clear the ruins.",
  [
    "Raise a new cottage",
    { wood: -22, morale: 16, renown: 3 },
    "The widow insists on hanging the door herself.",
  ],
  [
    "Clear the ruins",
    { stone: 24, wood: 12 },
    "A sound hearth comes apart in clean blocks.",
  ],
);
hear(
  131,
  "The nursery songs",
  "Agnes remembers a dozen songs from court. The minstrels and the school both want her time.",
  [
    "Hire the minstrels",
    { food: -14, gold: 36, renown: 2 },
    "Travelers pay well for a glimpse of courtly life.",
  ],
  [
    "Give her the schoolroom",
    { morale: 12, renown: 2 },
    "The children remember every rude verse.",
  ],
);
hear(
  136,
  "The candle makers",
  "A surplus of wax offers a rare chance to put the chandlers to work.",
  [
    "Light the night market",
    { gold: 34, food: 8 },
    "The last stall closes long after midnight.",
  ],
  [
    "Share the candles",
    { morale: 15, renown: 2 },
    "Warm squares of light shine along the river.",
  ],
);
hear(
  141,
  "A traveling purse",
  "The southern courier offers space in his bags for one parcel from town.",
  [
    "Send samples of wool",
    { gold: 32 },
    "The southern weavers pay in advance for next season.",
  ],
  [
    "Send letters home",
    { morale: 12, renown: 2 },
    "The courier returns with a heavy bundle of replies.",
  ],
);
hear(
  146,
  "The empty sled",
  "An empty sled comes back from the marsh. Two crews can put it to work before the thaw.",
  [
    "Send the ice fishers",
    { food: 36 },
    "The kitchens take delivery of a glittering catch.",
  ],
  [
    "Send the stonecutters",
    { stone: 26, wood: 8 },
    "Frost carries the weight the wet road never could.",
  ],
);
hear(
  151,
  "A crown for everyone",
  "The bakers have enough dough for a public feast or a very profitable stall.",
  [
    "Open the stall",
    { gold: 42, morale: -5 },
    "The wealthier guests buy a crown apiece.",
  ],
  [
    "Share the loaves",
    { food: 18, morale: 12, renown: 1 },
    "For one afternoon every child is royalty.",
  ],
);
hear(
  156,
  "A royal signature",
  "Kit’s letter would draw pilgrims to the bakehouse. The baker would rather keep it above the hearth.",
  [
    "Open the bakehouse",
    { gold: 40, renown: 1 },
    "Visitors fill the lane with the smell of fresh loaves.",
  ],
  [
    "Leave it with the baker",
    { morale: 10, renown: 3 },
    "The old man reads the letter to his friends most evenings.",
  ],
);

// V. The Hungry Years
hear(
  161,
  "Bread or seed",
  "The first dry barley in months fills a single barn. Both the miller and the farmers need it.",
  [
    "Grind it now",
    { food: 44 },
    "The first sacks leave for the ovens before noon.",
  ],
  [
    "Offer seed on trust",
    { gold: 24, morale: 10, renown: 2 },
    "The growers pool their savings and promise a fair harvest.",
  ],
);
hear(
  166,
  "The last firewood",
  "The ovens are going cold. A carter offers his load of wood to the highest bidder.",
  [
    "Buy the whole load",
    { gold: -24, wood: 42, morale: 8 },
    "The smallest lane gets its share first.",
  ],
  [
    "Share the abbey hearth",
    { food: 22, renown: 2 },
    "The brothers make room for every baker.",
  ],
);
hear(
  171,
  "Letters to the lost",
  "Each family wants news of its kin. Only one fishing boat will risk the journey.",
  [
    "Charter the boat",
    { gold: -22, morale: 16, renown: 3 },
    "A bundle of salt-stained replies comes home.",
  ],
  [
    "Send a trading cargo",
    { food: 28, wood: 12 },
    "The letters travel slowly beneath a cargo of cod.",
  ],
);
hear(
  176,
  "The smallest locksmith",
  "A child opened the strongbox. Three embarrassed craftsmen offer to take her on.",
  [
    "Pay her apprenticeship",
    { gold: -14, renown: 4, morale: 8 },
    "She receives a key to the shop on her first day.",
  ],
  [
    "Ask for a reward",
    { gold: 26, morale: 6 },
    "The family shares the purse with six hungry neighbors.",
  ],
);
hear(
  181,
  "A fishing holiday",
  "The crews of the bread fleet ask for a day on shore.",
  [
    "Grant a day of rest",
    { morale: 15, renown: 3 },
    "For a day the harbor belongs to the children.",
  ],
  [
    "Offer double wages",
    { gold: -16, food: 46 },
    "The volunteers land enough fish for every kitchen.",
  ],
);
hear(
  186,
  "The factor’s share",
  "The factor will part with a chest of silver for a comfortable berth north.",
  [
    "Book the berth",
    { wood: -18, gold: 48, morale: -6 },
    "He sleeps on dry boards while the crew count his silver.",
  ],
  [
    "Give him an oar",
    { food: 14, morale: 12, renown: 2 },
    "His first honest blister earns him a cheer.",
  ],
);
hear(
  191,
  "Fruit of the fields",
  "The farmers offer a tithe of the new crop. Half their barns are still empty.",
  [
    "Collect the tithe",
    { food: 38, morale: -5 },
    "The watch has bread. The farmers count their remaining sacks.",
  ],
  [
    "Take labor instead",
    { wood: 20, morale: 10, renown: 2 },
    "A procession of farm carts brings in deadfall.",
  ],
);
hear(
  196,
  "An empty standard",
  "The marshal’s discarded royal cloth washes up. A merchant recognizes its value.",
  [
    "Return it to Norwick",
    { gold: 28, renown: 2 },
    "The court sends a purse for the finder.",
  ],
  [
    "Make warm coats",
    { morale: 16, renown: 3 },
    "The poorest families wear the finest blue in the north.",
  ],
);

// VI. The Long Bridge
hear(
  201,
  "The first stone",
  "The guild wants a ceremony. The quarrymen want the same money spent on another load.",
  [
    "Mark the occasion",
    { gold: -16, renown: 4, morale: 14 },
    "The mason’s youngest child sets a handprint in the mortar.",
  ],
  ["Bring the stone", { stone: 32 }, "The carts roll in without ceremony."],
);
hear(
  206,
  "A forgotten pier",
  "Old masonry beneath the ford has survived longer than any house on the bank.",
  [
    "Preserve the old work",
    { renown: 4, morale: 8 },
    "Generations of marks remain visible at low water.",
  ],
  [
    "Recover loose blocks",
    { stone: 28, gold: 8 },
    "The guild pays for the chance to reuse the best blocks.",
  ],
);
hear(
  211,
  "Room at the bench",
  "Linn needs the master’s bench to finish her drawings. The guild rents it by the hour.",
  [
    "Pay for her lessons",
    { gold: -18, renown: 4, morale: 10 },
    "A whole row of apprentices learns beside her.",
  ],
  [
    "Trade the bench for oak",
    { wood: 36 },
    "Linn makes her drawings in charcoal on the yard wall.",
  ],
);
hear(
  216,
  "Idle hands",
  "The dismissed quarry crew offers a season of work in exchange for supper.",
  [
    "Hire the full crew",
    { food: -26, stone: 44, morale: 8 },
    "The stone yard fills to the height of a man.",
  ],
  [
    "Find jobs in town",
    { gold: 18, renown: 3 },
    "The crew pools a share of its first wages for the watch.",
  ],
);
hear(
  221,
  "Three new fields",
  "Fresh river soil waits on the western bank. The surveyor advises a short lease.",
  ["Plant river beans", { food: 36 }, "The narrow strip produces a fine crop."],
  [
    "Lease grazing rights",
    { gold: 26, morale: 6 },
    "The drovers pay promptly and keep the bank clear.",
  ],
);
hear(
  226,
  "Who may attend",
  "The trial draws more spectators than the landing can hold.",
  [
    "Raise public seats",
    { wood: -20, renown: 4, morale: 12 },
    "The quarry families hear every word.",
  ],
  [
    "Let the inns host readers",
    { gold: 32, renown: 1 },
    "The inns fill as each fresh account comes in.",
  ],
);
hear(
  231,
  "The goat’s debt",
  "The first traveler owes one penny. The master mason proposes an annual goat fair.",
  [
    "Found the fair",
    { food: -18, gold: 42, renown: 2 },
    "Every animal crosses wearing a little bell.",
  ],
  [
    "Forgive the penny",
    { morale: 12, renown: 3 },
    "The goat receives a ribbon for services to the town.",
  ],
);
hear(
  236,
  "A wagon on foot",
  "A carter suggests carrying bales across by hand. He offers to buy the empty carts.",
  [
    "Sell the carts",
    { gold: 38 },
    "The carter’s silver goes straight to the watch.",
  ],
  [
    "Reclaim the timber",
    { wood: 28, stone: 10 },
    "The yard recovers planks and a load of stone ballast.",
  ],
);

// VII. The Two Queens
hear(
  241,
  "Matching seals",
  "Both royal couriers expect rooms in the best inn. Only one chamber is free.",
  [
    "Offer the hall to both",
    { morale: 10, renown: 3 },
    "Both men snore. Neither can complain of favoritism.",
  ],
  [
    "Auction the chamber",
    { gold: 46, morale: -8 },
    "The losing courier pays almost as much for a stable.",
  ],
);
hear(
  246,
  "An invitation in ash",
  "The abbey wants a safer means of delivering letters.",
  [
    "Fund a school of riders",
    { gold: -28, renown: 5, morale: 8 },
    "New messengers take the oath before the whole parish.",
  ],
  [
    "Employ the carters",
    { wood: 24, gold: 12 },
    "The carts carry messages out and supplies home.",
  ],
);
hear(
  251,
  "The laundry carts",
  "A search for the mantle has ruined a week’s washing. The laundresses want compensation.",
  [
    "Pay their wages",
    { gold: -20, morale: 16, renown: 4 },
    "The washing lines fill with fresh linen again.",
  ],
  [
    "Lend them the yard",
    { wood: 20, morale: 5 },
    "A crew clears the yard and stacks the spare boards.",
  ],
);
hear(
  256,
  "A second register",
  "The parish asks where to keep duplicate records after the fire.",
  [
    "Build a stone vault",
    { stone: -22, renown: 5, morale: 10 },
    "Each family cuts its mark beside the door.",
  ],
  [
    "Distribute copies",
    { gold: 22, renown: 2 },
    "Each guild pays a small share to keep a copy.",
  ],
);
hear(
  261,
  "The cooks’ reward",
  "Rose offers a purse to thank the cooks who gave her time to escape.",
  [
    "Divide the purse",
    { morale: 14, renown: 3 },
    "The pots ring out again in celebration.",
  ],
  [
    "Stock the town kitchen",
    { food: 44 },
    "The cooks choose smoked meat and hard cheese.",
  ],
);
hear(
  266,
  "Guests in two colors",
  "The royal households need common lodging during the truce.",
  [
    "Open the old cloister",
    { wood: -16, gold: 42, renown: 2 },
    "Both courts pay rent under one roof.",
  ],
  [
    "Billet them with traders",
    { food: 20, morale: 8 },
    "The guests insist on putting supper on the table.",
  ],
);
hear(
  271,
  "The smallest voice",
  "Distant villages cannot afford the journey to the island court.",
  [
    "Send the ferry fleet",
    { food: -24, morale: 14, renown: 5 },
    "A whole valley travels on the same tide.",
  ],
  [
    "Invite cart shares",
    { gold: 24, renown: 2 },
    "The carters carry delegates for a share of the fair takings.",
  ],
);
hear(
  276,
  "A road through mud",
  "A delegation offers stone if Greyhaven will help mend its washed-out road.",
  [
    "Send the carpenters",
    { wood: -24, stone: 40, renown: 2 },
    "The first delivery rolls over new oak.",
  ],
  [
    "Invite the drovers",
    { food: 26, morale: 8 },
    "The drovers open a footpath and bring lambs to market.",
  ],
);

// VIII. The Grey Hounds
hear(
  281,
  "Twelve hungry dogs",
  "The miller wants the hounds put to work. The children want them by the fire.",
  [
    "Send them with shepherds",
    { food: 34 },
    "The shepherds send fresh cheese for each dog.",
  ],
  [
    "Keep them in the square",
    { food: -14, morale: 18, renown: 3 },
    "The square fills with children again.",
  ],
);
hear(
  286,
  "Warmth at the ferry",
  "The families sheltering by the boats need blankets before the next snow.",
  [
    "Buy wool in bulk",
    { gold: -26, morale: 16, renown: 4 },
    "Even the smallest cradle gets a quilt.",
  ],
  [
    "Call on the weavers",
    { wood: 18, renown: 2 },
    "The weavers bring fuel along with the cloth.",
  ],
);
hear(
  291,
  "The election feast",
  "Torsten’s captains need food for the gathering. They offer silver or tools.",
  [
    "Sell them provisions",
    { food: -24, gold: 48 },
    "The captain’s steward pays in full.",
  ],
  [
    "Accept their tools",
    { wood: 18, stone: 14 },
    "The quarry and the timber yard split the spoils.",
  ],
);
hear(
  296,
  "The lost tents",
  "Three companies are sleeping in the open. Sailmakers can spare a few bolts of cloth.",
  [
    "Raise a common shelter",
    { wood: -18, morale: 14, renown: 4 },
    "The captains eat at the same table for once.",
  ],
  [
    "Rent space in barns",
    { gold: 30 },
    "The families sweep out their haylofts and collect a night’s rent.",
  ],
);
hear(
  301,
  "The kennel bell",
  "The kennel master rescued his old bronze bell. The foundry would pay dearly for it.",
  ["Sell the bronze", { gold: 36 }, "The money buys the hounds a new home."],
  [
    "Hang it in the square",
    { morale: 12, renown: 3 },
    "Every dog in town comes running at supper.",
  ],
);
hear(
  306,
  "A northern welcome",
  "The king’s household announces its arrival. They expect a display of wealth.",
  [
    "Host a river banquet",
    { food: -28, renown: 5, morale: 12 },
    "The pilots sing louder than the royal choir.",
  ],
  [
    "Open the merchant stalls",
    { gold: 32, food: 10 },
    "The visitors shop until the candles burn low.",
  ],
);
hear(
  311,
  "A counting song",
  "Liv’s tune is spreading. Minstrels want the right to perform it at fairs.",
  [
    "Collect a fee",
    { gold: 30, food: 12 },
    "The singers pay in coin and fairground cakes.",
  ],
  [
    "Teach it freely",
    { renown: 4, morale: 10 },
    "Soon the tune comes back in three languages.",
  ],
);
hear(
  316,
  "The painted sledge",
  "Erik’s old runners lie in the ashes. The smith offers to fit them to a new frame.",
  [
    "Order a freight sled",
    { wood: -22, stone: 42, renown: 1 },
    "The first load of granite makes the smith proud.",
  ],
  [
    "Make a gift for Erik",
    { morale: 8, renown: 4 },
    "The smith works a small hound into the iron.",
  ],
);

// IX. The Coiners’ War
hear(
  321,
  "The baker’s scales",
  "The baker will lend us his balance if someone takes over the morning shift.",
  [
    "Pay a journeyman",
    { gold: -16, renown: 4, morale: 14 },
    "Every stall can check a penny free of charge.",
  ],
  [
    "Send the guild cooks",
    { food: 30, renown: 1 },
    "The cooks turn out loaves by the dozen.",
  ],
);
hear(
  326,
  "The blue bags",
  "The changers want a mark of trust for every pouch of honest coin.",
  [
    "Commission a seal",
    { gold: -22, morale: 14, renown: 4 },
    "A tiny ford appears on the new seals.",
  ],
  [
    "Take guild pledges",
    { gold: 28, renown: 1 },
    "The guilds post a bond in good silver.",
  ],
);
hear(
  331,
  "Barter day",
  "The market has abandoned coin for the week. What should the watch accept in dues?",
  [
    "Take building supplies",
    { stone: 16, wood: 20 },
    "A wall of crates appears by the yard.",
  ],
  [
    "Take fresh produce",
    { food: 32, morale: 6 },
    "The cooks make a stew no two bowls can match.",
  ],
);
hear(
  336,
  "The cloth merchant",
  "Agnes has enough winter wool for a trading trip or a gift to the poorest families.",
  [
    "Finance the journey",
    { wood: -18, gold: 44, renown: 1 },
    "The cart returns with a full cashbox.",
  ],
  [
    "Supply the families",
    { morale: 16, renown: 3 },
    "New blue cloaks appear at every gathering.",
  ],
);
hear(
  341,
  "A faceless witness",
  "The goldsmith wants to show the false face in public. The boys fear the crowd.",
  [
    "Hold a private viewing",
    { renown: 4, morale: 10 },
    "The boys slip out unseen after the hearing.",
  ],
  [
    "Exhibit a wax copy",
    { gold: 26, renown: 2 },
    "Visitors pay a penny to see a penny.",
  ],
);
hear(
  346,
  "Beneath the lodge",
  "The king’s carpenters need somewhere to store the old floorboards.",
  [
    "Buy the oak",
    { gold: -20, wood: 44, stone: 8 },
    "The carpenters throw in the old hearthstones.",
  ],
  [
    "Rent the town yard",
    { gold: 30 },
    "The royal household pays for a year in advance.",
  ],
);
hear(
  351,
  "The cost of testimony",
  "A coin gets a witness into court. Getting to court is another matter.",
  [
    "Buy places on the ferry",
    { gold: -24, morale: 14, renown: 5 },
    "Even the smallest traders travel in comfort.",
  ],
  [
    "Organize a walking party",
    { food: 18, renown: 3 },
    "The abbey feeds the marchers and sends back the surplus.",
  ],
);
hear(
  356,
  "A groom’s arrears",
  "The dead groom left an unpaid account in a stable. Its keeper is still waiting.",
  [
    "Settle the bill",
    { gold: -18, morale: 10, renown: 4 },
    "The keeper takes down a very old slate.",
  ],
  [
    "Arrange work in kind",
    { wood: 24, food: 10 },
    "The guild carts carry supplies both ways.",
  ],
);

// X. A City’s Ransom
hear(
  361,
  "An empty banquet",
  "The bridal party never reached the feast. The tables are still set.",
  [
    "Preserve the food",
    { food: 42 },
    "The pantry fills with crocks of salted meat.",
  ],
  [
    "Feed the searchers",
    { morale: 14, renown: 4 },
    "The last search party leaves with warm bread.",
  ],
);
hear(
  366,
  "A bell for every guest",
  "The bell rope is wearing thin. Two guilds offer to keep the vigil.",
  [
    "Ask the river guild",
    { wood: 20, food: 14 },
    "The pilots bring supplies each time they come ashore.",
  ],
  [
    "Hire the bellmakers",
    { gold: -20, morale: 16, renown: 4 },
    "They find a tone for every missing guest.",
  ],
);
hear(
  371,
  "The fathers’ ransom",
  "The families have spent their savings. Neighbors offer gifts for the next journey.",
  [
    "Match the collection",
    { gold: -28, morale: 18, renown: 4 },
    "No one must sell a home to keep the search alive.",
  ],
  [
    "Hold a benefit fair",
    { gold: 20, food: 12, renown: 1 },
    "The remaining takings support the watch.",
  ],
);
hear(
  376,
  "The gray mare",
  "Peter can buy the mare back from the horse dealer or leave her with her new family.",
  [
    "Buy her back",
    { gold: -22, wood: 38, morale: 10 },
    "The mare still knows the road to the timber yard.",
  ],
  [
    "Take her new owner’s aid",
    { stone: 20, renown: 2 },
    "He sends a wagonload from his quarry.",
  ],
);
hear(
  381,
  "Smoke on the hill",
  "The people waiting for news have filled the churchyard. The abbey offers its last dry timber.",
  [
    "Keep a night vigil",
    { morale: 12, renown: 4 },
    "Families stay together beside a warm fire.",
  ],
  [
    "Repair the shelter",
    { wood: 26, morale: 6 },
    "The monks leave enough spare boards for the watch.",
  ],
);
hear(
  386,
  "A gift for Alice",
  "The newlyweds have spent their wedding silver. Their friends want to replace it.",
  [
    "Fund their hearing",
    { gold: -28, renown: 5, morale: 14 },
    "The couple finally sleeps through a night.",
  ],
  [
    "Offer the guild’s help",
    { renown: 3, food: 16 },
    "The guild sends a reader and baskets of bread.",
  ],
);
hear(
  391,
  "Three days’ lodging",
  "The royal courier is waiting for an answer. The innkeeper wants to know who will pay.",
  [
    "Charge the royal purse",
    { gold: 38, morale: -5 },
    "The royal clerk pays with a poor grace.",
  ],
  [
    "Offer the guest chamber",
    { renown: 3, morale: 10 },
    "The courier lets the children sit on his horse.",
  ],
);
hear(
  396,
  "The wedding dance",
  "Two cooks dispute the last course. Even the bride dares not take sides.",
  [
    "Order a great pie",
    { food: -22, morale: 18, renown: 4 },
    "It takes four men to lift the crust.",
  ],
  [
    "Hold a baking contest",
    { gold: 20, food: 18 },
    "Travelers pay to judge the entries. Everyone wins.",
  ],
);

// XI. The Black Flood
hear(
  401,
  "What the water left",
  "Logs and dressed stone choke the landing. The tide gives us time for one salvage crew.",
  [
    "Recover the beams",
    { wood: 42 },
    "The carpenters stack the timber in the sun.",
  ],
  [
    "Lift the old masonry",
    { stone: 30, renown: 1 },
    "A mason recognizes his father’s mark.",
  ],
);
hear(
  406,
  "The pilot’s search",
  "One crew can help the northern pilot look for his boy. Their own roofs still need work.",
  [
    "Pay for the repairs",
    { wood: -26, morale: 16, renown: 5 },
    "The crew leaves knowing their families are safe.",
  ],
  [
    "Call for volunteers",
    { food: 18, renown: 3 },
    "Neighbors bring the pilot provisions and a second boat.",
  ],
);
hear(
  411,
  "A hollow sound",
  "The guild needs to examine the old pier. Two surveyors offer their services.",
  [
    "Hire the master",
    { gold: -24, stone: 38, renown: 3 },
    "The master arranges a delivery of matching stone.",
  ],
  [
    "Trust the apprentice",
    { morale: 10, renown: 4 },
    "The apprentice turns the pier into a school for masons.",
  ],
);
hear(
  416,
  "Over the ice",
  "Ice has opened a road to the farm stores. Heavy sleds can carry only one cargo back.",
  [
    "Recover the seed grain",
    { food: 38, morale: 5 },
    "The families sort the dry kernels by candlelight.",
  ],
  [
    "Save the roof beams",
    { wood: 30, stone: 10 },
    "The beams come home weighed down with slate.",
  ],
);
hear(
  421,
  "The farmer’s cup",
  "Other cups carry no marks of ownership. Merchants offer to buy the lot.",
  [
    "Hold a claim day",
    { renown: 5, morale: 12 },
    "An old couple recognizes their wedding silver.",
  ],
  [
    "Sell the unclaimed cups",
    { gold: 46, morale: -8 },
    "The treasury fills while families search the empty shelves.",
  ],
);
hear(
  426,
  "The price of wrecks",
  "The pilots propose their own compensation fund for families who lost boats.",
  [
    "Contribute timber",
    { wood: -26, renown: 5, morale: 16 },
    "A little fleet takes shape on the high bank.",
  ],
  [
    "Organize a river fair",
    { gold: 24, food: 12 },
    "The pilots and the watch divide the takings.",
  ],
);
hear(
  431,
  "A torn flag",
  "The judge’s flag is in pieces. In the crowd a seamstress holds up a needle.",
  [
    "Commission a new flag",
    { gold: -18, renown: 5, morale: 12 },
    "The new cloth bears the marks of six villages.",
  ],
  [
    "Mend it in public",
    { renown: 3, morale: 8 },
    "Each witness adds a stitch. The scars remain visible.",
  ],
);
hear(
  436,
  "Oil for the lamps",
  "The last lantern oil belongs to the winter market. The pilots ask to borrow it.",
  [
    "Refill the river lamps",
    { morale: 12, renown: 4 },
    "Boats reach the landing long after dark.",
  ],
  [
    "Extend the market",
    { gold: 32, food: 8 },
    "The traders do brisk business by lamplight.",
  ],
);

// XII. The Nameless Host
hear(
  441,
  "The washerwoman",
  "The girl who spotted the plain banner asks to join the watch. Her mother depends on her wages.",
  [
    "Cover the lost wages",
    { gold: -24, morale: 16, renown: 5 },
    "She reports for duty with her mother beside her.",
  ],
  [
    "Offer a shared watch",
    { wood: 18, renown: 3 },
    "The woodcutters take the other shift and bring a cartload home.",
  ],
);
hear(
  446,
  "Chalk on the doors",
  "Frightened families have moved into the hall. The streets are full of abandoned belongings.",
  [
    "Build a common store",
    { wood: -26, morale: 14, renown: 5 },
    "Every blanket finds its way back to the right family.",
  ],
  [
    "Hire the market porters",
    { food: 24, stone: 10 },
    "The porters save the grain and the old grinding stones.",
  ],
);
hear(
  451,
  "Milk in the yard",
  "Joan’s cows give more milk than the miller’s household can use.",
  [
    "Sell cheese at market",
    { gold: 30, food: 10 },
    "The last wheel goes to a buyer from the hills.",
  ],
  [
    "Share the fresh milk",
    { morale: 14, renown: 4 },
    "Small cups appear at every doorstep.",
  ],
);
hear(
  456,
  "Cloth for the camp",
  "After the tent fire, the guilds offer hides and a loom. The families need both.",
  [
    "Buy the missing supplies",
    { gold: -26, morale: 18, renown: 5 },
    "Every bed is dry before the next rain.",
  ],
  [
    "Organize a work party",
    { wood: 20, renown: 3 },
    "The frame makers leave their spare poles in the yard.",
  ],
);
hear(
  461,
  "The captain’s pupils",
  "The guards who learned their letters on the prison ship ask for honest employment.",
  [
    "Open a school",
    { stone: -20, renown: 5, morale: 12 },
    "Their first pupils bring wax tablets from home.",
  ],
  [
    "Send them to market",
    { gold: 32, renown: 1 },
    "Their careful accounts bring missing pennies back to the treasury.",
  ],
);
hear(
  466,
  "The six fields",
  "The old farmer has land to offer the veterans. They lack the means to work it.",
  [
    "Advance the seed",
    { food: -24, renown: 5, morale: 14 },
    "Families mark the first furrow with a feast.",
  ],
  [
    "Clear the old boundaries",
    { stone: 20, wood: 14 },
    "The men stack old posts and loose stones for the watch.",
  ],
);
hear(
  471,
  "The clerks’ table",
  "Twelve royal clerks have arrived with twelve different ideas of a fair daily allowance.",
  [
    "Charge a common rate",
    { gold: 38 },
    "The innkeeper writes one bill and makes twelve copies.",
  ],
  [
    "Seat them with the widows",
    { food: -18, renown: 5, morale: 16 },
    "By the final course every clerk knows a family by name.",
  ],
);
hear(
  476,
  "An empty quay",
  "The traders have left their cargoes at the far landing. The owners may be away for months.",
  [
    "Pay the porters",
    { gold: -22, food: 36, morale: 10 },
    "The merchants offer a share of the saved provisions.",
  ],
  [
    "Keep a public inventory",
    { renown: 4, morale: 6 },
    "Every family knows which bundles await their return.",
  ],
);

// XIII. The Free Bank
hear(
  481,
  "An old red hand",
  "The scrap of wool in the iron box is fading. A weaver asks to copy its pattern.",
  [
    "Commission a tapestry",
    { gold: -32, renown: 6, morale: 14 },
    "The first watch takes its place above the hall.",
  ],
  [
    "Hold a public viewing",
    { gold: 22, renown: 3 },
    "Visitors leave coins beside the open box.",
  ],
);
hear(
  486,
  "Six households",
  "The first six names on Rowan’s roll still belong to families in the valley. They ask how to honor the old watch.",
  [
    "Invite their gifts",
    { wood: 22, stone: 18 },
    "Six carts roll into the yard in the order of the names.",
  ],
  [
    "Hold a day of remembrance",
    { morale: 16, renown: 5 },
    "A bell sounds for every home that welcomed the first warden.",
  ],
);
hear(
  491,
  "The baker’s record",
  "The line of kings is written on brittle scraps. The baker can spare one apprentice to help preserve it.",
  [
    "Pay for a bound book",
    { gold: -26, morale: 12, renown: 6 },
    "The first page shows a small boy carrying bread.",
  ],
  [
    "Invite a public reading",
    { food: 20, renown: 3 },
    "The audience brings loaves in honor of the baker king.",
  ],
);
hear(
  496,
  "A court afloat",
  "The ferrymen have gathered more craft than the little island needs.",
  [
    "Send the extras trading",
    { gold: 34, food: 12 },
    "The pilots return with coin and fresh fish.",
  ],
  [
    "Offer free passage",
    { renown: 5, morale: 14 },
    "People who never saw a royal court take their places in the front row.",
  ],
);
hear(
  501,
  "The old song",
  "The minstrels argue over whose story should fill a new verse of the wedding song.",
  [
    "Sing of the cooks",
    { food: 26, morale: 10 },
    "The kitchen guild sends a banquet in appreciation.",
  ],
  [
    "Sing of the missing",
    { renown: 5, morale: 12 },
    "For one verse the entire square sings together.",
  ],
);
hear(
  506,
  "A seat for every voice",
  "The guilds have brought benches. The smallest villages have brought only their speakers.",
  [
    "Build an open gallery",
    { wood: -28, renown: 6, morale: 16 },
    "The smallest village takes the first seat.",
  ],
  [
    "Share the guild benches",
    { stone: 18, renown: 3 },
    "Grateful villagers offer paving stones for the meeting place.",
  ],
);
hear(
  511,
  "Mother and son",
  "The king and queen request a private meal. The waiting crowd expects a royal appearance.",
  [
    "Host a second supper",
    { food: -26, morale: 18, renown: 6 },
    "The king serves the last bowl himself.",
  ],
  [
    "Send the royal musicians",
    { gold: 20, morale: 10 },
    "The musicians play for the crowd and donate the collection.",
  ],
);
hear(
  516,
  "The last council",
  "Rook’s companies are on the road. At the hall a carpenter lays out the last unmarked planks of the old watch room.",
  [
    "Supply the repair crews",
    { wood: 34, stone: 16 },
    "Every yard receives a piece of the first watch room and a cart of slate.",
  ],
  [
    "Carve the free charter",
    { morale: 20, renown: 6 },
    "Every family can put a hand to the words they have chosen to defend.",
  ],
);
