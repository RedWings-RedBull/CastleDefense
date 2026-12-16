// The wardens of Greyhaven. Each book covers twenty years in one watch.
// Every line records a direction, weather and assault, then the chronicle.
export const SIEGES = 520;
const BOOK_LENGTH = 40;
const SIDES = ["north", "east", "south", "west"];
const ORDERS = {
  line: ["line", "hunt", "rush"],
  rush: ["rush", "line", "rush"],
  hunt: ["hunt", "rush", "hunt"],
  fire: ["line", "fire", "fire"],
  ram: ["ram", "fire", "ram"],
  pincer: ["rush", "hunt", "ram"],
  ring: ["line", "rush", "fire"],
};

function book(chapter, warden, rival, boss, entries) {
  const pages = entries
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((entry) => {
      const [orders, title, story] = entry.split("|");
      const [side, weather, pattern] = orders.split(" ");
      return {
        direction: SIDES.find((name) => name.startsWith(side)),
        weather,
        pattern,
        title,
        story,
      };
    });
  if (pages.length !== BOOK_LENGTH)
    throw new Error(`${chapter} has ${pages.length} sieges`);
  return { chapter, warden: warden + " Holt", rival, boss, pages };
}

const books = [
  book(
    "Smoke on the Ford",
    "Rowan",
    "Veyr",
    "Count Ulric",
    `
n clear line|The First Torch|Five men cross the ford at dusk. The last carries a torch. Greyhaven has no wall and only one bow. Yours.
n clear rush|Lost Sheep|A ewe comes down the road with a red handprint on her wool. The shepherd is still on the hill. This time the raiders wear the red of Veyr.
n mist line|A Debt in Salt|Mara the bellmaker finds a tally stick in the shallows. The king of Veyr means to collect a sack of salt for every hearth, twice a year.
e rain line|The Apple Thieves|The children saw shapes between the apple trees. All the fruit is still there. Half the ladders are gone.
n clear fire|Straw Men|Last night someone tied straw dolls to the boundary stones. This morning every doll is burning. Even the red hoods are keeping their distance.
w clear rush|Mill Race|The mill wheel stops. A dozen hands are dragging a rope across the channel upstream. Behind them a company in red waits to cross.
e mist hunt|A Broken Vow|The old watchman swore no royal hunter could find a way through the alder marsh. One has left him a feather on his doorstep.
n rain line|The Sunday Bell|Mara rings the chapel bell for shelter. Half a breath later an answering note comes from across the ford. The king has brought his own priest.
w mist fire|Wick and Tallow|Two barrels of tallow wash ashore. An empty cart stands on the far bank, its canvas stitched with the red hand of Count Ulric.
n clear pincer|The Red Hand|Ulric holds up five fingers. Men on the bluff answer the signal. For the first time the count has us between two fires.

e clear hunt|Still Feathers|The jays in the orchard have gone quiet. Even the youngest children know what that means now. Five years of listening will do that.
s rain line|Downriver|A raft slides around the bend, low with the weight of iron. Our ferryman Siv cuts his rope and runs for the bell.
n clear ram|An Old Friend|Mara knows the man in mail at the head of the column. Three summers ago he carried her bronze up the hill for the price of a song.
w mist rush|The Toll Road|They have hung a purse on the milepost. Inside are three teeth and a receipt for the toll. The miller’s eldest has yet to come home.
e clear fire|A Dry Harvest|Our last sheaves are out in the fields. The torch bearers have picked their night well. Ash floats down on the threshing floor.
s mist pincer|Reed Boats|A boy with a good ear counts two sets of oars. One stops. The other keeps time for all to hear.
n rain ram|The Petition|A soaked rider brings the western king’s reply to our plea for help. Greyhaven, he says, appears on none of Avel’s maps.
w clear hunt|High Water Mark|A line of red chalk runs along the millpond bank. Someone has measured how much water it would take to drown us.
e clear line|A Bitter Gift|The elders offer Ulric salt and bread. The bread comes back, neatly sliced, with a note tucked into every cut.
n mist pincer|The Price|Mara pieces the notes together. “Keep your salt. Give me the charter of the ford.” No one alive has ever seen it.

s rain fire|A Second Voice|An old widow remembers her mother sewing a roll of parchment into a burial shroud. Before she can name the grave the bell begins to ring.
w clear ram|Under the Sill|The miller pries up a flagstone over the old family vault. The stones beneath it are scored with fresh marks.
e mist hunt|Watch for Crows|Crows gather along the road to the burial ground. Ulric’s hunters follow them from tree to tree.
n clear rush|The Empty Cart|A cart rolls down the slope. The miller’s missing son leaps out and bolts for home with half the king’s men behind him.
w rain pincer|The Prisoner’s Map|He draws their camp in the mud with a stick. Then he wipes out two tents. “Those came down at dawn.”
s clear line|What He Heard|Ulric has promised his king the only safe crossing for fifty miles. An ancient charter could put that promise beyond his reach.
n mist ram|The Stone Bed|The widow remembers a carving of a fish. The mason knows the tomb. He takes a candle and leaves his supper untouched.
e rain fire|Wet Tinder|Smoke lifts from the orchard in stubborn threads. As the watchers call out, the mason returns with a roll of rotting linen.
w clear rush|A Feast Cut Short|There is music in the square while we wait for a reader from the abbey. The last fiddler plays until the first rider clears the ridge.
s mist ring|The Long Table|We turn the feast tables on their sides and count the boots beating time in the mist. They seem to be everywhere.

n clear hunt|Green Wax|The abbot knows the old seal of Veyr. It grants our people the right to cross without toll, in return for keeping the ford open to both kingdoms.
e rain line|The Diver|Siv dives at the ford with a stone in his arms. He comes up gasping, clutching the iron stump of the old boundary cross.
w mist pincer|A Claim in Stone|The charter puts the free bank a hundred strides beyond the cross. Half of Ulric’s camp stands on common land.
s clear rush|A Runner at Noon|A boy with a white cloth tied to his arm reaches us ahead of his pursuers. He asks for the miller’s son by name.
n rain ram|The Apprentice|The runner helped him escape years ago. Now a clerk in Ulric’s service, he brings a fresh charter promising the count every inch of the bank.
w clear fire|The Foundry Mark|Mara recognizes the grain of the new seal. The stamp came from a foundry that closed after a scandal over false weights.
e mist hunt|A Mother’s Hand|Mara’s mother kept the foundry books. Against one stamp and a pound of brass she wrote the count’s full name.
s clear pincer|Three Copies|The abbot sends copies of both charters to the kings. A third he entrusts to a young river pilot who knows a hidden channel through the reeds.
w rain ring|Alys at the Ford|Rowan’s daughter returns from the abbey soaked to the skin. She has a royal summons for Ulric and a writ naming her father Warden of Greyhaven.
n clear ram|The Tollmaster|Ulric must answer for forgery by dawn. With the river at his back and his whole fortune on trial, he means to leave no witnesses.
`,
  ),
  book(
    "The Winter Ferry",
    "Alys",
    "Avel",
    "Dame Hester Vale",
    `
w clear line|The Second Watch|In the spring after Ulric’s fall, Rowan Holt lays down his office. The elders give Alys the keys. Before the iron warms in her hand, Avel comes to claim them.
s snow rush|First Ice|A man in the white of Avel walks halfway across the ford before the ice gives way. His friends bring planks. Siv brings a rope.
w rain hunt|The Riverman|Siv hauls the shivering soldier ashore. His first words are a warning. “Hide your boats.” His captain pays good silver for every keel on the river.
e snow fire|Ferry Lights|Six lights travel up the frozen river. Five turn toward the orchard. One stays out on the ice until the first roofs fill with smoke.
s mist line|The White Oar|Dame Hester Vale arrives with a fleet of flatboats and a grant from the western king. All traffic across the water is to pass through her hands.
w mist pincer|Names on Wood|Siv reads the names carved into a stranded oar. He knows three of them. All disappeared from river villages in the last month.
n clear ram|The Empty Homes|Along the western bank we find beds made and hearths swept clean. Hester has gathered her crews from every family that owes the crown a debt.
e snow hunt|Frost Flowers|A little girl scrapes frost from the chapel window. She says her mother is rowing the third boat in the line. She recognizes the green scarf.
s clear rush|A Voice in Tin|Someone knocks a tune on a cookpot aboard the third boat. The girl names the song and sings us all six verses.
s mist ring|Cold Passage|The song tells of a pilot who slipped past a sleeping watch. We light a lantern in the reeds. The third boat edges slowly toward us.

w rain fire|The Green Scarf|By dawn the girl is asleep in her mother’s arms. Mistress Edith, pilot of the escaped boat, knows exactly where the rest of the prisoners are held.
n mist hunt|Ghost Fare|Hester bills the king for men long buried in the chapel yard. Every dead man draws a living wage. Edith has seen the accounts.
e clear line|The Other Bank|Avel’s youngest prince has borrowed heavily to pay for his fleet. At the sound of drums, his creditors close their shops and come to watch.
s snow ram|An Inland Harbor|Edith shows us a hollow screened by reeds where a hundred boats could shelter unseen. Red stakes mark the channel deep enough for loaded hulls.
n clear pincer|Blue Leather|A leather case floats ashore with the names of fifty more families bound to serve. The last entry is Siv’s daughter, Ruth.
w mist rush|A Hearty Laugh|Siv laughs so hard at the order he must sit down. His daughter has been living in a convent for years. A moment later he asks for a fast horse.
e rain hunt|A Broken Latch|The abbess sends a message. Men in white broke into the dormitory last night. Ruth got out through a window and has been missing since.
s snow fire|The Bathhouse|A stranger asks for hot water at the public baths. Beneath her borrowed hood, Ruth is grinning. She has the abbey’s seal and an idea.
w clear ram|A Right of Shelter|The abbey once owned a strip of grass beside the landing. If it still does, anyone who steps ashore there can claim sanctuary.
n mist pincer|The Boundary Walk|Ruth takes the oldest sisters round the parish bounds. At the ferry they turn together and walk ten paces into the water.

e clear line|A Little More Rope|The bank has moved in sixty years. The sisters own the channel. By noon Ruth has a chapel floating on a raft.
s clear hunt|A Bad Bargain|Hester offers every debtor a free crossing home in return for seven years of service. From the raft, Ruth offers a better bargain.
s mist rush|Siv’s Hour|The ferryman chooses the hour between the changing watches. Edith takes the oars. Their boat slips away with a single loaf and a long coil of rope.
n snow fire|Sister’s Keeper|The chapel raft returns heavy with passengers. Among them is a novice from the abbey, still wearing a chain around one ankle.
w clear ram|The False Spring|The thaw comes early. Hester tries to move the boats out of her winter harbor. A fresh frost catches half the fleet still riding low with supplies.
e snow pincer|Needlework|Edith stitches a chart of the reed beds into her sleeve. The women who rowed with her each take a copy back across the river.
w mist hunt|Two Shores|The pilots ask for a signal they can hear from both banks. Mara brings down the smallest of her bells and stands beside the water.
n clear rush|The Hinge Pin|A boy delivers the iron pin from Hester’s harbor gate. He asks only that we find his brother a place on the ferry.
s rain line|Nine Journeys|Siv makes nine crossings before his hands give out. Ruth takes his place. Hester’s watch begins to count the empty berths.
e mist ring|A Full Boat|The last ferry comes ashore among the willows. A hundred hands help pull it clear. On the far bank the fleet is under way.

e clear ram|A Man of Letters|The prince sends a scholar to assess the abbey’s claim. By supper he has taken three statements and asked for passage to a safer town.
w snow pincer|One by One|The rescued families speak before the scholar. His last piece of parchment is full by noon. The children bring him birch bark to write on.
n rain hunt|The Headcount|Hester swore to the king she had lost no more than a dozen hands. The scholar lays out two hundred names in a single, careful column.
s clear fire|Deck Lights|The fleet sprouts a crown of fire. Hester has spotted the cabin where we keep the testimony. Ruth wraps the pages in oiled cloth.
w mist rush|The Net|Siv and Edith carry a fishing net onto the bank. For once nobody asks what they hope to catch.
s snow ram|A Heavy Catch|Three pulls on the rope. Half the village leans back and a sodden scholar comes up clutching a bundle of papers.
e mist line|Adrift|His boat overturned under a shower of stones. The papers are dry. The scholar asks if the old miller still keeps a horse.
n clear hunt|A Dry Coat|Alys’s son Edwin lends the scholar his coat and rides with him to court. He returns in the prince’s own colors.
w rain ring|A Royal Pardon|The prince frees the boatmen and summons Hester to account for their wages. Her household gathers on the bank to burn the king’s writ.
s snow pincer|The Ferryman’s Due|Hester drags her last boats over the ice toward Greyhaven. Siv rings the little bell. From the far bank a hundred freed pilots answer.
`,
  ),
  book(
    "The Salt Census",
    "Edwin",
    "Veyr",
    "Lord Anselm Grey",
    `
s rain line|The Thaw|Edwin inherits a ferry that runs without a toll. The court of Veyr has found another way to make the river pay. Every sack of salt must bear a royal seal.
n clear rush|The King’s Clerk|A clerk arrives with one inkpot, two quills and a demand for twenty years of back taxes. He says the men behind him are here to help count.
w rain hunt|New Citizens|The clerk counts the ferrymen twice. “Once for each kingdom,” he explains. Several of the men begin explaining things back to him.
e mist ram|Royal Protection|Lord Anselm Grey takes command of the census. He has weighed the spoils of three campaigns and means to make this the richest of the four.
n clear fire|Salt Money|Anselm offers to burn one debt record for every roof we surrender to the flames. The royal clerk looks at his books in alarm.
s clear line|The Ledger Room|While the clerk eats lunch, Ruth looks through his books. In every household he has allowed one sack for the living and two for the dead.
e rain rush|Compound Interest|Thirty years of interest would buy every farm in the valley. Someone has been paying it in salt. No wagoner in Greyhaven knows who.
w mist pincer|The Missing Carts|Our salt wagons have always gone west. The roads on the royal charts end at the mill. Beyond it there is a curious patch of clean parchment.
w clear hunt|Miller’s Holiday|The miller takes his first day off in thirty years. By dusk he has drawn us a map of a hidden road and the huts where Anselm keeps his men.
n rain ring|A White Trail|Water drains off the hill in white ribbons. The buildings marked as royal granaries are full of salt. Below them a stone drain runs to the ford.

e mist line|The Bride Price|Ruth remembers a wedding gift of salt promised to the western king’s sister. She brought forty wagons and went home a widow before the year was out.
n clear ram|A Seat at Court|The clerk describes a place at the king’s table kept empty for the widow. The revenue from three counties pays for her bread.
w clear rush|The Wedding Guest|A stranger asks for shelter. She carries the late king’s signet, a sack of stolen letters and a powerful dislike of Lord Anselm.
s rain hunt|An Heir Apparent|The stranger is Lady Fen, daughter of the widow. Her mother lives in a rented cottage and has had no money from Veyr in twenty years.
e clear pincer|No Witnesses|Anselm doubles the price on Fen’s head. The girl offers double again for a horse and a decent breakfast.
n mist fire|A Sealed Order|One letter commands our destruction. Another, written in the same hand on the same day, demands we be spared. Each bears a different price.
w rain line|Twice Written|Hold the letters to the light and both show the old marks of scraped parchment. Anselm’s scribes have been cutting up the royal accounts.
s clear ram|Mirror Ink|Fen lays a letter facing a polished plate. The faint line left on the back by wet ink becomes a name. Geoffrey, our mild little tax clerk.
e mist rush|Terms of Service|Geoffrey begs a day to explain. His company gives him until sunset to come out with the books. Ruth puts a kettle on.
n clear pincer|An Honest Thief|The clerk has taken three pennies out of every pound collected. He would like us to know that Lord Anselm takes the other two hundred and thirty-seven.

w rain fire|The Decoy|Fen slips away dressed as a charcoal burner. Her riding cloak hangs in a brightly lit window where the men on the road can see it.
s mist hunt|Night Mail|A pigeon arrives from the royal court. Its message is a single wet scrap of Fen’s charcoal apron, marked with a cross.
n clear ram|Three Riders|Three horses come over the pass. Two carry empty saddles. A small clerk clings to the third. Geoffrey has been to court himself.
e rain line|An Unpaid Bill|The royal treasury owes the census men six months of wages. Geoffrey has found a dozen who will testify for a hot meal.
w clear rush|In the Counting Room|The men swear they saw Anselm’s brother melt down coins from our valley and stamp them with the face of the western king.
n mist hunt|The Clerk’s Error|Geoffrey admits a small error. The cross on the pigeon’s note was his sign for capture. Fen uses it for safe arrival.
s rain pincer|The Royal Cellar|A second bird brings word from Fen. She has found the original accounts under a mound of empty wine barrels in the king’s cellar.
e clear fire|A Prince’s Gift|The widow’s grant is intact. A single clause gives her every ounce of salt in the royal stores until the full sum is paid.
w mist ram|Someone Else’s Due|Fen offers the ferrymen one sack in ten to take the salt downriver. They ask for an eleventh sack for their old pilot Ruth.
s clear ring|Seven Years’ Pay|The first barges go out heavy. For the first time in seven years the census men see a little silver of their own.

e rain line|Reunion|Fen brings her mother home in a brewer’s cart. She is smaller than her portrait and considerably less grand. She asks to meet the ferrymen.
n mist pincer|A Public Apology|The widow climbs a barrel to beg forgiveness for a tax levied in her name. The crowd makes her start again without the royal plural.
w clear rush|The Old Clause|The salt levy expires when the last royal store stands empty. There are still two barns on the hill that no cart can reach.
s clear hunt|A Pinch of Salt|Fen proposes a valley feast. The miller calculates that we would need to invite the entire kingdom and half the one next door.
e rain ram|A Modest Canal|Ruth suggests a shorter journey. Run water through the barns and dry the salt again in pans on the bank.
n rain fire|The Watercourse|The widow sends for her masons. The men have waited years to put a hole in Anselm’s wall. By nightfall the drain runs white.
w clear hunt|A Taste of Freedom|Downstream a boy dips a cup in the current. His grin tells us the barns are almost empty. Anselm sees him too.
s mist line|Final Payment|The last sack goes to a small girl helping in the pans. Maud Holt must stand on a stool to sign the receipt.
e clear ring|Empty Barns|The king declares the salt debt settled. Anselm has until dawn to clear the hill. His wagons face downhill toward Greyhaven.
n rain ram|The Weighing|Anselm has cast his scales into the river. From the bank he calls out the weight in silver of every man, woman and child he means to take.
`,
  ),
  book(
    "A Crown in Hiding",
    "Maud",
    "Avel",
    "Earl Gilbert Vane",
    `
w mist hunt|The Baker’s Boy|Maud Holt takes the watch on the morning a lame pony brings a boy to Greyhaven. He says he bakes bread. His hands have never seen work.
e snow line|Flour and Ash|The baker takes him in. That winter a search party from Avel turns the flour bins upside down in every village on the road.
s rain rush|The King Is Dead|News comes by boat. The western king fell from his horse on the day the boy arrived. His only son has not been seen since.
n clear ram|A Velvet Cap|Earl Gilbert offers an estate to the man who finds a child in a velvet cap. The baker’s new oven cloth has an unusually fine lining.
w clear pincer|A Measure of Rye|The boy can quote the price of a hundred acres of rye. He has yet to learn how much goes into a loaf. The baker calls him Kit.
s mist fire|The Orchard House|The widow who owned the lame pony loses her house to a midnight fire. At the water’s edge she hands Maud a silver buckle.
e rain line|A Familiar Beast|The buckle bears a running hare, the device of the royal nursery. A laundress remembers stitching the same hare on a hundred little shirts.
w clear hunt|Market Day|A gentleman buys every loaf on the stall. When he asks to see the boy who made them, the baker introduces him to six hopeful apprentices.
n clear rush|Hounds at Large|The gentleman returns with the late king’s hounds. Every dog in the pack knows the boy. So does the woman who holds their leads.
s snow ring|A Nurse’s Welcome|The woman drops the leads and opens her arms. Kit runs to his nurse. From the four roads Gilbert’s riders close on the sound of barking.

n clear line|The Last Ride|Nurse Agnes saw the king’s horse come home alone. A messenger from Gilbert was already in the nursery demanding the keys.
e rain hunt|A Thin Lie|Gilbert told the court the prince had died of fever. The bishop conducted a funeral over a coffin that weighed less than a winter cloak.
w mist ram|The Funeral Account|Geoffrey’s old books hold a bill for a child’s coffin, ordered by the earl three days before the king’s fall.
s clear pincer|Half a Seal|Agnes produces half a broken seal. The other half went into the hands of a man sworn to keep the prince alive until his majority.
n rain rush|The King’s Brother|The man is Gilbert himself. The nurse had trusted him once. In the silence that follows, Kit gets up to tend the ovens.
w snow fire|The Candle Tax|Avel levies a tax for candles at the prince’s tomb. The baker sends his contribution in Kit’s handwriting. The bishop recognizes the hand.
s clear hunt|The Bishop’s Visit|The old bishop asks Kit a question in Latin. The boy replies in the private names they once used for the lords of court.
e mist line|A Red Face|Lord Goose brings news to Lady Owl. Before sunset half a dozen embarrassed nobles have renewed their oaths to the prince.
w clear ram|The Earl’s Offer|Gilbert offers the young man a monastery with fine gardens and a pension for life. Kit asks about the height of its walls.
n rain pincer|No Safe Road|Every road to the capital now has a toll house. Each collector carries a little painted likeness of the baker’s apprentice.

e clear hunt|A Loaf for Two|Kit shares his last hot loaf with a courier from the southern shires. The lords there will hear his claim if he comes in person.
s mist rush|The Pilgrims|Eleven pilgrims board the ferry. The receiver counts twelve returning. Somewhere in the confusion the prince has gained a day’s travel.
w rain line|A Floury Sleeve|Gilbert drags a young man in white linen off a cart. The baker’s actual son makes him pay full price for the spoiled bread.
n clear fire|Letters Home|The first letter comes wrapped in a pie crust. Kit reports three new friends at court and a deplorable lack of salt in the royal kitchen.
s clear ram|The Great Council|Avel assembles to hear the claim. Gilbert’s captains bring their companies to Greyhaven to keep the witnesses at home.
e snow pincer|Winter Witness|Agnes takes a hand sled onto the frozen marsh. The last thing we see of her is a red mitten waving above the reeds.
n mist hunt|A Cold Bench|Three days the lords wait for a single witness. On the fourth a woman in borrowed boots walks straight up the aisle.
w clear rush|The Doctor|The royal physician admits he never saw the prince ill. Each word costs him a little more of the estate Gilbert gave him.
e rain line|The Open Tomb|Masons lift the lid before the whole council. Inside are two folded blankets, a sack of straw and a small velvet cap.
s mist ring|A Bell for Kit|For the first time since the old king died, the abbey rings a royal peal east of the border. Gilbert rides out before it ends.

n clear ram|A Crown of Dough|The children make crowns from scraps of bread. A real one is on its way from the royal treasury, guarded by men who owe Gilbert money.
w rain hunt|A Guard’s Price|Geoffrey’s grandson gathers the notes of debt. The sums are modest. Their interest has swallowed whole farms along the river.
s clear pincer|The Baker’s Purse|Half the village turns out its pockets. The baker empties a coin jar into the pile. At the landing the guards take off their old badges.
e mist fire|The King’s Oven|A fire takes the royal bakehouse in Avel. Kit orders his coronation bread from Greyhaven. Gilbert swears it will never reach the table.
w clear rush|The Long Delivery|Carts roll out through every pass. Only the miller’s daughter knows which one carries the loaves. She drew lots in a darkened room.
n snow line|A Feast in White|Snow closes the pass behind the last wagon. A rider in a white coat brings the baker a letter signed Christopher, King of Avel.
s rain hunt|An Old Account|The new king asks what he owes for nineteen years of board. The baker sends a bill for one lame pony and a handful of oats.
e clear ram|The Earl’s Retreat|Gilbert has lost every castle west of the hills. He comes to the ford at the head of his remaining tenants, looking for a crossing into Veyr.
n mist pincer|The Second Half|Thomas Holt finds a piece of broken silver at the roadside. Fitted to the nurse’s half, it shows a small hare in full flight.
w clear ring|The Guardian|Gilbert calls upon the oath he made to the old king. He would still have the boy safe, he says, if only the boy had stayed hidden.
`,
  ),
  book(
    "The Hungry Years",
    "Thomas",
    "Norwick",
    "Marshal Rolf Strand",
    `
n rain line|The Black Sheaf|Thomas takes the watch in a year of rotten grain. Ships out of Norwick bring the first good barley in months. Their sails bear a single black sheaf.
s mist hunt|The Grain Men|The northern merchants will sell only to towns that let them keep a permanent guard. Greyhaven’s ferry charter has no room for a foreign garrison.
e clear rush|A Bowl of Oats|King Christopher sends oats in memory of an old debt. Norwick’s men follow the convoy, counting the sacks at every halt.
w rain ram|Sour Bread|The first loaves come out sour. The baker breaks one open and finds the red thread of the sacks he sold upriver two summers ago.
n clear pincer|The Same Harvest|Grain bought here for pennies comes back at ten times the price. The merchant who bought it now wears the badge of a northern marshal.
s snow fire|Cold Ovens|Families take turns around the few ovens still hot. Marshal Rolf Strand promises a loaf for every hearth if the ford is put in his keeping.
w rain line|An Honest Stone|A millstone cracks. In the split the miller finds a wedge of lead, placed there to make the stone grind unevenly.
e clear hunt|The Stonecutter|A young stonecutter named Gill admits he took money to spoil the mill. The same men have paid him to lead them through the orchard.
n mist rush|Hunger’s Wage|Gill lays his wages on the table. It is enough for three meals, or passage for his sisters on one of the ships leaving the valley.
w clear ring|A Hundred Mouths|The ships return with no passengers. On the deck of the foremost vessel a merchant reads a list of names and the ransom for each.

s rain hunt|The Bread List|Ruth’s old ferry books give the passenger count. There are twice as many people missing as the merchants will admit to holding.
n snow ram|Where They Went|A boy escapes by hiding in a barrel of dry beans. The ships have put the strongest passengers to work in granaries up the coast.
e clear line|An Empty Sack|The boy produces a grain sack stamped with the seal of Norwick’s royal store. The king has grain enough to feed the valley for years.
w mist pincer|The King’s Order|A captured letter orders Rolf to release a tenth of the reserve to relieve the famine. Down the margin runs a careful sum of what he could earn.
s clear fire|The Last Receipt|Fire sweeps the warehouse where the northern factors keep their receipts. Gill pulls one iron chest out of the smoke.
n rain rush|The Locksmith|Three locksmiths turn the chest away. A hungry child pushes the catch, and a year’s worth of unpaid bills slides onto the floor.
e rain hunt|A Cargo of Clay|Every ship sent to the king has carried barrels full of river clay under a thin layer of silver. Rolf means to be gone before anyone checks.
s snow ram|The Winter Store|The marshal has taken a monastery for his winter quarters. The brothers beg for bread at their own kitchen door.
w clear line|A New Mill|Gill finds a pair of sound old stones and spends the summer dressing them. We hear the first turn of the wheel over the northern drums.
n mist pincer|The First White Loaf|The first white loaf in years goes round the table in thin slices. Gill wraps two in a cloth for his sisters.

s rain rush|The Bread Fleet|Fishing boats take the mill’s flour north in exchange for prisoners. Each bears a black sheaf stitched upside down on a square of sail.
e clear hunt|A Shore Pilot|A freed sailor draws the coast on a table in spilled beer. His finger stops at a little cove too narrow for a merchant ship.
n clear ram|The Sisters|Gill’s sisters are still at the granaries. The elder sends a message in a length of knotted wool. Every knot means a ship still at anchor.
w rain fire|Nine Knots|Nine ships wait to load the grain. A tenth comes back downriver with orders to seize the ferry. Rolf’s fastest men have already made landfall.
s mist line|A Sail in Hiding|An empty ship drifts past the landing. Tucked beneath the boards is a sail carrying the private mark of Rolf’s own grain factor.
n snow pincer|A Factor’s Terms|The factor wants a hearing in Norwick and a small share of the silver. The king, he says, has opened the first barrel.
e clear hunt|The Clay Crown|A messenger displays a crown molded from river mud. The king of Norwick sends it to his marshal with orders to wear it home.
w mist rush|No Road North|Rolf’s creditors hold the mountain passes. His remaining ships lie beached in the cove. The only route left runs straight through Greyhaven.
n rain ram|Granary Keys|Gill’s sisters steal the keys while their guards argue about pay. In the night every door along the shore swings open.
s clear ring|The Returning Tide|A line of small craft stretches out of sight. The sisters come home steering a fishing boat so laden with barley that the gunwales kiss the water.

e clear fire|Field of Gold|The grain goes into the ground. The first shoots show green just as Rolf’s men appear beyond the orchard with bundles of dry brush.
w rain line|A Welcome Storm|The rain saves the new crop. Even the old miller dances in it, up to his ankles in the mud that will be bread.
s clear hunt|Gleaners|The sisters lead a band of gleaners into the fields. By the time the hunters find them, the sheaves have passed from hand to hand into town.
n snow rush|Last of the Salt Beef|Rolf’s camp runs out of meat. A northern scout trades his warm boots for a joint of beef, then asks if we need another pair of hands.
w clear pincer|The Common Oven|The bakehouse opens at dawn to all who will queue in peace. Men once in the marshal’s pay stand shoulder to shoulder with the millers.
s mist ram|The Black Banner|Rolf takes down the royal colors and flies the black sheaf alone. A boy on the bank asks which kingdom it stands for.
e rain fire|A Sister’s Dowry|Gill’s younger sister brings a bolt of fine sailcloth to her wedding. As sparks drift over the tables the guests stretch it over the feast.
n clear line|The Harvest Bell|Thomas’s daughter Joan climbs the belfry for a view of the harvest. North of the last standing field she sees a great gathering of men.
w clear hunt|A Sower’s Measure|The miller lays aside enough seed for three bad years. For the first time since Thomas took the watch, he has nowhere to put the rest.
n mist pincer|The King of Hunger|Rolf wears the clay crown. His followers bear empty bowls. Across the ford, the sisters stand beside a table laden with loaves for anyone who will leave him.
`,
  ),
  book(
    "The Long Bridge",
    "Joan",
    "Veyr",
    "Sir Bertram Crane",
    `
e clear line|Three Arches|Joan Holt inherits a crowded ferry and a plan for three stone arches. The king of Veyr sends his engineers to measure the site and his soldiers to prevent the work.
n rain hunt|A Length of String|The master mason stretches a cord across the river. At the far end a royal hunter cuts it. Neither man is willing to get his feet wet.
s mist rush|The Wool Road|Wool merchants from Avel pledge a penny a bale to finance the crossing. Veyr’s boat owners earn a penny a bale for every load kept off the road.
w clear fire|The Lime Pit|The first load of lime arrives under guard. Sir Bertram Crane, lord of the eastern quarries, claims every stone pulled from the hills.
n clear ram|A Question of Stone|The abbot offers the ruins of an old cloister. By midday the mason and sixteen brothers are carrying dressed blocks up the road.
e snow pincer|A Builder’s Mark|A cross cut into a foundation stone matches the old boundary mark in the river. Someone has tried to bridge the ford before.
w rain line|The Inquest|Joan’s masons uncover a pier buried in the western bank. The village court sends for a witness who can speak to its age.
s mist hunt|What the Oaks Tell|An old carpenter counts rings in a plank pulled from the pier. He reckons it was laid down before the first Holt ever stood watch.
n clear rush|The Water Bailiff|Bertram sends a bailiff to collect a hundred years of unpaid passage. The man looks at the unfinished pier and offers to come back in spring.
e rain ring|A Foot of Ground|The first new stones rise above the current. Bertram plants his banner on the far side and declares the river one foot narrower than it was.

w clear hunt|The Mason’s Child|The master mason’s daughter Linn draws the river from memory. Her father notices that she has left a fourth opening in the bridge.
s snow ram|Winter Weight|Ice jams against the new pier. The ferrymen work all night to clear it. At dawn the mason asks Linn to bring him her drawing.
e clear line|A Fourth Arch|The fourth opening will let the floodwater through. It will also lead onto a sliver of land held by Bertram’s wife in her own right.
n mist pincer|Lady Crane|Lady Ida comes to inspect her land. She steps off the ferry, walks its length in eight strides and asks to see the accounts.
s rain fire|A Penny a Bale|The merchant books record half the wool the ferrymen remember. Ida can name the man who collected the missing pennies. She married him.
e clear rush|The Quarry Boy|A boy from the quarry brings word that Bertram has dismissed the men. The road is full of masons looking for work.
w mist hunt|An Offer in Chalk|Joan wakes to find a day’s wages chalked on every gate in the parish. Underneath in smaller letters is an offer to work for bread.
n snow ram|The Guild Supper|The old cloister yard fills with trestle tables. By the end of supper the masons have formed a guild and elected Linn to keep their books.
s clear line|Long Summer|Two lines of workers meet halfway over the river on a platform of oak. One man puts down his hammer to shake his brother’s hand.
e rain pincer|The King’s Survey|Veyr sends a surveyor to set the border. He asks for the deepest part of the channel. Every pilot points to a different spot.

n clear rush|A Moving Border|The river changes course with every flood. The surveyor writes to his king that Avel gained three fields on Tuesday and lost two on Friday.
w mist hunt|The Hired Hand|Bertram hires a hundred men to dig a ditch across Ida’s meadow. If the current follows it, her land will fall on his side of the border.
s rain ram|After the Flood|The meadow is an island. In the middle stands Ida, holding a folded deed above her head. The surveyor offers her a place in his boat.
e clear fire|A Roof of Oak|The wooden frame over the new arch catches fire in the night. Linn smells pitch on the sleeve of a man begging to help.
n rain line|The Last Apprentice|The man is Bertram’s youngest son, sent to learn a trade instead of inheriting. His father has promised him the quarries if the bridge fails.
s mist pincer|A Public Trial|The guild hears his story by the landing. Bertram’s riders gather on both approaches, calling for their master’s son.
w clear hunt|A Year and a Day|The guild sentences him to replace every timber at his own expense and work under Linn until she is satisfied with the result.
e snow rush|A Carpenter’s Hands|At year’s end the young man has a scar on each palm and his first honest wage. Bertram refuses to let him cross the threshold.
n clear ram|An Unlikely Pair|Ida and the surveyor ride east with the guild accounts. Bertram’s son watches them go, then takes his place beside Linn on the scaffold.
w rain ring|The Main Span|The central arch stands without its frame for the first time. As the carpenters cheer, horns sound from all four corners of the parish.

s clear fire|The First Traveler|A goat walks across before anyone can stop her. The ferrymen agree she owes a penny and send the bill to the master mason.
n rain line|The Toll Chain|Bertram stretches a chain across the far approach. His own son stands at the other end with a copy of the old charter.
e clear hunt|A Lady’s Gift|Ida gives her island to the keepers of the ford. A hundred witnesses stamp the fresh earth of the roadway flat beneath their shoes.
w mist rush|The Returning Guild|Masons come back from distant sites to lay the last stones. Each brings one block marked with the name of the town that sent it.
s clear pincer|The First Caravan|Forty wagons pass in a single morning. At the end of the line a little boy leads a goat with a penny tied to her collar.
e rain ram|A Royal Exception|Veyr acknowledges the free crossing. Bertram claims that the decree covers only travelers on foot and seizes the second train of wool wagons.
n clear fire|The Wool Fire|Smoke from a hundred burning fleeces settles over the water. The merchants demand an accounting from every lord who took their money.
w snow line|Ice Beneath Stone|The fourth arch carries a winter flood without losing a single block. The old master lays his measuring cord in Linn’s hands.
s mist hunt|A Farewell Crossing|Joan takes the ferry with her son Simon. From the middle of the stream they can see riders gathering at both ends of the bridge.
e clear ram|The Quarry Lord|Stripped of his quarries, Bertram comes to collect a final toll. The masons line the parapet in their white aprons, each man facing his former lord.
`,
  ),
  book(
    "The Two Queens",
    "Simon",
    "Avel",
    "Lord Robert March",
    `
w rain hunt|The Queen’s Letters|Simon Holt takes office with two letters on the table. Each bears the seal of Avel. Each asks him to arrest the woman who wrote the other.
n mist line|An Empty Saddle|King Christopher has died without a son. His eldest daughter Eleanor holds the royal treasury. Her younger sister Rose holds the capital.
s clear rush|The Red Mantle|Rose sends Lord Robert March to claim the bridge. Eleanor sends the red mantle her father wore at his coronation, wrapped in a flour sack.
e snow ram|An Old Oven|The mantle still smells faintly of smoke. A baker finds his grandfather’s mark on the inner hem beside a line of small, careful stitches.
w clear pincer|The Lost Codicil|Inside the hem is a folded scrap in the old king’s hand. He asks that both daughters hear his last wishes in the town where he learned his trade.
n rain fire|The First Invitation|The abbey sends a letter to each sister. March burns the first within sight of the messenger and pockets the second.
s mist line|Two Processions|Eleanor travels with a train of clerks. Rose brings a choir and a company of mounted men. The ferrymen draw lots for their passengers.
w clear hunt|Royal Lodgings|The inn has one chamber fit for a queen. By dusk the keeper has divided it with a sheet and hung a mirror on either side.
e rain rush|Bread and Honey|The sisters meet over a breakfast of bread and honey. For a few minutes the only quarrel concerns who stole whose pony as a child.
w mist ring|The Stolen Mantle|The hall doors open to admit the witnesses. Outside, March’s men close every road. The red mantle is missing from its chest.

n clear line|A Second Search|Simon’s household turns out every cupboard. A page finds a length of red wool caught on the axle of the royal laundry cart.
e rain hunt|Wash Day|The washerwomen tip a basket onto the cobbles. Out tumbles the mantle, clean and empty. Someone opened the seam before it reached them.
s clear ram|The King’s Reader|An elderly reader remembers taking down the king’s last words. His copy lies in the royal records, behind a door sealed by March.
w snow pincer|A Winter Court|The sisters leave deputies in Greyhaven and return to their separate courts. Both ask the abbot to keep the other’s chair empty.
n rain rush|The Third Claim|March traces his descent to an elder brother of the late king. His clerks begin buying up family records in every parish along the river.
w clear fire|A Burnt Register|The parish chest at the far end of the bridge goes up in flames. A clerk brings us a blackened page with a single legible date.
s clear hunt|Six Months|The date puts the birth of March’s father six months before his parents’ wedding. In Avel that is enough to settle a crown.
e mist line|A Different Calendar|The abbey counts the year from spring. The royal court counts from midwinter. The clerk starts his sums again on a clean sheet.
w clear ram|The Unwanted Cousin|The sum comes out the same. Rose writes that Robert has placed his household at every door in the palace, including her own.
n snow pincer|The Kitchen Gate|A woman in a cook’s apron arrives with a royal ring tucked in her shoe. Eleanor offers her sister half the treasury and a very large horse.

e clear hunt|A Royal Escape|Rose rides the great horse through the kitchen gate while the cooks bang their pots. Every guard in the courtyard swears he heard nothing.
s mist rush|The Empty Throne|March names himself protector of the vacant throne. His first decree forbids the sisters from meeting anywhere in the kingdom.
w rain line|An Island Abroad|Linn unfolds Lady Ida’s old deed. The little island beneath the fourth arch belongs to the wardens of the ford. Avel has no writ there.
n clear fire|The Island Court|Two chairs and a long table go down to the island. The sisters meet in plain view of March’s furious bailiff.
s clear ram|A Shared Meal|The ferrymen serve pike. Rose objects to the bones. Eleanor takes her plate and picks them out as she did when they were little.
e snow pincer|The First Accord|Both women agree to honor the lost codicil if it can be found. Until then they will each lend the other half their household guard.
n mist hunt|A Keeper of Keys|The royal keeper of records arrives in a laundry cart. His wife has the keys. She refuses to send them until he writes home.
w clear rush|A Husband’s Letter|The keeper sends his wife a page of tender apology. Back come the keys, a pair of clean stockings and a map of the royal vault.
e rain line|The Vault Opens|A night porter lets the keeper into the records room. In place of the king’s will he finds a fresh order for scouring the old books.
s mist ring|The Scraper|A boy paid to scrape the parchment clean brings the sisters a whole skin. “The writing was too fine,” he says. “It seemed a shame.”

n clear ram|The Last Wish|Christopher left the choice between his daughters to a gathering of the shires. The last line asks them to hear even the smallest village.
w rain hunt|The Smallest Village|A settlement of three houses sends an old woman with a stool, a purse of hazelnuts and the right to choose a queen.
s clear pincer|The Gathering|Every boat brings new delegates. The island proves too small, so the ferrymen lash their craft together to make a floating court.
e mist fire|The Night Vote|Each delegate drops a stone into one of two covered pots. The tally runs past midnight. March sends fire down the eastern track.
w clear rush|A Single Stone|One stone separates the sisters. One delegate is still missing. The woman with the stool fell asleep waiting for the hearing to begin.
n snow line|The Last Speaker|She asks who will mend the washed-out road to her village. Rose offers money. Eleanor names the man who has already begun the work.
s rain hunt|A Queen Elected|Eleanor receives the crown. Rose is first to kneel, then first to ask the new queen for an office. She wants the royal roads.
e clear ram|A Price on the Road|March shuts the road home. Rose must open it before her sister can enter the capital. The first men to join her are masons from the bridge.
n mist pincer|The Two Banners|Simon’s daughter Anne carries the island’s seal to the queens. Their standards rise together for the first time on the far side of the ford.
w clear ring|The Protector|Robert March has proclaimed the election void. While the shires escort their queen home, his last companies close on the town that let them speak.
`,
  ),
  book(
    "The Grey Hounds",
    "Anne",
    "Norwick",
    "Captain Torsten Wolf",
    `
n clear rush|The Hounds Come Home|Anne Holt’s first visitors are twelve lean dogs with empty collars. Their masters follow at a run, shouting in the tongue of Norwick.
s snow hunt|A Hunter’s Badge|A little silver hound hangs from a dead man’s belt. The northern king gives these badges to soldiers he can no longer afford to keep.
e mist line|Soldiers for Hire|Captain Torsten Wolf offers the town his company for a year. His price is free lodging, free bread and the custody of every child old enough to ride.
w rain pincer|An Old Custom|In the north, says Torsten, noble children live with their neighbors to bind families in friendship. Anne asks how many of his neighbors have returned.
n clear ram|A Hostage Speaks|A young groom slips away from the northern camp. His name is Jon. He was seven when the captain took him. His youngest sister will be seven in spring.
s snow fire|Lamps in the Snow|Families hide their little ones in the ferry sheds. At night the fires on the landing make a bright path for Torsten’s men to follow.
w clear hunt|A Boy and His Dog|Jon whistles from the window. One of the hounds comes bounding up with a knot of blue ribbon tied to her collar.
e mist rush|The Blue Ribbon|His sister’s name is stitched into the ribbon. The hounds have been carrying word between the captive children for years.
n rain line|A Pack of Letters|The cook gives every dog a bone and a little strip of linen to carry home. By harvest the first replies are coming in.
s snow ring|The Winter Camp|Twelve messages name twelve different camps. Every one mentions the same winter gathering, to be held on the banks of our river.

w clear ram|King of the Hunt|The northern companies elect a captain each thaw. Until then Torsten speaks for them all. This year he means to make the title hereditary.
n snow pincer|The Red Sledge|Torsten’s only son arrives on a painted sledge. Little Erik is eight. He wants to know why the other children must sleep under guard.
e rain hunt|The Lesson|Jon tells Erik how boys are exchanged for silver. Erik goes straight to his father and asks how much Jon is worth.
s clear line|A Son’s Savings|A dog brings Jon a purse containing three pebbles and a bent coin. A scrap of paper asks him to wait until Erik has saved the rest.
n mist rush|A Better Bid|The ferrymen offer to carry every northern company across the river without charge in return for the children. Three captains agree.
w snow fire|A Broken Truce|The tents of the three captains burn in the night. Their followers gather at the western fields, unsure who gave the order.
s rain ram|The Witness|A little girl watched from beneath a cart as the fires began. She can name the rider who ordered them. Jon knows the voice before he sees her face.
e mist hunt|A Sister Grown|Jon’s sister Liv has lived with the Hounds since her seventh birthday. She knows where Torsten keeps the rolls of paid service.
w clear pincer|The Hidden Roll|Liv brings us a list of men whose contracts ended years ago. Torsten still draws pay for them from every lord who hires the company.
n snow line|The Reckoning|Twenty captains demand to see their accounts. Torsten calls for a reckoning at the first thaw and sends his own men to collect the witnesses.

s clear fire|The Kennel Master|Smoke pours from the old kennels. An elderly man leads out a string of hounds, each one carrying a bundle from the paymaster’s tent.
n mist rush|The Hundred Pennies|The rolls show a penny withheld from every hundred for the care of the hostages. The total would buy a manor for every child in camp.
w clear hunt|An Unpaid Nurse|The woman who fed the children comes forward. She has received two sacks of oats in eight years and would very much like to speak to the captain.
e rain ram|The Challenge|A rival captain calls Torsten to answer before the northern king. A royal herald arrives at the ford with a long ivory staff.
s mist pincer|A Staff in Pieces|The herald returns on foot. His staff is broken in three. Each piece bears a name. Torsten wants Liv, Jon and the old nurse.
n snow line|A Royal Command|Norwick sends its own household north of the ford. For one hopeful evening we expect the king to arrest Torsten.
w rain fire|The King’s Share|The royal treasurer arrives with empty wagons. One fifth of the children’s fund, he says, belongs to the crown by ancient right.
e clear rush|Three Wagons|The treasurer fills his first wagon with coin, his second with plate. When he asks for a third, the northern captains walk out.
s clear hunt|A New Election|The captains hold their own gathering on the island. Their choice to lead them is the one man in camp who always fed his charges. The kennel master.
w snow ring|The Hounds Divide|Half the company leaves with the dogs. The other half keeps the silver badges. In the dark both sides still answer to the same call.

n clear ram|Call of the Horn|Liv composes a new call, three clear notes the children know from an old counting song. At the first sounding six make it over the bridge.
e mist line|The Long Return|The children go home by twos and threes. Some have grown so tall their fathers look past them, searching for smaller faces.
w rain hunt|The Unclaimed|Four have no home left. The kennel master offers them a trade and a place at his table. One asks if she can have her own dog.
s snow rush|The Captain’s Child|Erik comes to the landing alone. He brings a heavy purse in payment for Jon. He has saved every penny for ten years.
n clear pincer|A Penny Returned|Jon takes one bent coin and gives Erik the rest. The young man offers to testify against his father before the northern court.
e rain fire|A House Divided|Torsten burns the painted sledge and disowns his son. The captains who stayed with him begin sending quiet messages to the island.
w clear line|Safe Conduct|The court grants Erik passage through Norwick. His escort will meet him at the ford if the river road remains open.
n snow hunt|The White Trail|Fresh tracks run alongside the road. Young Martin Holt follows them as far as the trees and finds a row of empty dog collars.
s clear ram|The Last Badge|The kennel master pins his own silver hound on Erik’s cloak. The young man crosses the river with his head high and a dozen dogs at his heels.
n mist pincer|The Wolf|The royal escort has Erik. Torsten still has a day to silence the town that heard his son speak. A hunting horn calls through the mist.
`,
  ),
  book(
    "The Coiners’ War",
    "Martin",
    "Veyr",
    "Lord Philip Gilt",
    `
e clear line|The Light Penny|On Martin Holt’s first market day a baker refuses a royal penny. Across the bridge the men of Veyr stir at the sound of their king’s name.
n rain rush|The King’s Face|The coin shows the eastern king with a fine straight nose. On his other coins it bends sharply to the left. The baker remembers the accident.
w mist hunt|A Merchant’s Ruin|A wool merchant opens his strongbox to find a thousand handsome straight noses. Every penny came from the royal mint at Harrow.
s clear pincer|The Master of Coin|Lord Philip Gilt sends a company to seize the merchant’s books. He accuses the bridge guild of clipping the edges from good silver.
e rain fire|The Money Table|The changers find their counting tables in splinters. In the ash beneath one stall lies a little bag of bright silver shavings.
n snow ram|A Bag of Evidence|Philip’s officers produce an identical bag at each of the other markets along the river. Every bag is tied with the same blue thread.
s clear hunt|The Dyer’s Daughter|A dyer recognizes the blue. His daughter carried a whole basket of that thread to the royal mint. Her wages came back in light pennies.
w mist line|The Weaver|The daughter is called Agnes. She puts two coins on a scale and balances the lighter one with three barley grains.
n clear rush|The Barley Test|Word spreads. From the coast to the mountains every stall keeps a little cup of grain. Philip forbids the sale of loose barley.
e rain ring|A Market in Silence|The changers shut their boxes and fold their awnings. The only sound in the square is the measured tread of the royal companies.

s clear ram|A Fair Exchange|The ferry takes eggs for passage. The miller takes labor for flour. At the abbey, the steward accepts a small, bad-tempered goose.
e snow hunt|The Christmas Goose|The abbot sends the goose to court in payment of his annual rent. A reply comes ordering the immediate delivery of its weight in silver.
w clear pincer|A Heavy Bird|The steward has kept a record of the bird’s weight. Its royal receipt adds four pounds. Agnes asks to see the scales used by the collectors.
n rain fire|The Brass Weights|The royal weights have fresh plugs of lead in their bases. Philip sends men to reclaim the set before the town court can examine it.
e mist line|A Goldsmith’s Eye|The guild goldsmith shows us a tiny rose stamped inside each plug. He cut that mark as a boy for a master still working at Harrow.
s snow rush|The Mint Road|Agnes takes a bundle of winter cloth to the mint. She comes home with a sore foot and a list of the men who work after dark.
n clear hunt|The Night Shift|By day Harrow strikes sound silver for the king’s household. After dark the same men turn out light pennies for the frontier.
w rain ram|A Second Die|One night worker offers to bring out the stamp that makes the false face. He asks for a house on the free bank for his wife and sons.
s mist pincer|A Family Arrives|The wife and boys come by ferry with their whole household on a handcart. Their father has been taken into the mint for questioning.
e clear line|The Potter’s Jug|The youngest child drops a jug on the cobbles. A little cylinder of engraved iron rolls out of the broken base.

n rain rush|A Face in Iron|The goldsmith presses the iron into warm wax. A straight royal nose rises from the red. The boys beg him to keep their father’s name out of it.
w clear fire|The Mint Burns|Fire takes the night workshop at Harrow. A prisoner escapes in the confusion and walks the river road toward Greyhaven with no shoes.
s clear hunt|A Pair of Shoes|The night worker reaches the ferry wearing a pair of women’s shoes. A laundress followed him for a mile to make him take them.
e mist ram|The Missing Silver|Each week a closed cart leaves the mint with the good silver left over from the light coins. Its destination is a royal hunting lodge.
n clear pincer|A Summer Hunt|The king visits the lodge and finds it empty. His hounds spend all afternoon scratching at the floor of the great hall.
w snow line|Under the Boards|Below the hall stand rows of iron boxes. The king opens one and finds a year’s pay for an army, neatly stacked in sacks bearing his own seal.
e rain fire|The King’s Reward|Veyr offers the finder of the second stamp a tenth of the hoard. By evening every ambitious officer in the eastern shires is marching here.
s mist rush|A Claim in Common|The guild submits a single claim in the name of every market on the river. The court asks for a list of the injured parties.
n clear hunt|Names by the Yard|Agnes stitches the rolls end to end. The list runs from the ferry steps to the old oven, then halfway back again.
w snow ring|The Master’s Reply|Philip denies the charge. He calls the night workers rebels and the list of market folk a roll of traitors against the crown.

s rain ram|A Coin for Witness|The king orders each claimant to bring one light penny to the hearing. The poorest villagers have long since spent their last.
e clear line|The Merchant’s Box|The wool merchant reopens his strongbox. A thousand worthless pennies pass into a thousand grateful hands.
w mist hunt|A Thousand Hands|The delegation walks to court in pairs. Philip’s soldiers pass them on the road, headed the other way.
n clear pincer|The Empty Market|Greyhaven’s square stands bare on market day. Every trader with a stake in the verdict has gone east. The baker’s daughter keeps the ovens hot.
s clear rush|The Royal Verdict|The eastern king declares the light penny unlawful and orders good silver paid out to the claimants. One name is missing from the decree.
e rain fire|A Man of Straw|Philip has put every box in the name of his groom, a man who died ten years ago. The treasurer demands a living owner before he can pay.
w clear line|The Groom’s Widow|A woman in patched linen steps through the doors of the treasury. As her husband’s sole heir she has a great many boxes to dispose of.
n snow ram|The Silver Road|Six heavily laden wagons leave Harrow under escort. Martin’s daughter Beatrice rides with the widow to count out each share.
s rain hunt|One Good Penny|The wool merchant buys a loaf with the first honest penny the baker has seen in years. The king’s nose bends beautifully to the left.
e clear pincer|The Price of Silver|Philip has spent his last fortune hiring the men who guard the mint. They come to reclaim the wagons before the widow can empty them.
`,
  ),
  book(
    "A City’s Ransom",
    "Beatrice",
    "Avel",
    "Sir Richard Fell",
    `
w clear line|The Wedding Road|Beatrice takes the watch in a summer of marriages. On the road to Avel a bridal party disappears between one milestone and the next.
s mist hunt|A White Glove|The ferry boy finds a glove with seed pearls sewn into the cuff. The bride’s mother recognizes the tiny place where she ran out of thread.
n rain rush|Twenty Horses|The horses come home in a string. A folded demand hangs from the first bridle. Sir Richard Fell wants Greyhaven to surrender its bridge.
e clear ram|The Red Tower|Fell commands a tower in the western hills where the king sends prisoners he would rather forget. At night a white cloth flies from the highest room.
w mist fire|A Mother’s Answer|The bride’s mother hangs her best sheet from the belfry. A line of white cloth soon stretches from the tower to the edge of the river.
s snow pincer|The Wedding Bells|A bell rings once for each missing traveler. On the twentieth stroke a reply comes faintly across the snow. There should have been twenty-one.
n clear hunt|One Man Short|The missing man is the bridegroom. His family insist he would never have left her. The bride’s brothers have stopped speaking to them.
w rain line|The Groom|A rider brings a young man bound at the wrists. The groom escaped to fetch help. His own village turned him in to spare their harvest.
s clear rush|Two Families|The men of both houses meet at the landing. For a terrible moment it seems they will settle their quarrel before Fell’s company reaches the bank.
w snow ring|The Bride’s Word|A scrap of a white dress arrives in a loaf. On it the bride has sewn a message in red thread. “Tell them to stop quarreling and come get us.”

e rain ram|The Rescue Party|Both fathers leave for the hills with a priest and a bag of coin. The priest comes back alone, his cassock torn to ribbons.
n mist hunt|A Higher Ransom|The king of Avel has ordered Fell to obtain the bridge at any price. He now holds twenty-two prisoners and wants the island as well.
s clear pincer|A Tale of Two Cooks|A kitchen boy escaped from the tower describes a cook who feeds the prisoners well and a cook who sells their meals. They are brothers.
w rain fire|A Hot Supper|The kinder brother sends down a tally of empty bowls. For three nights running he has served only nineteen. The others have been taken deeper into Avel.
s clear line|The Long Ride|Beatrice’s brother Peter rides after the missing three. He writes home from a town where nobody will say the name of the Red Tower aloud.
e snow rush|The Horse Fair|Peter recognizes a gray mare sold by one of Fell’s servants. Her new owner knows a yard where captives change hands alongside the horses.
w mist hunt|Three Faces|A painter from the fair sends three rough portraits. The groom identifies his father, his bride’s youngest brother and her little maid.
n clear ram|The Jailer’s Daughter|The woman in charge of the yard is Fell’s daughter Alice. She lets Peter speak to the three in private and begs him to take her along.
s rain pincer|A Closed Gate|Alice opens the yard for the captives. By the time Peter reaches the road with them, the royal watch has shut the gate behind her.
w snow line|Three Seats at Supper|The rescued return with a promise from Peter to go back for Alice. The groom asks him to keep that promise before returning for the bride.

n clear fire|The Burning Tower|A pillar of smoke rises from the western hills. No one sleeps that night. At dawn a white cloth appears at the top of the tower.
e mist rush|The Escape|The bride has led the prisoners out through the kitchens. The cloth is the cook’s apron, left behind to buy them time.
w clear hunt|A Forest Wedding|The groom reaches the fugitives with a priest. They marry beneath an oak with two exhausted cooks to stand witness. Then the horns sound again.
s rain ram|The Parting|The fugitives scatter through the hills. For weeks travelers arrive in Greyhaven wearing torn wedding finery and carrying the names of those still missing.
n clear pincer|The Roll of Guests|At last every name is crossed off except two. The newlyweds were seen riding west, away from home and toward the horse fair.
e snow line|An Unpaid Promise|Peter finds the couple living above a stable in the market town. They have spent their wedding silver buying a hearing for Alice.
w rain fire|A Daughter Judged|The court calls Alice a traitor for releasing the prisoners. Her father asks for a closed hearing. The stable yard fills with wedding guests.
s mist rush|Twenty Witnesses|One by one they speak of the years they spent in the Red Tower. The royal judge puts down his pen and asks for the king.
n clear hunt|An Unwelcome Guest|The king arrives expecting a daughter’s confession. Instead his own orders are read aloud in the crowded yard.
w snow ring|An Order Withdrawn|Avel’s king denies that he ever ordered prisoners taken. Fell sends the order itself to Greyhaven, carried on the point of his demand for silence.

s rain line|The Price of Peace|Beatrice receives an offer of safe passage for the whole party if the order disappears. The royal courier waits three days for an answer.
w clear ram|The Copyists|The courier returns to find the abbey school practicing its letters. Twenty children have each copied the royal order into a careful round hand.
e mist hunt|A Roadside Reading|A minstrel sets the order to a tune. By the end of summer every child in the western shires knows the words.
n clear pincer|Alice Goes Free|The king pardons Alice and recalls the lord of the Red Tower. Fell replies that he has served too faithfully to be discarded so cheaply.
s clear rush|The Homecoming|A boat arrives garlanded with river flowers. The bride steps ashore in her old patched gown and asks her mother if supper is ready.
w rain fire|The Wedding Feast|There are twenty extra places at the feast for children born since the bridal party went missing. The cooks quarrel joyfully over the gravy.
n clear line|A Tower Without Doors|The king’s men pull the doors off the Red Tower. The iron goes to a smith who promises to make a dinner bell for every former prisoner.
e snow hunt|The Last Invitation|One bell remains unclaimed. Peter ties it to a parcel for the cook who sold the prisoners’ meals and helped save their lives.
s rain ram|A Boy Named Hugh|Beatrice’s son Hugh grew up hearing the bells for the missing. Tonight every rescued household rings its own bell to call him to the ford.
w clear pincer|The Bride Thief|Fell has nowhere left to keep his prisoners. He means to take the whole town instead. On the bridge a woman in a white gown raises her hand in greeting.
`,
  ),
  book(
    "The Black Flood",
    "Hugh",
    "Norwick",
    "Lord Einar Frost",
    `
n rain rush|The Black Water|A wall of dark water comes down from the north the day Hugh takes his oath. A rider from Norwick follows it, asking how many houses are gone.
s rain line|Debris|A painted door washes up at the ferry. The woman who recognizes it says the nearest house of that color stands three valleys away.
w mist hunt|The Missing Lake|A shepherd comes over the pass with mud to his waist. The lake where he watered his flock as a boy is gone. In its bed stand the stumps of old trees.
e snow ram|A Northern Harbor|Lord Einar Frost has cut a shipping channel from the high lakes to the head of our river. The first trial took an entire hillside with it.
n rain fire|Green Wood|The survivors struggle to light fires with sodden branches. From upstream come men with dry wood and orders to silence them.
w mist pincer|An Honest Boatman|A northern pilot stays behind to search the banks for his little son. He knows the channel. He says there are six more lakes above us.
s clear line|The Dry Summer|For the first time in living memory the riverbed lies bare beneath the bridge. Einar is holding the water back until his fleet is ready.
n rain hunt|Footprints in Silt|The pilot finds small footprints beside the overturned shell of a boat. They lead to the high road where the northern baggage train passed.
e clear rush|A Lantern in Daylight|A small boy stands beside a northern cart, waving a green lantern in full sun. The pilot sprints for the orchard.
n snow ring|The Second Lake|Father and son reach the bank as the second flood rounds the bend. Men in northern colors run beside the water on every road.

w rain ram|A Split Pier|The bridge guild sounds the western pier. Each tap comes back hollow. At low water we can see daylight between two courses of stone.
s mist pincer|The Old Drawings|Linn’s drawings survive in a chest lined with waxed linen. Her great-granddaughter finds a spare roll tied into the cover.
n clear hunt|A Warning Long Kept|The roll shows how the old river ran before the mills came. In a year of great floods it spilled harmlessly into an empty valley.
e rain line|The New Valley|The empty valley is home to six villages. Their elders arrive with bread and salt and a single request. Let their children stay here through winter.
s clear rush|Half a Household|The children of six villages come to Greyhaven. The elders find a bed for every one. For weeks the streets echo with six different names for the same game.
n snow fire|The Third Lake|The flood freezes in the valley. Roofs stand above a sheet of white ice. Einar’s riders move among the chimneys looking for food.
w rain ram|The High Barn|At the uppermost farm a family has survived the winter in a hayloft. The old farmer asks whether his children have been good.
s mist hunt|A Letter from Home|The schoolmaster writes a letter for every child. A shepherd carries them into the hills in two great sacks that once held winter wool.
e clear pincer|A Northern Bargain|Norwick offers to spare the remaining lakes if its ships may pass without inspection. The pilot asks what cargo his lord fears we will find.
n snow line|The First Hull|A stranded ship breaks open in the ice. Beneath the torn planks lie church bells, brass pots and the silver cups of six drowned villages.

w rain fire|A Villager’s Cup|The old farmer knows every dent in one of the cups. He spends the evening holding it by the fire with his daughter asleep beside him.
n mist rush|The Searchers|Einar declares the ship the property of the northern crown. His search parties come for the cargo and the boy who saw it loaded.
s clear hunt|A Boy’s Evidence|The pilot’s son remembers the names painted on the sterns. The last vessel carried an iron chest from the northern admiralty.
e rain ram|The Fourth Lake|The next flood lifts the chest out of a broken hull and carries it onto the island. Inside lies a survey made before the first hillside fell.
n clear pincer|Six Circles|Each village appears on the survey inside a red circle. Alongside each circle is an estimate of the value of the goods that might be recovered.
w snow line|A Lord of Wrecks|Norwick grants Einar a share of every wreck on the river. The man who chooses when the lakes empty also chooses where his ships run aground.
s rain fire|A Journey North|The pilot takes the survey north. His son stays with Hugh’s household, keeping the green lantern lit in the window each night.
e mist rush|The Fifth Lake|The fifth flood arrives quietly in the dark. The boy wakes to the sound of a spoon turning in a bowl on the floor.
n clear hunt|The High Road|The elder children lead the little ones up the ridge by twos. In the morning their parents find them singing in the abandoned sheep pens.
w snow ring|The Long Winter|The water stays high for months. The boats carrying bread must pass Einar’s men twice a day. The ferrymen begin painting out their names.

s rain ram|A Flag of Truce|The pilot returns under a flag of truce with a judge from Norwick. Before the boat can land, Einar’s own men tear down the flag.
e clear line|The Judge’s Boots|The judge walks the drowned valley in borrowed boots. At the first ruined village she takes out a book. By the third she has filled it.
w mist hunt|A Changed Course|She declares the wrecks unlawful and orders the two remaining lakes restored to their old courses. Einar has already opened the sixth.
n rain pincer|The Sixth Lake|A great crack runs down the western pier. The last wagon rolls clear. In a roar of falling stone the smallest arch gives way.
s clear rush|The Far Side|Thirty villagers are stranded on the island. The pilot and his son take the green lantern down to the ferry together.
w rain fire|A Line of Lights|One by one green lights appear along the bank. A boat comes out of the rain, then another. All thirty reach home before the fires start.
n clear line|The Last Lake|The royal judge has secured the seventh lake. Norwick’s council strips Einar of his ships. His men leave their hulls to rot in the mud.
e snow hunt|A Winter Promise|Hugh’s daughter Isabel carves the names of the six villages on a stone for the missing arch. Beside the last she leaves room for a seventh.
s rain ram|Hands on the Rope|Families return to the valley with enough timber to raise the first roofs. Every cart crosses the gap by ferry. The old pilot takes the tiller.
n clear ring|The Wreck Lord|Einar’s last crew comes overland to reclaim the cargo. On the ridge, six little columns of cooking smoke rise against the sky.
`,
  ),
  book(
    "The Nameless Host",
    "Isabel",
    "Veyr",
    "Marshal Odo Carr",
    `
e clear hunt|A Plain Banner|Isabel Holt’s first alarm comes from a girl hanging out the wash. Through the sheets she sees a column of men carrying a banner as blank as the linen.
w mist line|No Man’s Colors|The prisoners give no names. Every coat has a row of little holes where a badge once hung. The first tracks lead back toward Veyr.
s rain rush|Seven Knots|One man has seven knots in his belt. A farrier who served the eastern king remembers a company that counted its victories that way.
n snow ram|An Old Campaign|The Seventh Company came home from the coast to find its estates given to younger sons. The king dismissed the men without a day’s pay.
e clear pincer|Land for Service|A scrap of a royal proclamation offers each veteran enough land for a farm. The boundaries are written on a second sheet, now missing.
s mist fire|A Mark on the Door|A little white mark appears on every third door along the ferry road. At dusk the unmarked houses are full of families asking for shelter.
w rain line|A Soldier’s Wife|A woman walks into the square leading two cows. She has come to settle on the land her husband earned. She shows us a map of the square.
n clear hunt|The Second Sheet|Her name is Joan. She carries the rest of the proclamation folded in her bodice. The eastern king has given his veterans the free bank.
e clear rush|Marshal Carr|Odo Carr has orders to put every veteran on his holding. Until the land is clear he has forbidden his men to wear their king’s colors.
s snow ring|The First Settlers|Women and children wait on the hill in canvas shelters. Below them their husbands gather to drive another set of families from their homes.

w clear ram|A Cow at the Door|Joan’s cows have taken a liking to the miller’s yard. The miller’s wife offers winter hay in return for a little cheese.
n rain pincer|The Missing Husband|Joan has written to her husband for two years without a reply. A wounded man from the Seventh finally brings back his belt.
e mist hunt|Eight Knots|The belt has one more knot than it should. Joan’s husband died in a campaign the king swore he never fought.
s clear line|The Captain’s Book|The wounded man remembers a captain who kept the names of all the dead. Carr sent him to a prison on the coast.
n clear rush|A Pilot’s Errand|The ferrymen’s guild has cousins in every harbor. Isabel sends out a description of the captain on the back of the summer tide tables.
w snow fire|The Women’s Camp|Fire catches a tent in the northern settlement. The first people to arrive with blankets are the wives of the men the veterans came to dispossess.
s rain ram|A Common Roof|Joan and the miller’s wife lay out bedrolls in the old cloister yard. The children ask why their fathers must stay outside.
e mist hunt|The Prison Ship|A message from the coast brings word of a prison hulk where a man with the captain’s scars teaches the guards to read.
w clear pincer|The First Lesson|The guards send a sample of their work. In a dozen different hands they have copied out the first page of the Seventh Company’s roll.
n snow line|A Dead Man’s Farm|The first six names belong to men buried on the coast. All six have received grants of land. Each deed names Carr as guardian of the estate.

e rain fire|The Burning Rolls|The marshal orders the prison ship emptied and its papers burned. The harbor pilots arrive in time to take the guards and their teacher ashore.
s mist rush|The Captain Returns|The old captain walks into Greyhaven with a young man on either side to steady him. His first question is for a woman who makes cheese.
n clear hunt|A Letter for Joan|He has carried her husband’s last letter for eleven years. In it the soldier describes the campaign and the beach where the eighth knot was tied.
w rain ram|The Eighth Campaign|Carr hired the company out to a coastal lord and pocketed the pay. The king calls the survivors deserters. The survivors call for their captain.
e clear pincer|The Roll Call|The captain stands on the broken pier and reads the roll aloud. With every answer from the far bank another man drops his plain banner.
n snow line|A Place to Stand|Those who leave the marshal need somewhere to go. The old farmer in the valley has six empty fields and a great deal of mud.
s rain fire|The Seventh Village|The first cottages rise on the high ground above the flood line. Isabel takes her unfinished stone to the settlers and asks for a name.
w mist rush|A Small Vote|A dozen grand names are proposed. The youngest child in the meeting asks if they can simply call it Home. The word goes onto the stone.
e clear hunt|A Name on the Map|The surveyor writes Home in careful letters. Carr declares the settlement a camp of deserters and marches down the river to cut it off.
n snow ring|All Seven Bells|The old villages ring together. Home has no bell yet, so the children stand on the hill and beat their spoons against their supper pots.

s rain ram|An Army of Clerks|The eastern crown sends twelve clerks to decide which men are alive. The captain insists they meet every widow before they open their books.
e clear line|The Widows’ Bench|Joan speaks first. When she rises her seat is taken at once. By sunset a line of women stretches back to the bridge.
w mist hunt|A King’s Apology|Veyr restores the names of the Seventh to its rolls. The promised pay will come when the debts of Marshal Carr are recovered.
n rain pincer|The Empty Coffers|Carr’s treasury contains a brass cup, a block of sealing wax and title to nearly half the land beneath Greyhaven.
s clear rush|A Paper Kingdom|The clerks cancel the grants held in dead men’s names. The marshal’s kingdom shrinks to the patch of earth where his tent stands.
w snow fire|A Fever Abroad|News of a great sickness reaches the river with the winter ships. Pilgrims turn back. Merchants leave their wares on the far bank.
e rain line|The Quiet Year|The market closes. By spring more names have been added to the chapel wall than the mason can carve. Even Carr’s camp keeps a day of silence.
n mist hunt|A Hand on the Bell|Isabel’s son Will takes the bell rope from a watchman too weak to stand. Across the river the last plain banners are moving again.
s clear ram|The Captain’s Coat|The old captain leaves his coat to Joan. Inside the lining she finds the badges of his company, each wrapped in paper with its owner’s name.
e snow pincer|The Nameless Host|Carr calls his followers to one last muster. On the opposite bank the men of Home wear their badges again. One by one they answer with their names.
`,
  ),
  book(
    "The Free Bank",
    "Will",
    "Avel",
    "Regent Walter Rook",
    `
w rain line|The Thirteenth Key|Will Holt inherits thirteen keys. Twelve open chests in the old watch room. The last opens a little iron box containing a red hand painted on a scrap of wool.
n clear rush|Five Men Again|Five riders from Avel cross the ford at dusk. One carries fire. The oldest tale in Greyhaven starts this way, and every child knows what comes next.
s mist hunt|A Council of Three|The crowns of Avel, Veyr and Norwick have met to settle the river border. No one thought to invite the people who live on it.
e snow ram|The Partition|Avel will take the bridge. Veyr will take the harbor. Norwick will take the high lakes. Greyhaven itself is to be divided down the middle of the market.
w clear pincer|The Regent|Walter Rook, regent for the boy king of Avel, arrives to put the settlement into effect. His first demand is for the keys of the watch.
n rain fire|The First Chest|Rowan’s chest holds a charter, a rusted buckle and a list of six households. Beside one name he has drawn a little bow.
e clear line|The Second Chest|Alys kept the names of everyone freed from the winter ferry. Their descendants still row these waters. By summer they have heard of the partition.
s snow hunt|Under Two Crowns|The regent’s clerks lay a rope along the proposed border. The rope passes through a cradle. Its owner asks which king will feed which half of the baby.
w rain rush|A Tally of Salt|Edwin’s chest contains a tax receipt signed by a child. The ink is faded, yet the seal still guarantees the market its freedom from royal collectors.
n clear ring|The Royal Nursery|A little silver hare lies in Maud’s chest. The young king of Avel still wears the same device. Rook orders every road closed to messengers.

e clear ram|The Baker’s Kin|The baker names every descent from King Christopher to the boy on the throne. At the end of the list is a name nobody in court has heard spoken freely.
w mist pincer|A Living Mother|The young king’s mother lives in a convent on the western road. The regent has told her son she chose never to see him again.
s rain hunt|Two White Loaves|Thomas left a measure for grain and the recipe for a loaf that keeps through winter. The baker sends two loaves to the convent.
n snow line|A Mother’s Reply|The empty basket returns with a folded note sewn into the handle. The queen asks to see her son on the free bank, where no lord can turn her away.
e clear rush|The Fourth Opening|Joan’s records tell how the island came into the keeping of the ford. The stone arch above it is gone. The deed remains sound.
w rain fire|The Old Precedent|Simon’s chest holds the minutes of a floating court. The ferrymen begin gathering boats while Rook sends his men to clear the landing.
s clear ram|The Hound’s Collar|Anne kept a dog collar lined with blue ribbon. A kennel keeper carries the little relic north to a family that still remembers the winter hostages.
n mist hunt|A Northern Friend|A northern lord sends his grandmother’s story and a pledge of safe passage. The regent now has one kingdom fewer behind him.
e clear pincer|The Light Coins|Martin’s chest is almost empty. The only coins inside are two pennies, one heavy and one light. Veyr’s goldsmiths know the tale.
w snow line|A Merchant’s Weight|The eastern guilds refuse to finance the partition. Their king asks for a year to consider. Rook sends every spare company toward the ford.

s rain fire|A White Dress|Beatrice’s chest holds a strip of wedding silk. A familiar song begins in the marketplace, the old song about the order the king never gave.
w clear rush|The Western Choir|The song travels west faster than any horse. The young king hears it from a kitchen window and asks why the regent forbids the final verse.
n mist hunt|The Green Lantern|Hugh’s lantern is dented but sound. On the crest above town a boy lights it for the seven villages. One by one their lamps reply.
e rain ram|His Father’s Name|In Isabel’s chest lies a single badge wrapped in paper. The name on it belongs to Will’s father. For a while the watch room is quiet.
s clear pincer|The Thirteenth Chest|The carpenters deliver a new chest for Will. A young apprentice asks whether the next warden might come from a family other than the Holts.
w snow line|The Question|The question passes from the workbench to the market. By winter every guild and every village has sent a speaker to the island.
n rain fire|The Free Charter|The speakers draw up a charter giving each household a voice in the choice of warden. At the bottom they leave space for the seals of three crowns.
e mist rush|A Dangerous Paper|Rook declares the charter an act of rebellion. Merely carrying it will cost a person their home. Every boat on the river takes a copy.
s clear hunt|The Queen’s Journey|The queen leaves her convent in a plain wool dress. The first people to recognize her are the women who wash the linen at the ferry.
w snow ring|The Boy King|Avel’s young king slips away from his tutors. Through a driving snow he follows a line of green lights leading down to Greyhaven.

n clear ram|An Embrace|The king steps onto the island. His mother sees him from the landing and walks into the water fully dressed to reach him.
e rain line|A Voice at Court|The king sits among the household speakers. He listens until his candle burns down, then asks what a warden earns for a year of standing watch.
w mist hunt|The First Seal|The northern envoy presses a white seal into the charter. In exchange Norwick asks only that the water run free from the high lakes to the sea.
s clear pincer|The Second Seal|Veyr’s envoy signs after the merchants secure the right to weigh their own coins. The boy turns to his mother. She gives him her ring.
n clear rush|The Third Seal|The king seals the charter in red. In the distance Rook’s horns are sounding. The regent claims the boy has acted under duress.
w rain fire|The Burning Road|All along the western road smoke rises behind the regent’s army. He has called in every debt the royal household owes him.
e clear line|A King Comes of Age|The young king rides out to his own companies. Half of them kneel. The rest close ranks around Walter Rook and cut off his road home.
s snow hunt|The Last Ferry|The queen and her son take the ferry back to the free bank. The pilot waits a moment longer for a young soldier who has thrown down Rook’s colors.
n rain ram|The Watch|The baker brings bread to the watch. The guilds bring tools, the pilots boats, the children clean water. The old hall fills until the doors must stay open.
w clear ring|The Last Toll|Walter Rook offers the whole valley to whoever brings him the keys. At the ford the bell sounds once for each of thirteen wardens. Then the waiting ends.
`,
  ),
];

