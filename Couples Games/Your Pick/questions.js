// ========== IMAGE POOLS ==========
const imagePools = {
vanilla: {
  expressions: [
    { src: "images/vanilla/expressions/soft-smile-female.jpeg", gender: "female", label: "{partner}'s soft warm smile" },
    { src: "images/vanilla/expressions/soft-smile-male.jpeg", gender: "male", label: "{partner}'s soft warm smile" },
    { src: "images/vanilla/expressions/playful-female.jpeg", gender: "female", label: "{partner}'s playful mischievous smile" },
    { src: "images/vanilla/expressions/playful-male.jpeg", gender: "male", label: "{partner}'s playful mischievous smile" },
    { src: "images/vanilla/expressions/morning-messy-female.jpeg", gender: "female", label: "{partner}'s sleepy messy-haired look" },
    { src: "images/vanilla/expressions/morning-messy-male.jpeg", gender: "male", label: "{partner}'s sleepy messy-haired look" },
    { src: "images/vanilla/expressions/morning-coffee-female.jpeg", gender: "female", label: "{partner}'s happy-to-see-you face" },
    { src: "images/vanilla/expressions/morning-coffee-male.jpeg", gender: "male", label: "{partner}'s happy-to-see-you face" },
    { src: "images/vanilla/expressions/morning-peaceful-female.jpeg", gender: "female", label: "{partner}'s peaceful look" },
    { src: "images/vanilla/expressions/morning-peaceful-male.jpeg", gender: "male", label: "{partner}'s peaceful look" },
    { src: "images/vanilla/expressions/flirty-female.jpeg", gender: "female", label: "{partner}'s slightly flirty glance" },
    { src: "images/vanilla/expressions/flirty-male.jpeg", gender: "male", label: "{partner}'s slightly flirty glance" }
  ],

  // Lighthearted, comedy & banter expressions (split from original `people`)
  goofy: [
    { src: "images/vanilla/goofy/laughing-female.jpeg", gender: "female", label: "{partner}'s big laughing face" },
    { src: "images/vanilla/goofy/laughing-male.jpeg", gender: "male", label: "{partner}'s big laughing face" },
    { src: "images/vanilla/goofy/silly-face-female.jpeg", gender: "female", label: "{partner}'s ridiculous silly face" },
    { src: "images/vanilla/goofy/silly-face-male.jpeg", gender: "male", label: "{partner}'s ridiculous silly face" },
    { src: "images/vanilla/goofy/surprised-face-female.jpeg", gender: "female", label: "{partner}'s over-the-top surprised face" },
    { src: "images/vanilla/goofy/surprised-face-male.jpeg", gender: "male", label: "{partner}'s over-the-top surprised face" },
    { src: "images/vanilla/goofy/dramatic-pose-female.jpeg", gender: "female", label: "{partner}'s dramatic pose" },
    { src: "images/vanilla/goofy/dramatic-pose-male.jpeg", gender: "male", label: "{partner}'s dramatic pose" },
    { src: "images/vanilla/goofy/peace-sign-female.jpeg", gender: "female", label: "{partner}'s cheesy peace-sign face" },
    { src: "images/vanilla/goofy/peace-sign-male.jpeg", gender: "male", label: "{partner}'s cheesy peace-sign face" }
  ],

  // Worn looks / outfits on a person
  outfits: [
    { src: "images/vanilla/outfits/silly-hat.jpeg", gender: "neutral", label: "{partner} wearing this ridiculous hat" },
    { src: "images/vanilla/outfits/socks.jpeg", gender: "neutral", label: "{partner} wearing these mismatched socks" },
    { src: "images/vanilla/outfits/rubber-gloves.jpeg", gender: "neutral", label: "{partner} wearing these rubber gloves" },
    { src: "images/vanilla/outfits/tie.jpeg", gender: "neutral", label: "{partner} wearing this necktie" },
    { src: "images/vanilla/outfits/smart-casual-female.jpeg", gender: "female", label: "{partner} in this smart casual look" },
    { src: "images/vanilla/outfits/smart-casual-male.jpeg", gender: "male", label: "{partner} in this smart casual look" },
    { src: "images/vanilla/outfits/dressy-female.jpeg", gender: "female", label: "{partner} in this slightly dressy outfit" },
    { src: "images/vanilla/outfits/dressy-male.jpeg", gender: "male", label: "{partner} in this slightly dressy outfit" },
    { src: "images/vanilla/outfits/cosy-sexy-female.jpeg", gender: "female", label: "{partner} in this cosy but sexy look" },
    { src: "images/vanilla/outfits/cosy-sexy-male.jpeg", gender: "male", label: "{partner} in this cosy but sexy look" },
    { src: "images/vanilla/outfits/hoodie-female.jpeg", gender: "female", label: "{partner} in this soft hoodie and shorts" },
    { src: "images/vanilla/outfits/hoodie-male.jpeg", gender: "male", label: "{partner} in this soft hoodie and shorts" },
    { src: "images/vanilla/outfits/unbuttoned-female.jpeg", gender: "female", label: "{partner} with this shirt slightly unbuttoned" },
    { src: "images/vanilla/outfits/unbuttoned-male.jpeg", gender: "male", label: "{partner} with this shirt slightly unbuttoned" }
  ],

  // Unworn clothes / items to suggest or put on
  wardrobe: [
    { src: "images/vanilla/wardrobe/soft-onesie.jpeg", gender: "neutral", label: "this soft onesie for {partner}" },
    { src: "images/vanilla/wardrobe/silly-hat.jpeg", gender: "neutral", label: "this ridiculous hat for {partner} to wear" },
    { src: "images/vanilla/wardrobe/socks.jpeg", gender: "neutral", label: "these mismatched socks for {partner}" },
    { src: "images/vanilla/wardrobe/rubber-gloves.jpeg", gender: "neutral", label: "these rubber gloves for {partner}" },
    { src: "images/vanilla/wardrobe/tie.jpeg", gender: "neutral", label: "this necktie for {partner}" },
    { src: "images/vanilla/wardrobe/cosy-sexy-female.jpeg", gender: "female", label: "a cosy-sexy look like this for {partner}" },
    { src: "images/vanilla/wardrobe/cosy-sexy-male.jpeg", gender: "male", label: "a cosy-sexy look like this for {partner}" },
    { src: "images/vanilla/wardrobe/hoodie-female.jpeg", gender: "female", label: "a soft hoodie and shorts like this for {partner}" },
    { src: "images/vanilla/wardrobe/hoodie-male.jpeg", gender: "male", label: "a soft hoodie and shorts like this for {partner}" }
  ],

  // Existing + 3 new food items
  food: [
    { src: "images/vanilla/food/coffee-cup.jpeg", gender: "neutral", label: "this cup of hot chocolate" },
    { src: "images/vanilla/food/takeaway.jpeg", gender: "neutral", label: "this takeaway" },
    { src: "images/vanilla/food/pizza-box.jpeg", gender: "neutral", label: "this pizza box" },
    { src: "images/vanilla/food/banana.jpeg", gender: "neutral", label: "this banana" },
    { src: "images/vanilla/food/cucumber.jpeg", gender: "neutral", label: "this cucumber" },
    { src: "images/vanilla/food/strawberries-cream.jpeg", gender: "neutral", label: "fresh strawberries and cream" },
    { src: "images/vanilla/food/croissants-jam.jpeg", gender: "neutral", label: "warm croissants and jam" },
    { src: "images/vanilla/food/chocolate-brownies.jpeg", gender: "neutral", label: "warm chocolate brownies" }
  ],

  // New vanilla body parts (paired by gender)
  bodyParts: [
    { src: "images/vanilla/bodyparts/forehead-female.jpeg", gender: "female", label: "{partner}'s forehead" },
    { src: "images/vanilla/bodyparts/forehead-male.jpeg", gender: "male", label: "{partner}'s forehead" },
    { src: "images/vanilla/bodyparts/cheek-female.jpeg", gender: "female", label: "{partner}'s cheek" },
    { src: "images/vanilla/bodyparts/cheek-male.jpeg", gender: "male", label: "{partner}'s cheek" },
    { src: "images/vanilla/bodyparts/lips-female.jpeg", gender: "female", label: "{partner}'s lips" },
    { src: "images/vanilla/bodyparts/lips-male.jpeg", gender: "male", label: "{partner}'s lips" },
    { src: "images/vanilla/bodyparts/hand-female.jpeg", gender: "female", label: "{partner}'s hand" },
    { src: "images/vanilla/bodyparts/hand-male.jpeg", gender: "male", label: "{partner}'s hand" },
    { src: "images/vanilla/bodyparts/collarbone-female.jpeg", gender: "female", label: "{partner}'s collarbone" },
    { src: "images/vanilla/bodyparts/collarbone-male.jpeg", gender: "male", label: "{partner}'s collarbone" },
    { src: "images/vanilla/bodyparts/nose-female.jpeg", gender: "female", label: "{partner}'s nose" },
    { src: "images/vanilla/bodyparts/nose-male.jpeg", gender: "male", label: "{partner}'s nose" }
  ],
  // Existing + 6 new atmospheric settings (no people)
  setting: [
    { src: "images/vanilla/setting/bath.jpeg", gender: "neutral", label: "a warm bath" },
    { src: "images/vanilla/setting/sunlit-bed.jpeg", gender: "neutral", label: "a sunlit bed with rumpled sheets" },
    { src: "images/vanilla/setting/cosy-sofa.jpeg", gender: "neutral", label: "a cosy sofa buried in blankets" },
    { src: "images/vanilla/setting/rainy-window.jpeg", gender: "neutral", label: "a quiet window seat while it rains outside" },
    { src: "images/vanilla/setting/candlelit-table.jpeg", gender: "neutral", label: "a candlelit table set for two" },
    { src: "images/vanilla/setting/starlit-garden.jpeg", gender: "neutral", label: "a quiet garden under fairy lights" },
    { src: "images/vanilla/setting/candlelit-bath.jpeg", gender: "neutral", label: "a warm, candlelit bubble bath" }
  ],

  props: [
    { src: "images/vanilla/props/handwritten-note.jpeg", gender: "neutral", label: "this handwritten note for {partner}" },
    { src: "images/vanilla/props/umbrella.jpeg", gender: "neutral", label: "this umbrella" },
    { src: "images/vanilla/props/pillow.jpeg", gender: "neutral", label: "this pillow" },
    { src: "images/vanilla/props/book.jpeg", gender: "neutral", label: "this book for {partner}" },
    { src: "images/vanilla/props/bath.jpeg", gender: "neutral", label: "this warm bath" },
    { src: "images/vanilla/props/rubber-duck.jpeg", gender: "neutral", label: "this rubber duck" },
    { src: "images/vanilla/props/giant-teddy.jpeg", gender: "neutral", label: "this giant teddy bear" },
    { src: "images/vanilla/props/whoopee-cushion.jpeg", gender: "neutral", label: "this whoopee cushion" },
    { src: "images/vanilla/props/remote-control.jpeg", gender: "neutral", label: "the TV remote" },
    { src: "images/vanilla/props/plant-pot.jpeg", gender: "neutral", label: "this slightly sad houseplant" },
    { src: "images/vanilla/props/spatula.jpeg", gender: "neutral", label: "this spatula" },
    { src: "images/vanilla/props/wooden-ruler.jpeg", gender: "neutral", label: "this wooden ruler" },
    { src: "images/vanilla/props/silly-straw.jpeg", gender: "neutral", label: "this silly straw" }
  ],

  activities: [
    { src: "images/vanilla/activities/cooking.jpeg", gender: "neutral", label: "cooking together with {partner}" },
    { src: "images/vanilla/activities/sofa-reading.jpeg", gender: "neutral", label: "reading on the sofa with {partner}" },
    { src: "images/vanilla/activities/slow-dancing.jpeg", gender: "neutral", label: "slow dancing in the living room with {partner}" },
    { src: "images/vanilla/activities/walking.jpeg", gender: "neutral", label: "going for a long walk with {partner}" },
    { src: "images/vanilla/activities/bath-together.jpeg", gender: "neutral", label: "having a bath together with {partner}" },
    { src: "images/vanilla/activities/paintballing.jpeg", gender: "neutral", label: "paintballing with {partner}" },
    { src: "images/vanilla/activities/couple-yoga.jpeg", gender: "neutral", label: "doing yoga together in underwear with {partner}" }, // consider moving to medium
    { src: "images/vanilla/activities/Making-out-in-bed.jpeg", gender: "neutral", label: "making out in bed with {partner}" }, // consider moving to medium
    { src: "images/vanilla/activities/breakfast-bed.jpeg", gender: "neutral", label: "breakfast in bed with {partner}" },
    { src: "images/vanilla/activities/Standing-make-out-session.jpeg", gender: "neutral", label: "having a long make-out session with {partner}" }, // consider moving to medium
    { src: "images/vanilla/activities/running.jpeg", gender: "neutral", label: "running together with {partner}" },
    { src: "images/vanilla/activities/massage.jpeg", gender: "neutral", label: "giving {partner} a long massage" },
    { src: "images/vanilla/activities/on-the-sofa.jpeg", gender: "neutral", label: "chilling on the sofa with {partner}" },
    { src: "images/vanilla/activities/couple-paddleboarding.jpeg", gender: "neutral", label: "paddleboarding together in the sea with {partner}" },
    { src: "images/vanilla/activities/groping.jpeg", gender: "neutral", label: "touching each other on the sofa with {partner}" } // consider moving to medium
  ]
},

  medium: {

    // Sensual & alluring expressions (new additions to replace body parts moved out of `people`)
  expressions: [
    { src: "images/medium/people/sultry-gaze-female.jpeg", gender: "female", label: "{partner}'s slow, lingering gaze" },
    { src: "images/medium/people/sultry-gaze-male.jpeg", gender: "male", label: "{partner}'s slow, lingering gaze" },
    { src: "images/medium/people/lip-bite-female.jpeg", gender: "female", label: "{partner} biting their lip" },
    { src: "images/medium/people/lip-bite-male.jpeg", gender: "male", label: "{partner} biting their lip" },
    { src: "images/medium/people/bedroom-eyes-female.jpeg", gender: "female", label: "{partner}'s half-lidded glance" },
    { src: "images/medium/people/bedroom-eyes-male.jpeg", gender: "male", label: "{partner}'s half-lidded glance" },
    { src: "images/medium/people/smirk-female.jpeg", gender: "female", label: "{partner}'s knowing smirk" },
    { src: "images/medium/people/smirk-male.jpeg", gender: "male", label: "{partner}'s knowing smirk" }
  ],

  // Playful, cheeky & comedy looks
  goofy: [
    { src: "images/medium/people/hairy-male.jpeg", gender: "male", label: "this wonderfully hairy look" },
    { src: "images/medium/people/hairy-female.jpeg", gender: "female", label: "this wonderfully hairy look" },
    { src: "images/medium/outfits/y-fronts-male.jpeg", gender: "male", label: "{partner} in budgie smugglers" },
    { src: "images/medium/outfits/man-wearing-mankini.jpeg", gender: "male", label: "{partner} in a bold mankini" },
    { src: "images/medium/outfits/man-wearing-yfronts.jpeg", gender: "male", label: "{partner} in classic y-fronts" }
  ],

  // Existing + new sensual body parts
  bodyParts: [
    { src: "images/medium/people/neck-kiss-female.jpeg", gender: "female", label: "{partner}'s soft neck" },
    { src: "images/medium/people/neck-kiss-male.jpeg", gender: "male", label: "{partner}'s soft neck" },
    { src: "images/medium/people/lower-back-female.jpeg", gender: "female", label: "{partner}'s lower back" },
    { src: "images/medium/people/lower-back-male.jpeg", gender: "male", label: "{partner}'s lower back" },
    { src: "images/medium/body-parts/collarbone-female.jpeg", gender: "female", label: "{partner}'s collarbone" },
    { src: "images/medium/body-parts/collarbone-male.jpeg", gender: "male", label: "{partner}'s collarbone" },
    { src: "images/medium/body-parts/waist-female.jpeg", gender: "female", label: "{partner}'s waist" },
    { src: "images/medium/body-parts/waist-male.jpeg", gender: "male", label: "{partner}'s waist" },
    { src: "images/medium/body-parts/ear-jawline-female.jpeg", gender: "female", label: "{partner}'s ear and jawline" },
    { src: "images/medium/body-parts/ear-jawline-male.jpeg", gender: "male", label: "{partner}'s ear and jawline" },
    { src: "images/medium/body-parts/inner-wrist-female.jpeg", gender: "female", label: "{partner}'s wrist and pulse point" },
    { src: "images/medium/body-parts/inner-wrist-male.jpeg", gender: "male", label: "{partner}'s wrist and pulse point" },
    { src: "images/medium/people/nude-female-back.jpeg", gender: "female", label: "my behind" },
    { src: "images/medium/people/nude-male-back.jpeg", gender: "male", label: "my behind" },
    { src: "images/medium/people/hairy-male.jpeg", gender: "male", label: "this hairy man" },
    { src: "images/medium/people/hairy-female.jpeg", gender: "female", label: "this hairy woman" }
  ],
    
  // Worn sensual & playful outfits
  outfits: [
    { src: "images/medium/outfits/lingerie-female.jpeg", gender: "female", label: "{partner} in lace lingerie" },
    { src: "images/medium/outfits/yoga-female.jpeg", gender: "female", label: "{partner} in a fitted yoga outfit" },
    { src: "images/medium/outfits/yoga-male.jpeg", gender: "male", label: "{partner} in fitted athletic wear" },
    { src: "images/medium/outfits/babydoll-female.jpeg", gender: "female", label: "{partner} in a silk babydoll" },
    { src: "images/medium/outfits/man-wearing-lingerie.jpeg", gender: "male", label: "{partner} in bold lingerie" },
    { src: "images/medium/outfits/hairy-woman-in-lingerie.jpeg", gender: "female", label: "{partner} in lingerie and full confidence" },
    { src: "images/medium/outfits/silk-robe-female.jpeg", gender: "female", label: "{partner} in a loose silk robe" },
    { src: "images/medium/outfits/man-wearing-mankini.jpeg", gender: "male", label: "me wearing a mankini" },
    { src: "images/medium/outfits/woman-wearing-nothing.jpeg", gender: "female", label: "me wearing nothing" },
    { src: "images/medium/outfits/man-wearing-nothing.jpeg", gender: "male", label: "me wearing nothing" },
    { src: "images/medium/outfits/hairy-woman-in-lingerie.jpeg", gender: "female", label: "{partner} in lingerie and full confidence" },
    { src: "images/medium/outfits/open-shirt-male.jpeg", gender: "male", label: "{partner} in an open-collared linen shirt" }
  ],

  // Unworn garments & accessories to put on
  wardrobe: [
    { src: "images/medium/objects/lingerie.jpeg", gender: "female", label: "this delicate lingerie set for {partner}" },
    { src: "images/medium/objects/necklace.jpeg", gender: "female", label: "this delicate necklace for {partner}" },
    { src: "images/medium/wardrobe/silk-robe.jpeg", gender: "neutral", label: "a draped silk robe for {partner}" },
    { src: "images/medium/wardrobe/boxer-briefs.jpeg", gender: "male", label: "fitted satin boxers for {partner}" },
    { src: "images/medium/wardrobe/strappy-heels.jpeg", gender: "female", label: "a pair of strappy heels for {partner}" }
  ],
  
  // Existing + new sensual food & drink
  food: [
    { src: "images/medium/objects/chocolate.jpeg", gender: "neutral", label: "this box of dark chocolates" },
    { src: "images/medium/objects/ice-cubes.jpeg", gender: "neutral", label: "these melting ice cubes" },
    { src: "images/medium/food/red-wine.jpeg", gender: "neutral", label: "two glasses of deep red wine" },
    { src: "images/medium/food/drizzled-honey.jpeg", gender: "neutral", label: "a jar of warm honey" },
    { src: "images/medium/food/chocolate-strawberries.jpeg", gender: "neutral", label: "chocolate-dipped strawberries" },
    { src: "images/medium/food/whipped-cream.jpeg", gender: "neutral", label: "a bowl of fresh whipped cream" }
  ],

  // New sensual atmospheric settings (no people)
  setting: [
    { src: "images/medium/setting/dim-bedroom.jpeg", gender: "neutral", label: "a dimly lit bedroom with silk sheets" },
    { src: "images/medium/setting/steamy-shower.jpeg", gender: "neutral", label: "a warm, glass-walled steamy shower" },
    { src: "images/medium/setting/hotel-balcony.jpeg", gender: "neutral", label: "a private hotel balcony at night" },
    { src: "images/medium/setting/fireplace-rug.jpeg", gender: "neutral", label: "a soft rug in front of a glowing fire" },
    { src: "images/medium/setting/backseat-night.jpeg", gender: "neutral", label: "the backseat of a parked car at dusk" },
    { src: "images/medium/setting/hot-tub-stars.jpeg", gender: "neutral", label: "a bubbling hot tub under the stars" }
  ],

  // Existing sensory props
  props: [
    { src: "images/medium/objects/silk-blindfold.jpeg", gender: "neutral", label: "this silk blindfold" },
    { src: "images/medium/objects/perfume.jpeg", gender: "neutral", label: "this favourite perfume" },
    { src: "images/medium/objects/satin-ribbon.jpeg", gender: "neutral", label: "this satin ribbon" },
    { src: "images/medium/objects/dice.jpeg", gender: "neutral", label: "these playful dice" },
    { src: "images/medium/objects/rose-petals.jpeg", gender: "neutral", label: "these scattered rose petals" },
    { src: "images/medium/objects/candlelight.jpeg", gender: "neutral", label: "this flickering candle" },
    { src: "images/medium/objects/feather.jpeg", gender: "neutral", label: "this soft feather" },
    { src: "images/medium/objects/handcuffs.jpeg", gender: "neutral", label: "these playful restraints" }
  ],

  activities: [
    { src: "images/medium/activities/kissing-neck.jpeg", gender: "neutral", label: "kissing your neck" },
    { src: "images/medium/activities/running-naked.jpeg", gender: "neutral", label: "running naked on a beach" },
    { src: "images/medium/activities/pressed-against-wall.jpeg", gender: "neutral", label: "being pressed against the wall" },
    { src: "images/medium/activities/slow-undressing.jpeg", gender: "neutral", label: "slow undressing" },
    { src: "images/medium/activities/shower-together.jpeg", gender: "neutral", label: "in the shower together" },
    { src: "images/medium/activities/car-kiss.jpeg", gender: "neutral", label: "kissing in the car" },
    { src: "images/medium/activities/parked-car-touch.jpeg", gender: "neutral", label: "touching in a parked car" },
    { src: "images/medium/activities/shop-aisle.jpeg", gender: "neutral", label: "a quick touch while shopping" },
    { src: "images/medium/activities/cinema-kiss.jpeg", gender: "neutral", label: "a secret kiss in the cinema" },
    { src: "images/medium/activities/alley-kiss.jpeg", gender: "neutral", label: "a secret kiss down an alley" },
    { src: "images/medium/activities/beach-blanket.jpeg", gender: "neutral", label: "touching under a beach blanket" },
    { src: "images/medium/activities/forest-path.jpeg", gender: "neutral", label: "kissing on a quiet forest path" },
    { src: "images/medium/activities/garden-night.jpeg", gender: "neutral", label: "kissing in the garden after dark" },
    { src: "images/medium/activities/public-dare.jpeg", gender: "neutral", label: "a daring touch in a public place" },
    { src: "images/medium/activities/shaving-pubes.jpeg", gender: "neutral", label: "shaving each others' pubes" },

]
  },

  spicy: {
    people: [
    { src: "images/spicy/people/spread-legs-female.jpeg", gender: "female", label: "my open legs" },
    { src: "images/spicy/people/rock-hard-penis.jpeg", gender: "male", label: "my rock hard penis" },
    { src: "images/spicy/people/wet-vagina.jpeg", gender: "female", label: "my wet vagina" },
    { src: "images/spicy/people/bum-up.jpeg", gender: "neutral", label: "my bum in the air" },
    { src: "images/spicy/people/mouth-ready.jpeg", gender: "female", label: "my open mouth ready" },
    { src: "images/spicy/people/small-penis-male.jpeg", gender: "male", label: "this man with a small penis" },
    { src: "images/spicy/people/large-penis-male.jpeg", gender: "male", label: "this man with a large penis" }
  ],
    outfits: [
    { src: "images/spicy/outfits/topless-large-breasted-female.jpeg", gender: "female", label: "this topless woman with large breasts" },
    { src: "images/spicy/outfits/topless-muscular-male.jpeg", gender: "male", label: "this topless muscular man" },
    { src: "images/spicy/outfits/topless-small-breasted-female.jpeg", gender: "female", label: "this topless woman with small breasts" },
    
  ],
    objects: [
    { src: "images/spicy/objects/thick-dildo.jpeg", gender: "female", label: "this thick dildo" },
    { src: "images/spicy/objects/vibrator-wand.jpeg", gender: "neutral", label: "this vibrator wand" },
    { src: "images/spicy/objects/butt-plug.jpeg", gender: "neutral", label: "this butt plug" },
    { src: "images/spicy/objects/nipple-clamps.jpeg", gender: "neutral", label: "these metal nipple clamps" },
    { src: "images/spicy/objects/anal-beads.jpeg", gender: "neutral", label: "these anal beads" },
    { src: "images/spicy/objects/condom.jpeg", gender: "male", label: "this condom" }
  ],
    activities: [
    { src: "images/spicy/activities/seductive-lying-female.jpeg", gender: "female", label: "me lying seductively" },
    { src: "images/spicy/activities/seductive-lying-male.jpeg", gender: "male", label: "me lying seductively" },
    { src: "images/spicy/activities/arching-moaning.jpeg", gender: "female", label: "my arched back moaning" },
    { src: "images/spicy/activities/holding-penis.jpeg", gender: "male", label: "my penis being held" },
    { src: "images/spicy/activities/touching-labia.jpeg", gender: "female", label: "touching my labia" },
    { src: "images/spicy/activities/woman-oral.jpeg", gender: "female", label: "giving oral" },
    { src: "images/spicy/activities/man-oral.jpeg", gender: "male", label: "giving oral" },
    { src: "images/spicy/activities/from-behind.jpeg", gender: "neutral", label: "from behind" },
    { src: "images/spicy/activities/anal.jpeg", gender: "neutral", label: "anal" },
    { src: "images/spicy/activities/riding-face.jpeg", gender: "neutral", label: "riding face" },
    { src: "images/spicy/activities/straddling.jpeg", gender: "neutral", label: "you on top" },
    { src: "images/spicy/activities/against-the-wall.jpeg", gender: "neutral", label: "against the wall" },
    { src: "images/spicy/activities/tied-up-male.jpeg", gender: "male", label: "being tied up" },
    { src: "images/spicy/activities/tied-up-female.jpeg", gender: "female", label: "being tied up" },
    { src: "images/spicy/activities/spanking.jpeg", gender: "neutral", label: "a good spanking" },
    { src: "images/spicy/activities/rough-doggy.jpeg", gender: "neutral", label: "rough doggy style" },
    { src: "images/spicy/activities/riding-hard.jpeg", gender: "neutral", label: "riding hard" },
    { src: "images/spicy/activities/mutual-touching.jpeg", gender: "neutral", label: "touching and watching" },
    { src: "images/spicy/activities/holding-penis.jpeg", gender: "male", label: "holding your penis" },
    { src: "images/spicy/activities/using-a-dildo.jpeg", gender: "female", label: "using your dildo" },
    { src: "images/spicy/activities/touching-labia.jpeg", gender: "female", label: "touching your labia" }
  ]
  }
};


