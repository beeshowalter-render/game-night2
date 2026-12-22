// Edit freely. Suffix words start with "-" and stick to the word before them.
const w = s => s.trim().split(/\s+/);

exports.glue = w(`the the the a a an and and but or if of of to to in in on with with for from at by not no yes
is is are was be am do did can can't will won't my my your your our their his her it it I I you you we they me him
this that so very too more all some every because when never always please under over into about -s -s -s -s -ed -ed -ing -ing -ly -er -y`);

exports.spice = w(`soup pickle goose uncle lawyer dentist moon butter sock bucket ghost wizard elbow raccoon trombone
mayor sandwich moustache volcano grandma toaster lizard blanket pirate yogurt carpet potato basement robot knee bus
cheese tornado baby horse pants gravel lasagna haircut taxi spoon swamp hammer balloon turkey cousin banana ladder
shrimp castle jacket wife husband boss neighbor money secret problem smell party nap apology disaster feeling mouth
face foot hand brain bone bath door window car boat house office night morning birthday funeral wedding holiday
internet password email meeting fire water ice milk egg bread bean onion meat sauce candy cake
eat drink lick throw hide steal borrow marry yell whisper dance sing cry run crawl fall fly swim wiggle squeeze kick
hug kiss sniff touch push pull drop break fix buy sell lose find want need love hate fear forget remember know think
say tell ask call wait leave stop start make take give put go come see hear feel sleep wake explode melt sweat apologize
wet dry hot cold big small tiny huge old new loud quiet soft hard sticky greasy crunchy hairy fancy cheap illegal
suspicious sad happy angry nervous tired hungry confused beautiful ugly wrong perfect haunted naked sweaty famous
lonely bad good strange fresh rotten slow fast round long
one two seven hundred million again forever quickly tomorrow yesterday inside outside alone together maybe
dog cat bird fish bee snake cow pig chicken monkey bear
nobody everybody somebody nothing something everything here there where what who why how
hello goodbye thank sorry oops wow help`);

exports.specials = w(`gravy moist waffle bonk pantry casserole noodle garnish leftovers crumbs dollop simmer spatula
gristle marinate buffet nugget goblet turnip meatball fridge blender ketchup dumpling pudding`);

exports.orders = [
  "Explain to your landlord why there is a horse in the bathtub.",
  "Write the worst possible first line of a wedding toast.",
  "Tell a child where the class hamster went.",
  "Leave a one-star review of the ocean.",
  "Invent a warning label for a trampoline.",
  "Call in sick to work with a very specific excuse.",
  "Describe a smell in the elevator, politely.",
  "Convince a goose to leave the building.",
  "Write a fortune cookie that ruins dinner.",
  "Break up with your gym.",
  "Give a weather forecast nobody wants to hear.",
  "Announce that the office fridge has become a crisis.",
  "Sell a haunted couch online.",
  "Describe pizza to a medieval knight.",
  "Text your boss something you meant for your mom.",
  "Write a motivational poster for raccoons.",
  "Explain a very bad tattoo.",
  "Tell the pilot something the pilot should know.",
  "Give the dog's side of the story.",
  "Order a coffee in the most alarming way.",
  "Write a dating profile for a swamp.",
  "Confess to a small crime at a farmers market.",
  "Describe your haircut to the police.",
  "Give terrible advice for a first date.",
  "Explain the internet to a ghost.",
  "Write the last line of a very strange novel.",
  "Apologize for what happened at the potluck.",
  "Name a perfume and say what it smells like.",
  "Tell your neighbors why you own forty ladders.",
  "Pitch a new holiday.",
  "Describe a sneeze as if it were a historic battle.",
  "Leave a note for whoever keeps taking your lunch.",
  "Announce the winner of an ugly vegetable contest.",
  "Explain why you were asked to leave the aquarium.",
  "Write a lullaby title that keeps babies awake.",
  "Tell the dentist the truth about flossing.",
  "Describe camping to someone you want to scare off.",
  "Give a museum tour of your kitchen drawer.",
  "Write a slogan for a restaurant that only serves soup in shoes.",
  "Reassure passengers on a boat that is clearly sinking.",
  "Explain a mysterious stain.",
  "Welcome aliens to your town.",
  "Ask to borrow money from a wizard.",
  "Describe Monday using only regret.",
  "Say what the baby was thinking the whole time.",
  "Give your eulogy for a broken umbrella.",
  "Explain your invention to unimpressed investors.",
  "Turn down a marriage proposal at a bowling alley.",
  "Write the sign on a door nobody should open.",
  "Say something wise that is not wise at all."
];
