export type Line = { who: "BREEDS" | "MR. RACCOON"; text: string };

export const INTRO = [
  "In the town of Plato, where mysteries never seem to end and secrets are always lurking around the corner, there is one name everyone knows.",
  "Detective Rose.",
  "The finest detective Plato has ever seen. From impossible disappearances to bizarre incidents that leave everyone scratching their heads, Rose has solved cases that nobody else dared to touch.",
  "Her reputation grew, and soon enough, everyone in Plato wanted her help.",
  "People started flooding her office with cases. Missing persons, suspicious letters, mysterious incidents, strange occurrences… her desk was practically buried under an endless mountain of paperwork.",
  "Being the best detective in Plato certainly has its perks, but apparently it also means becoming everyone's personal problem solver.",
  "And now, with countless pending investigations and barely enough time to breathe, Rose has found herself in an unusual situation.",
  "She needs help.",
  "Not just anyone, though. She needs an acquaintance who can think critically, notice the smallest details and follow a trail without losing their mind.",
  "Because there's one particular case she hasn't been able to get around to.",
  "Three pieces of evidence have been hidden somewhere in her records, and finding them is the only way to uncover what this case is really about.",
  "Think you can help Plato's finest detective?",
];

export const ROSE_MESSAGE = [
  "Well, looks like I've finally got myself some assistance.",
  "Before we proceed, I need you to prove that you can investigate properly.",
  "I've left three pieces of evidence hidden within my records. Each one contains a number.",
  "Find all three, put the numbers together in the correct order, and you'll be able to open the confidential case file.",
  "And please, try not to make a mess of my office. It's already a disaster.",
];

export const CLUES = [
  { n: "01", title: "THE SUIT OF SECRETS", body: ["Four suits, countless games, but one carries a symbol often associated with love and affection.", "Find the game hidden behind that symbol. Rose's playing record holds the first two digits of the code.", "Can you crack it?"] },
  { n: "02", title: "A LITTLE DOWNTIME", body: ["After a long day of adventures, a pilot decided to call it a day, grab a drink and enjoy some well-deserved rest.", "Rose seems to have a soft spot for this particular moment, and you might find it somewhere in her sticker collection.", "The final digit is waiting to be uncovered.", "Can you find it?"] },
  { n: "03", title: "ROSE'S GENEROSITY", body: ["Rose was asked to give us 1 hint for the third digit, but she gave us 0… typical Rose, isn't it? 🤡", "Please figure out the code urself!"] },
];

export const CASE_FILE = [
  "Congratulations. You've managed to access the confidential records.",
  "The information inside this file concerns two rather unusual individuals.",
  "Their names are Breeds and Mr. Raccoon.",
  "Both are believed to be staying inside a mysterious GC, but reaching them won't be easy.",
  "The GC is protected by thirteen locked doors.",
  "Each door requires a specific key, and although all thirteen keys have been recovered, their order remains a mystery.",
  "Your task is to identify the correct key for each door.",
  "One door at a time.\nOne clue at a time.\nOne mystery at a time.",
  "Find the brothers. They have something important to tell you.",
];

export const KEYRING = [
  "Thirteen doors. Thirteen mysterious keys.",
  "But here's the catch: the keys aren't lying around here waiting to be found.",
  "Rose already has them.",
  "Each of the thirteen keys exists as a sticker in Rose's actual Plato inventory. Every sticker has its own serial number, and you'll need that number to unlock the corresponding door.",
  "Your task is to study the riddles below, identify which key each one describes, and then visit Rose's Plato inventory to find its sticker and serial number.",
];
export const HOW_TO = [
  "Read the riddle displayed on each door.",
  "Figure out which key the riddle is referring to.",
  "Visit Rose's Plato sticker inventory.",
  "Locate the matching key sticker.",
  "Check its serial number.",
  "Enter that number into the door's lock.",
];
export const KEYRING_END = ["Remember, the doors won't open in numerical order.", "Thirteen keys are waiting to be discovered. Good luck, investigator."];