// ========== QUESTIONS ==========
const questions = {
  vanilla: [
    {
  question: "Which would you rather kiss right now?",
  pools: ["people", "objects"],
  count: 3,
  reveal: "would most like to kiss"
},
{
  question: "Which would you most want to wake up next to?",
  pools: ["people", "objects"],
  count: 3,
  reveal: "would most want to wake up next to"
},
{
  question: "Which would you most want to do with me if we had a completely free afternoon?",
  pools: ["activities", "objects", "people"],
  count: 3,
  reveal: "would most want to do"
},
{
  question: "Which would make you laugh the most if it appeared right now?",
  pools: ["people", "objects", "activities", "outfits"],
  count: 3,
  reveal: "would make you laugh the most"
},
{
  question: "Which would you most want to find waiting for you on the sofa?",
  pools: ["people", "objects"],
  count: 3,
  reveal: "would most want to find on the sofa"
},
{
  question: "Which would you most want me to bring you in bed?",
  pools: ["objects", "people", "outfits"],
  count: 3,
  reveal: "would most want me to bring you in bed"
},
{
  question: "Which would you most want to do together in complete silence?",
  pools: ["activities", "outfits"],
  count: 3,
  reveal: "would most want to do in silence"
},
{
  question: "Which would you most want to turn into a silly tradition?",
  pools: ["activities", "objects", "outfits"],
  count: 3,
  reveal: "would most want to turn into a silly tradition"
},
{
  question: "Which would you most want to wake up and find next to you?",
  pools: ["people", "objects", "outfits"],
  count: 3,
  reveal: "would most want to wake up next to"
},
{
  question: "Which would you most want me to do while making ridiculous faces?",
  pools: ["activities"],
  count: 3,
  reveal: "would most want me to do while making ridiculous faces"
},
{
  question: "Which would you most want to share when making a sandcastle?",
  pools: ["objects", "activities", "outfits"],
  count: 3,
  reveal: "would most want to share when making a sandcastle"
},
{
  question: "Which would you most want to do if we both became five years old again for one hour?",
  pools: ["activities", "objects", "people", "outfits"],
  count: 3,
  reveal: "would most want to do as five-year-olds"
},
{
  question: "Which would you most want me to wear for you?",
  pools: ["outfits"],
  count: 3,
  reveal: "would most want me to wear"
},
{
  question: "Which would you most want to do with me on a lazy Sunday?",
  pools: ["activities", "outfits"],
  count: 3,
  reveal: "would most want to do"
},
{
  question: "Which would you most want me to surprise you with?",
  pools: ["objects", "activities", "outfits"],
  count: 3,
  reveal: "would most want me to surprise you with"
},
{
  question: "Which would you most want to hold right now?",
  pools: ["people", "objects"],
  count: 3,
  reveal: "would most want to hold"
},
{
  question: "Which would you most want to look at together tonight?",
  pools: ["people", "objects", "activities", "outfits"],
  count: 3,
  reveal: "would most want to look at "
},
{
  question: "Which would you most want me to leave on the pillow for you?",
  pools: ["objects"],
  count: 3,
  reveal: "would most want me to leave on the pillow"
},
{
  question: "Which would you most want to share with me right now?",
  pools: ["objects", "activities"],
  count: 3,
  reveal: "would most want to share"
},
{
  question: "Which would you most want to see when you walk in the door?",
  pools: ["people", "objects", "outfits"],
  count: 3,
  reveal: "would most want to see this when they walk in the door"
},
{
  question: "Which would you most want us to do the next time it rains?",
  pools: ["activities", "objects", "outfits"],
  count: 3,
  reveal: "would most want us to do"
},
{
  question: "Which would you most want to fall asleep next to?",
  pools: ["people", "objects", "outfits"],
  count: 3,
  reveal: "would most want to fall asleep next to"
},
{
  question: "Which would you most want me to steal from you and wear?",
  pools: ["objects", "outfits"],
  count: 3,
  reveal: "would most want you to steal and wear"
},
{
  question: "Which would you most want to do the second we get a free evening?",
  pools: ["activities", "objects", "outfits"],
  count: 3,
  reveal: "would most want to do"
},
{
  question: "Which would you most want to feel against your skin right now?",
  pools: ["objects", "outfits"],
  count: 3,
  reveal: "would most want to feel against your skin"
},
{
  question: "Which would you most want me to do while you’re cooking?",
  pools: ["activities", "people", "outfits"],
  count: 3,
  reveal: "would most want you to do this while they’re cooking:"
},
{
  question: "Which would you most want to recreate with me?",
  pools: ["activities", "objects", "outfits"],
  count: 3,
  reveal: "would most want to recreate"
},
{
  question: "Which would you most want to see across the table from you?",
  pools: ["people", "objects", "outfits"],
  count: 3,
  reveal: "would most want to see across the table"
},
{
  question: "Which would you most want waiting for you when you get home?",
  pools: ["people", "objects", "activities", "outfits"],
  count: 3,
  reveal: "would most want waiting for them when they get home"
},
{
  question: "Which would you most want to do with me right now if we had no plans?",
  pools: ["activities", "objects", "people", "outfits"],
  count: 3,
  reveal: "would most want to do"
}
  ],

  medium: [{
    question: "Which would you most want to kiss first?",
    pools: ["people", "objects"],
    count: 3,
    reveal: "would most want to kiss first"
  },
  {
    question: "Which would you most want my hands on right now?",
    pools: ["people", "objects"],
    count: 3,
    reveal: "would most want your hands on"
  },
  {
    question: "Which would you most want me to wear to bed tonight?",
    pools: ["outfits"],
    count: 3,
    reveal: "would most want you to wear to bed"
  },
  {
    question: "Which would you most want to feel against you right now?",
    pools: ["people", "objects"],
    count: 3,
    reveal: "would most want to feel against them:"
  },
  {
    question: "Which would you most want me to do the moment we’re alone?",
    pools: ["people", "activities", "outfits"],
    count: 3,
    reveal: "would most want you to do"
  },
  {
    question: "Which would you most want to explore with your mouth?",
    pools: ["people", "objects"],
    count: 3,
    reveal: "would most want to explore with their mouth"
  },
  {
    question: "Which would you most want me to leave on while everything else comes off?",
    pools: ["objects", "outfits"],
    count: 3,
    reveal: "would most want you to leave on"
  },
  {
    question: "Which would you most want to do when no one’s watching?",
    pools: ["activities", "outfits"],
    count: 3,
    reveal: "would most want to do"
  },
  {
    question: "Which would you most want to feel my breath on?",
    pools: ["people", "objects"],
    count: 3,
    reveal: "would most want to feel your breath on"
  },
  {
    question: "Which would you most want to start with tonight?",
    pools: ["people", "activities", "objects", "outfits"],
    count: 3,
    reveal: "would most want to start with"
  }
],
  spicy: [{
    question: "Which would you most want my mouth on first?",
    pools: ["people", "objects"],
    count: 3,
    reveal: "would most want your mouth on first"
  },
  {
    question: "Which would you most want to do to me right now?",
    pools: ["activities"],
    count: 3,
    reveal: "would most want to do to you:"
  },
  {
    question: "Which would you most want to feel inside you / around you?",
    pools: ["objects"],
    count: 3,
    reveal: "would most want to feel"
  },
  {
    question: "Which would you most want me to do with my hands?",
    pools: ["activities", "objects"],
    count: 3,
    reveal: "would most want you to do with you hands"
  },
  {
    question: "Which position would you most want to try in the next 30 minutes?",
    pools: ["activities"],
    count: 3,
    reveal: "would most want to try"
  },
  {
    question: "Which would you most want to taste right now?",
    pools: ["objects"],
    count: 3,
    reveal: "would most want to taste"
  },
  {
    question: "Which would you most want me to wear while I’m doing it?",
    pools: ["outfits", "objects"],
    count: 3,
    reveal: "would most want you to wear"
  },
  {
    question: "Which would you most want to do until one of us can’t take it anymore?",
    pools: ["activities"],
    count: 3,
    reveal: "would most want "
  },
  {
    question: "Which would you most want me to leave marks on?",
    pools: ["people", "objects", "outfits"],
    count: 3,
    reveal: "would most want you to leave marks on"
  },
  {
    question: "Which would you most want to do with the lights on?",
    pools: ["people", "activities", "outfits"],
    count: 3,
    reveal: "would most want to do with the lights on"
  }
]
};