const EPILOGUE =
  "At sunrise the regent’s banners lie in the ford. The first person across is a girl driving five sheep to market. Nobody asks her for a penny. Will lays the charter of the Free Bank in the thirteenth chest. Beside it the carpenter’s apprentice sets a plain wooden box with a slot in the lid. In the square, families are already lining up to choose their next warden.";

// A siege number always recreates the same encounter, including on a retry.
function randomFor(n) {
  let state = Math.imul(n, 0x9e3779b1) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const landmarks = {
  north: ["the ford", "the north road", "the far bank", "the northern rise"],
  east: ["the orchard", "the alders", "the eastern track", "the marsh path"],
  south: ["the ferry", "the landing", "the willow bend", "the reed beds"],
  west: ["the mill race", "the hayfield", "the west fields", "the old mill"],
};
// The witnesses and signals change with the generation.
const signals = [
  [
    "The sheep are running.",
    "Mara rings the chapel bell.",
    "Ulric’s red hand flies again.",
  ],
  [
    "Siv has seen their colors.",
    "The pilots signal with their oars.",
    "The white oar leads them.",
  ],
  [
    "A clerk has counted the banners.",
    "The salt road is full of riders.",
    "The last carts have cleared the road.",
  ],
  [
    "The baker sounds the alarm.",
    "Hounds are baying on the ridge.",
    "The earl has sent his own guard.",
  ],
  [
    "A miller comes running.",
    "The gleaners have seen more men.",
    "The black sheaf is flying.",
  ],
  [
    "A mason waves from the bank.",
    "The guild has sounded the alarm.",
    "The quarry men are shouting.",
  ],
  [
    "A rider brings word from court.",
    "March’s colors on the horizon!",
    "The royal choir has fallen silent.",
  ],
  [
    "The dogs have caught their scent.",
    "A hunting call. The pack is moving.",
    "Silver badges catch the light.",
  ],
  [
    "The changers bar their shutters.",
    "A courier from the mint brings word.",
    "More of the mint guard!",
  ],
  [
    "A white sheet flies on the hill.",
    "A rider has counted the standards.",
    "The bells for the missing ring out.",
  ],
  [
    "The pilots call from the river.",
    "A lantern swings on the far bank.",
    "Einar has sent his crew ashore.",
  ],
  [
    "The lookout sees a plain banner.",
    "A veteran recognizes their march.",
    "The marshal’s horn sounds again.",
  ],
  [
    "All seven bells are ringing.",
    "Rook has called up his reserves.",
    "The free bank still stands.",
  ],
];
const formations = {
  line: ["The levy", "New colors", "Footmen", "Fresh standards"],
  hunt: ["The huntsmen", "Bowmen", "Distant strings", "Royal archers"],
  fire: ["Lit torches", "Smoke rising", "Firebrands", "Burning pitch"],
  ram: ["Heavy foot", "The guard", "Men in mail", "Iron and oak"],
  rush: ["A sudden charge", "Running feet", "Raiders", "A headlong rush"],
};

function dispatch(n, phase, at, group, formation, boss, random) {
  const choose = (list) => list[Math.floor(random() * list.length)];
  const sides = [...new Set(group.map((spawn) => spawn.side))];
  const origin =
    sides.length === 4
      ? "every side"
      : sides.length === 1
        ? "the " + sides[0]
        : "the " + sides.slice(0, -1).join(", ") + " and " + sides.at(-1);
  const heading = choose(landmarks[group[0].side]);
  const title =
    boss ||
    (sides.length === 4
      ? ["Encircled", "Four horns", "The closing ring"][phase]
      : choose(formations[formation]) + " at " + heading);
  const company = signals[Math.floor((n - 1) / BOOK_LENGTH)];
  const report = boss
    ? "Their commander takes the field."
    : sides.length === 4
      ? company[phase]
      : choose([
          company[phase],
          "A rider brings word.",
          "A horn sounds across the water.",
          "A runner has made it through.",
          "The abbey has raised a flag.",
          "The watch calls from the ridge.",
          "The last wagon is clear.",
        ]);
  const count = group.length;
  const story =
    report +
    " " +
    [
      `${count} men approach from ${origin}.`,
      `${count} more coming from ${origin}.`,
      `Their last ${count} men press in from ${origin}.`,
    ][phase];
  return { at, title, story };
}

// Keep the first and last spawn at the ends of the phase. As the watch grows,
// give it companies to face together instead of sending soldiers one at a time.
function arrivals(n, count, span, formation, random) {
  // A handful of scouts should come through the trees as a group.
  // Keep the time between horns for tending fires and regrouping.
  if (n <= 6) return Array.from({ length: count }, (_, i) => i * 1.4);
  if (count < 4)
    return Array.from({ length: count }, (_, i) => (span * i) / (count - 1));
  const ranks =
    n <= 20 ? 2.5 : n <= 60 ? 5 : n <= 140 ? 9 : 12 + (n - 140) / 38;
  const groups = Math.max(2, Math.round(count / ranks));
  const length = formation === "rush" ? 1.5 : 2 + random();
  const times = [];
  for (let j = 0; j < groups; j++) {
    const size = Math.floor(((j + 1) * count) / groups) - times.length;
    const start = (j * (span - length)) / (groups - 1);
    for (let k = 0; k < size; k++)
      times.push(start + (length * k) / (size - 1));
  }
  return times;
}

function spawnPlan(n, { direction, pattern }, boss) {
  if (n === 1) {
    return {
      spawns: [-0.42, 0.38, -0.14, 0.12, 0.48].map((offset, i) => ({
        at: [0, 1.25, 2.5, 16, 20][i],
        kind: i === 4 ? "torch" : "raider",
        side: "north",
        offset,
      })),
      stages: [
        {
          at: 0,
          title: "The first crossing",
          story: "Three men are coming down the north road.",
        },
        {
          at: 16,
          title: "A spark in the dusk",
          story: "Two more from the north. The last man carries fire.",
        },
      ],
    };
  }
  const random = randomFor(n);
  const surge = boss ? 1.25 : n % 10 === 0 ? 1.12 : 0.88 + 0.21 * random();
  const size = 5 + Math.sqrt(n) * 2.25 + n * 0.21;
  const total = n <= 6 ? 4 + n : Math.min(200, Math.round(size * surge));
  const duration =
    n <= 6
      ? 30 + 8 * n
      : Math.min(260, Math.round((85 + 4.6 * Math.sqrt(n) + n / 22) * surge));
  const respite = n <= 6 ? 11 : n < 20 ? 15 : 20;
  const span = (duration - respite * 2) / 3;
  const front = SIDES.indexOf(direction);
  const flank = (front + (random() < 0.5 ? 1 : 3)) % 4;
  const sides = [
    direction,
    SIDES[flank],
    SIDES[(front + 2) % 4],
    SIDES[(flank + 2) % 4],
  ];
  const spawns = [],
    stages = [];
  for (let phase = 0; phase < 3; phase++) {
    const at = Math.round(phase * (span + respite));
    const count =
      phase === 2
        ? total - spawns.length
        : Math.max(2, Math.floor(total * (phase ? 0.33 : 0.27)));
    const leader = phase === 2 ? boss : null;
    const order = ORDERS[pattern][phase];
    const formation =
      (order === "hunt" && n < 7) || (order === "ram" && n < 13)
        ? "line"
        : order;
    const times = arrivals(
      n,
      count,
      phase === 2 ? duration - at : span,
      formation,
      random,
    );
    const group = [];
    for (let i = 0; i < count; i++) {
      const side =
        pattern === "ring"
          ? sides[(i + phase) % 4]
          : pattern === "pincer"
            ? sides[phase === 2 ? i % 2 : phase]
            : phase && n > 15 && i % 3 === 1
              ? sides[n > 80 ? phase : 1]
              : direction;
      const roll = random();
      let kind = "raider";
      if (leader && i === Math.floor(count * 0.4)) kind = "chief";
      else if (formation === "fire" && i % 3 === 0) kind = "torch";
      else if (formation === "hunt" && i % 3 === 0) kind = "hunter";
      else if (formation === "ram" && i % 5 === 0) kind = "brute";
      else if (n >= 13 && roll < 0.09) kind = "brute";
      else if (n >= 7 && roll < 0.21) kind = "hunter";
      else if (roll > 0.82) kind = "torch";
      const scatter =
        formation === "ram" ? 0.27 : formation === "hunt" ? 0.96 : 0.72;
      const offset = Number(((2 * random() - 1) * scatter).toFixed(3));
      group.push({
        at: Number((at + times[i]).toFixed(2)),
        kind,
        side,
        offset,
      });
    }
    const stage = dispatch(n, phase, at, group, formation, leader, random);
    if (stages.some((previous) => previous.title === stage.title)) {
      stage.title = phase === 1 ? "The second horn" : "The final push";
    }
    stages.push(stage);
    spawns.push(...group);
  }
  return { spawns, stages };
}

export function siegeFor(n) {
  if (!Number.isInteger(n) || n < 1 || n > SIEGES)
    throw new RangeError("Unknown siege");
  const index = Math.floor((n - 1) / BOOK_LENGTH);
  const volume = books[index];
  const page = volume.pages[(n - 1) % BOOK_LENGTH];
  const { direction, weather, title, story } = page;
  const { chapter, warden, rival } = volume;
  const boss = n % BOOK_LENGTH === 0 ? volume.boss : null;
  const bonus = Math.floor(n / 3) + (boss ? 40 : n % 10 === 0 ? 15 : 0);
  return {
    n,
    book: index + 1,
    chapter,
    title,
    story,
    boss,
    year: 1110 + Math.floor((n - 1) / 2),
    warden,
    rival,
    weather,
    direction,
    ...spawnPlan(n, page, boss),
    ...(n === SIEGES ? { epilogue: EPILOGUE } : {}),
    reward: {
      gold: 65 + bonus,
      wood: 40 + bonus,
      stone: 10 + bonus,
      food: 15 + bonus,
    },
  };
}