export const DOORS: { title: string; riddle: string[] }[] = [
  { title: "THE GRINNING REMAINS", riddle: ["Some smile with joy, others hide their pain,", "But this one wears a grin that shall forever remain.", "No flesh, no lips, no warmth within,", "Find the keeper whose smile is carved in bone, with a ghastly grin."] },
  { title: "THE UNHOLY GRIP", riddle: ["Not every hand was made to hold,", "Some were shaped in flames of old.", "With sharpened fingers and a grip of fright,", "Find the claw that belongs to the realm beyond light."] },
  { title: "THE WINGED SHADOW", riddle: ["It follows no footsteps, yet travels with ease,", "It dances in darkness and moves with the breeze.", "Look for the creature that conquers the night,", "Whose wings turn the day into endless twilight."] },
  { title: "THE SCARLET WARNING", riddle: ["Before the disaster, there is always a sign,", "A whisper of danger, a warning in time.", "Not every red thing brings fortune or fame,", "Find the omen that carries this colour as its name."] },
  { title: "THE EIGHT-LEGGED WEAVER", riddle: ["A patient architect with no hands to build,", "Its intricate creations are silently filled.", "Eight little footsteps, a web spun with care,", "Find the creature that waits in its silken lair."] },
  { title: "THE LAST REMAINS", riddle: ["When the final breath has wandered away,", "What remains is what time cannot take away.", "No beating heart, no flesh to keep,", "Find the silent figure that never falls asleep."] },
  { title: "THE CRIMSON SEAL", riddle: ["A promise written in something that flows,", "A secret protected where darkness grows.", "It isn't a lock made of iron or stone,", "Find the one whose very name carries a crimson tone."] },
  { title: "THE TWISTED BINDING", riddle: ["Thirteen words could never undo what I bind,", "For my work is not done with thread of any kind.", "An ancient spell, a mysterious sign,", "Find the keeper that binds magic to its design."] },
  { title: "THE HARVEST OF SOULS", riddle: ["I do not sow seeds, yet I reap what grows,", "My curved edge decides where the final chapter goes.", "Farmers may know me, but fear knows me best,", "Find the instrument that gives no soul rest."] },
  { title: "THE FINAL ADDRESS", riddle: ["Some receive a home while others receive a name,", "Some hold memories, others hold no flame.", "Look where the departed are given their place,", "Find the marker that stands above their resting space."] },
  { title: "THE NIGHT'S PREDATOR", riddle: ["I arrive without invitation when daylight is gone,", "With leathered wings, I wander till dawn.", "Look beyond the fangs of beasts that roam,", "Find the little predator that calls darkness home."] },
  { title: "THE ROAD TO DAMNATION", riddle: ["Some paths lead to heaven, some paths lead astray,", "Some journeys are cursed before they begin their way.", "Where the damned are destined and redemption is blind,", "Find the key whose destination is written in its name."] },
  { title: "THE HEAVY VERDICT", riddle: ["Not every battle is fought with a blade,", "Some victories come from the weight that is laid.", "An ancient weapon, forged to crush and destroy,", "Find the iron instrument that leaves no room for joy."] },
];

export const DOOR_MESSAGES = [
  "The first seal has been broken. Twelve secrets remain.",
  "You're making progress. But the house has only begun to reveal itself.",
  "Something is moving behind these walls.",
  "Someone knows you're here. Keep going.",
  "Halfway through the shadows, but nowhere near the truth.",
  "The silence is getting louder.",
  "The brothers must be getting impatient.",
  "The walls are listening. Don't trust everything you find.",
  "Four doors remain. Your arrival is no longer a secret.",
  "The final stretch begins. Someone is waiting.",
  "Two doors. Two very unusual people.",
  "One last door separates you from the truth.",
  "Welcome, investigator. The brothers have been expecting you.",
];

export const HIDEOUT: Line[] = [
  { who: "BREEDS", text: "Well, look who finally made it. Took you long enough. We were beginning to think you'd get lost somewhere around door number seven." },
  { who: "MR. RACCOON", text: "You actually made it through all thirteen? Interesting. Either you're incredibly clever or you have absolutely nothing better to do." },
  { who: "BREEDS", text: "Anyway, we've got something important to tell you. But first, how do we know you're actually working for Rose?" },
  { who: "MR. RACCOON", text: "Exactly. For all we know, you could be some random con man pretending to be her assistant. We're not handing over our secrets to just anybody." },
  { who: "BREEDS", text: "Three questions. Get them right and we'll tell you what we've been planning. Get even one wrong…" },
  { who: "MR. RACCOON", text: "Well, let's just say you'll be taking the scenic route through all thirteen doors again. HAHAHA." },
];

export const QUIZ: { title: string; who: Line["who"]; q: string; options: [string, string, string, string] }[] = [
  { title: "A FAVOURITE SHADE", who: "BREEDS", q: "Let's start with something simple. Rose has a particular fondness for one colour. Which one is it?", options: ["Red", "Black", "Blue", "Purple"] },
  { title: "THE DETECTIVE'S TERRITORY", who: "MR. RACCOON", q: "Rose isn't just any ordinary player. She's a server leader too. But which server does she lead?", options: ["Arabic", "Spanish", "English", "Persian"] },
  { title: "THE MOST-PLAYED GAME", who: "BREEDS", q: "Last one. Every detective has a favourite way to spend their time. Which game has Rose played the most?", options: ["Ocho", "Pool", "Bingo", "Table Soccer"] },
];

export const DENIED: Line[] = [
  { who: "MR. RACCOON", text: "HAHAHA! We knew something was off about you." },
  { who: "BREEDS", text: "You're not getting past us that easily. Back to the beginning, stranger." },
];
export const TRUSTED: Line[] = [
  { who: "BREEDS", text: "Alright, alright. You've earned our trust." },
  { who: "MR. RACCOON", text: "Perhaps you really are Rose's person after all." },
];

export const REVEAL: Line[] = [
  { who: "BREEDS", text: "Now, here's the thing. We didn't bring you here to investigate a crime. We brought you here because there's someone we want to do something special for." },
  { who: "MR. RACCOON", text: "Detective Rose. The woman who somehow manages to keep this entire community entertained while drowning in an endless mountain of work." },
  { who: "BREEDS", text: "We've seen how much time and effort she puts into everything. Organising things, creating activities, coming up with ideas, helping people and making sure everyone has a good time." },
  { who: "MR. RACCOON", text: "And we figured someone who spends so much time making others happy deserves a little appreciation herself." },
  { who: "BREEDS", text: "So we came up with a plan. We wanted people from the community to help us do something for her." },
  { who: "MR. RACCOON", text: "That's why we needed you to find us. We wanted someone who could carry our little request back to Rose." },
  { who: "BREEDS", text: "We don't want you to solve another mystery. We want you to write something for her." },
  { who: "MR. RACCOON", text: "Something genuine. A thank-you, a memory, a compliment, or just something that'll put a smile on her face." },
  { who: "BREEDS", text: "And don't even think about copying some fancy paragraph from the internet. We want your own words." },
  { who: "MR. RACCOON", text: "Now go on. Make our favourite detective smile." },
];

export const LETTER_INTRO = [
  "You've come this far, and we've saved the most important task for last.",
  "We want you to leave something behind for Rose.",
  "It doesn't have to be a masterpiece. It doesn't have to be long. Just make sure it's yours.",
  "Tell her what you think of her. Thank her for something she's done. Share a memory, make her smile, or remind her that her efforts haven't gone unnoticed.",
  "Because sometimes, the people who make everyone else feel special deserve a little appreciation themselves.",
];

export const CLOSED: Line[] = [
  { who: "BREEDS", text: "Well, that was quite an adventure. Didn't expect you to make it all the way here, did you?" },
  { who: "MR. RACCOON", text: "Thanks for helping us with this little mission. We hope Rose likes what we've put together." },
  { who: "BREEDS", text: "She spends her days making others smile. Today, let's return the favour." },
  { who: "MR. RACCOON", text: "Until our next questionable adventure, investigator." },
];
