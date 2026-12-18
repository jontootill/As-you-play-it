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
  bodyparts: [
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
    { src: "images/medium/expressions/sultry-gaze-female.jpeg", gender: "female", label: "{partner}'s slow, lingering gaze" },
    { src: "images/medium/expressions/sultry-gaze-male.jpeg", gender: "male", label: "{partner}'s slow, lingering gaze" },
    { src: "images/medium/expressions/smirk-female.jpeg", gender: "female", label: "{partner}'s knowing smirk" },
    { src: "images/medium/expressions/smirk-male.jpeg", gender: "male", label: "{partner}'s knowing smirk" }
  ],

  // Playful, cheeky & comedy looks
  goofy: [
    { src: "images/medium/goofy/hairy-male.jpeg", gender: "male", label: "this wonderfully hairy look" },
    { src: "images/medium/goofy/hairy-female.jpeg", gender: "female", label: "this wonderfully hairy look" },
    { src: "images/medium/goofy/y-fronts-male.jpeg", gender: "male", label: "{partner} in budgie smugglers" },
    { src: "images/medium/goofy/man-wearing-mankini.jpeg", gender: "male", label: "{partner} in a bold mankini" },
    { src: "images/medium/goofy/man-wearing-yfronts.jpeg", gender: "male", label: "{partner} in classic y-fronts" }
  ],

  // Existing + new sensual body parts
  bodyparts: [
    { src: "images/medium/bodyparts/neck-kiss-female.jpeg", gender: "female", label: "{partner}'s soft neck" },
    { src: "images/medium/bodyparts/neck-kiss-male.jpeg", gender: "male", label: "{partner}'s soft neck" },
    { src: "images/medium/bodyparts/lower-back-female.jpeg", gender: "female", label: "{partner}'s lower back" },
    { src: "images/medium/bodyparts/lower-back-male.jpeg", gender: "male", label: "{partner}'s lower back" },
    { src: "images/medium/bodyparts/collarbone-female.jpeg", gender: "female", label: "{partner}'s collarbone" },
    { src: "images/medium/bodyparts/collarbone-male.jpeg", gender: "male", label: "{partner}'s collarbone" },
    { src: "images/medium/bodyparts/waist-female.jpeg", gender: "female", label: "{partner}'s waist" },
    { src: "images/medium/bodyparts/waist-male.jpeg", gender: "male", label: "{partner}'s waist" },
    { src: "images/medium/bodyparts/ear-jawline-female.jpeg", gender: "female", label: "{partner}'s ear and jawline" },
    { src: "images/medium/bodyparts/ear-jawline-male.jpeg", gender: "male", label: "{partner}'s ear and jawline" },
    { src: "images/medium/bodyparts/inner-wrist.jpeg", gender: "neutral", label: "{partner}'s wrist and pulse point" },
    { src: "images/medium/bodyparts/nude-female-back.jpeg", gender: "female", label: "{partner}'s behind" },
    { src: "images/medium/bodyparts/nude-male-back.jpeg", gender: "male", label: "{partner}'s behind" },
    { src: "images/medium/bodyparts/hairy-male.jpeg", gender: "male", label: "{partner}" },
    { src: "images/medium/bodyparts/hairy-female.jpeg", gender: "female", label: "{partner}" }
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
    { src: "images/medium/outfits/man-wearing-mankini.jpeg", gender: "male", label: "{partner} wearing a mankini" }
  ],

  // Unworn garments & accessories to put on
  wardrobe: [
    { src: "images/medium/wardrobe/lingerie.jpeg", gender: "female", label: "this delicate lingerie set for {partner}" },
    { src: "images/medium/wardrobe/necklace.jpeg", gender: "female", label: "this delicate necklace for {partner}" },
    { src: "images/medium/wardrobe/silk-robe.jpeg", gender: "neutral", label: "a draped silk robe for {partner}" },
    { src: "images/medium/wardrobe/boxer-briefs.jpeg", gender: "male", label: "fitted satin boxers for {partner}" },
    { src: "images/medium/wardrobe/thong.jpeg", gender: "neutral", label: "tiny thong for {partner}" },
    { src: "images/medium/wardrobe/strappy-heels.jpeg", gender: "female", label: "a pair of strappy heels for {partner}" }
  ],
  
  // Existing + new sensual food & drink
  food: [
    { src: "images/medium/food/chocolate.jpeg", gender: "neutral", label: "this box of dark chocolates" },
    { src: "images/medium/food/ice-cubes.jpeg", gender: "neutral", label: "these melting ice cubes" },
    { src: "images/medium/food/drizzled-honey.jpeg", gender: "neutral", label: "a jar of warm honey" },
    { src: "images/medium/food/chocolate-strawberries.jpeg", gender: "neutral", label: "chocolate-dipped strawberries" },
    { src: "images/medium/food/ice-cream.jpeg", gender: "neutral", label: "a bowl of fresh ice cream" }
  ],

  // New sensual atmospheric settings (no people)
  setting: [
    { src: "images/medium/setting/dim-bedroom.jpeg", gender: "neutral", label: "a dimly lit bedroom with silk sheets" },
    { src: "images/medium/setting/steamy-shower.jpeg", gender: "neutral", label: "a warm, glass-walled steamy shower" },
    { src: "images/medium/setting/hotel-balcony.jpeg", gender: "neutral", label: "a private hotel balcony at night" },
    { src: "images/medium/setting/fireplace-rug.jpeg", gender: "neutral", label: "a soft rug in front of a glowing fire" },
    { src: "images/medium/setting/backseat-car.jpeg", gender: "neutral", label: "the backseat of a parked car at dusk" },
    { src: "images/medium/setting/hot-tub-stars.jpeg", gender: "neutral", label: "a bubbling hot tub under the stars" }
  ],

  props: [
    { src: "images/medium/props/silk-blindfold.jpeg", gender: "neutral", label: "this silk blindfold" },
    { src: "images/medium/props/perfume.jpeg", gender: "neutral", label: "this favourite perfume" },
    { src: "images/medium/props/satin-ribbon.jpeg", gender: "neutral", label: "this satin ribbon" },
    { src: "images/medium/props/dice.jpeg", gender: "neutral", label: "these playful dice" },
    { src: "images/medium/props/rose-petals.jpeg", gender: "neutral", label: "these scattered rose petals" },
    { src: "images/medium/props/candlelight.jpeg", gender: "neutral", label: "this flickering candle" },
    { src: "images/medium/props/feather.jpeg", gender: "neutral", label: "this soft feather" },
    { src: "images/medium/props/handcuffs.jpeg", gender: "neutral", label: "these playful restraints" }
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
    expressions: [
    { src: "images/spicy/expressions/spread-legs-female.jpeg", gender: "female", label: "{partner}'s open legs" },
    { src: "images/spicy/expressions/bum-up.jpeg", gender: "neutral", label: "{partner}'s bum in the air" },
    { src: "images/spicy/expressions/mouth-ready.jpeg", gender: "neutral", label: "{partner}'s open mouth ready" },
    { src: "images/spicy/expressions/seductive-lying-female.jpeg", gender: "male", label: "{partner} lying seductively" },
    { src: "images/spicy/expressions/seductive-lying-male.jpeg", gender: "female", label: "{partner} lying seductively" },
    { src: "images/spicy/expressions/arching-moaning.jpeg", gender: "female", label: "{partner}'s arched back moaning" },
    { src: "images/spicy/expressions/small-penis-male.jpeg", gender: "male", label: "his small penis" },
    { src: "images/spicy/expressions/large-penis-male.jpeg", gender: "male", label: "his large penis" }
  ],

  food: [
    { src: "images/spicy/food/chocolate.jpeg", gender: "neutral", label: "this box of dark chocolates" },
    { src: "images/spicy/food/ice-cubes.jpeg", gender: "neutral", label: "these melting ice cubes" },
    { src: "images/spicy/food/drizzled-honey.jpeg", gender: "neutral", label: "a jar of warm honey" },
    { src: "images/spicy/food/chocolate-strawberries.jpeg", gender: "neutral", label: "chocolate-dipped strawberries" },
    { src: "images/spicy/food/ice-cream.jpeg", gender: "neutral", label: "a bowl of fresh ice cream" },
    { src: "images/spicy/food/banana.jpeg", gender: "neutral", label: "this banana" },
    { src: "images/spicy/food/cucumber.jpeg", gender: "neutral", label: "this cucumber" },
    { src: "images/spicy/food/strawberries-cream.jpeg", gender: "neutral", label: "fresh strawberries and cream" },
    { src: "images/spicy/food/croissants-jam.jpeg", gender: "neutral", label: "warm croissants and jam" },
    { src: "images/spicy/food/chocolate-brownies.jpeg", gender: "neutral", label: "warm chocolate brownies" }
  ],

    outfits: [
    { src: "images/spicy/outfits/topless-large-breasted-female.jpeg", gender: "female", label: "her large breasts" },
    { src: "images/spicy/outfits/topless-muscular-male.jpeg", gender: "male", label: "his topless muscular body" },
    { src: "images/spicy/outfits/topless-small-breasted-female.jpeg", gender: "female", label: "her topless body" },
    { src: "images/spicy/outfits/woman-wearing-nothing.jpeg", gender: "female", label: "me wearing nothing" },
    { src: "images/spicy/outfits/woman-in-garter-belt.jpeg", gender: "female", label: "{partner} wearing a garter belt" },
    { src: "images/spicy/outfits/woman-wearing-bikini-bottom.jpeg", gender: "female", label: "{partner} only wearing a bikini bottom" },
    { src: "images/spicy/outfits/man-wearing-jockstrap.jpeg", gender: "male", label: "{partner} wearing a jockstrap" },
    { src: "images/spicy/outfits/female-collar.jpeg", gender: "female", label: "{partner} wearing a a collar" },
    { src: "images/spicy/outfits/male-harness.jpeg", gender: "male", label: "{partner} wearing a harness" },
    { src: "images/spicy/outfits/man-wearing-nothing.jpeg", gender: "male", label: "me wearing nothing" }
  ],
    bodyparts: [
    { src: "images/spicy/bodyparts/rock-hard-penis.jpeg", gender: "male", label: "my rock hard penis" },
    { src: "images/spicy/bodyparts/nipples.jpeg", gender: "female", label: "{player}'s nipples" },
    { src: "images/spicy/bodyparts/swollen-clitoris.jpeg", gender: "female", label: "{player}'s swollen clitoris" },
    { src: "images/spicy/bodyparts/female-bumhole.jpeg", gender: "female", label: "{player}'s tight bumhole" },
    { src: "images/spicy/bodyparts/male-bumhole.jpeg", gender: "male", label: "{player}'s tight bumhole" },
    { src: "images/spicy/bodyparts/full-balls.jpeg", gender: "male", label: "{player}'s full balls" },
    { src: "images/spicy/bodyparts/wet-vagina.jpeg", gender: "female", label: "my wet vagina" },
  ],
    wardrobe: [
    { src: "images/spicy/wardrobe/silk-bow.jpeg", gender: "neutral", label: "this silk bow" },
    { src: "images/spicy/wardrobe/nipple-clamps.jpeg", gender: "neutral", label: "these metal nipple clamps" },
    { src: "images/spicy/wardrobe/vibrating-penis-ring.jpeg", gender: "male", label: "this vibrating penis ring" },
    { src: "images/spicy/wardrobe/penis-ring.jpeg", gender: "male", label: "this penis ring" },
    { src: "images/spicy/wardrobe/wrist-cuffs.jpeg", gender: "neutral", label: "these wrist cuffs" },
    { src: "images/spicy/wardrobe/condom.jpeg", gender: "male", label: "this condom" }
  ],
    props: [
    { src: "images/spicy/props/thick-dildo.jpeg", gender: "female", label: "this thick dildo" },
    { src: "images/spicy/props/vibrator-wand.jpeg", gender: "neutral", label: "this vibrator wand" },
    { src: "images/spicy/props/butt-plug.jpeg", gender: "neutral", label: "this butt plug" },
    { src: "images/spicy/props/collar-leash.jpeg", gender: "neutral", label: "this collar and leash" },
    { src: "images/spicy/props/whip.jpeg", gender: "neutral", label: "this whip" },
    { src: "images/spicy/props/nipple-clamps.jpeg", gender: "neutral", label: "these metal nipple clamps" },
    { src: "images/spicy/props/anal-beads.jpeg", gender: "neutral", label: "these anal beads" },
    { src: "images/spicy/props/condom.jpeg", gender: "male", label: "this condom" }
  ],
    activities: [
    { src: "images/spicy/activities/woman-oral.jpeg", gender: "female", label: "giving {partner} oral" },
    { src: "images/spicy/activities/man-oral.jpeg", gender: "male", label: "giving {partner} oral" },
    { src: "images/spicy/activities/from-behind.jpeg", gender: "neutral", label: "from behind" },
    { src: "images/spicy/activities/anal.jpeg", gender: "neutral", label: "giving {partner} anal" },
    { src: "images/spicy/activities/anal.jpeg", gender: "neutral", label: "receiving anal from {partner}" },
    { src: "images/spicy/activities/riding-face.jpeg", gender: "neutral", label: "riding {partner}'s face" },
    { src: "images/spicy/activities/straddling.jpeg", gender: "neutral", label: "straddling {partner}" },
    { src: "images/spicy/activities/against-the-wall.jpeg", gender: "neutral", label: "against the wall" },
    { src: "images/spicy/activities/tied-up-male.jpeg", gender: "male", label: "{partner} beingtied up" },
    { src: "images/spicy/activities/tied-up-female.jpeg", gender: "female", label: "{partner} being tied up" },
    { src: "images/spicy/activities/spanking.jpeg", gender: "neutral", label: "giving {partner} good spanking" },
    { src: "images/spicy/activities/rough-doggy.jpeg", gender: "neutral", label: "rough doggy style" },
    { src: "images/spicy/activities/riding-hard.jpeg", gender: "neutral", label: "riding {partner}hard" },
    { src: "images/spicy/activities/mutual-touching.jpeg", gender: "neutral", label: "{partner} and {player} touching and watching each other" },
    { src: "images/spicy/activities/holding-penis.jpeg", gender: "female", label: "holding {partner}'s penis" },
    { src: "images/spicy/activities/using-a-dildo.jpeg", gender: "male", label: "using {player}'s dildo" },
    { src: "images/spicy/activities/touching-labia.jpeg", gender: "male", label: "touching {player}'s labia" }
  ]
  }
};


// ========== QUESTIONS ==========
const questions = {
  vanilla: [
  {
    question: "Which would {player} rather kiss right now?",
    pools: ["bodyparts", "expressions"],
    count: 3,
    reveal: "{player} would most like to kiss {choice}"
  },
  {
    question: "Which would {player} most want to wake up next to?",
    pools: ["expressions", "bodyparts", "setting"],
    count: 3,
    reveal: "{player} would most want to wake up next to {choice}"
  },
  {
    question: "Which would {player} most want to do with {partner} on a completely free afternoon?",
    pools: ["activities", "setting", "food"],
    count: 3,
    reveal: "{player} would most want to spend the afternoon with {choice}"
  },
  {
    question: "Which would make {player} laugh the most if it appeared right now?",
    pools: ["goofy", "props", "outfits"],
    count: 3,
    reveal: "{player} thinks {choice} would make them laugh the most"
  },
  {
    question: "Which would {player} most want to find waiting on the sofa?",
    pools: ["expressions", "food", "props", "setting"],
    count: 3,
    reveal: "{player} would most want to find {choice} waiting on the sofa"
  },
  {
    question: "Which would {player} most want {partner} to bring them in bed?",
    pools: ["food", "props", "wardrobe"],
    count: 3,
    reveal: "{player} would most want {partner} to bring them {choice} in bed"
  },
  {
    question: "Which would {player} most want to do with {partner} in complete silence?",
    pools: ["activities", "setting"],
    count: 3,
    reveal: "{player} would most want to enjoy {choice} in complete silence"
  },
  {
    question: "Which would {player} most want to turn into a silly tradition with {partner}?",
    pools: ["activities", "props", "goofy", "food"],
    count: 3,
    reveal: "{player} would most want to turn {choice} into a silly tradition with {partner}"
  },
  {
    question: "Which would {player} most want {partner} to do while making ridiculous faces?",
    pools: ["activities", "goofy"],
    count: 3,
    reveal: "{player} would most want {partner} to do {choice} while making ridiculous faces"
  },
  {
    question: "Which would {player} most want to share with {partner} while making a sandcastle?",
    pools: ["food", "props", "activities"],
    count: 3,
    reveal: "{player} would most want to share {choice} while making a sandcastle"
  },
  {
    question: "Which would {player} most want to do if both became five years old again for an hour?",
    pools: ["activities", "props", "goofy"],
    count: 3,
    reveal: "{player} would most want {choice} as five-year-olds with {partner}"
  },
  {
    question: "Which would {player} most want {partner} to wear tonight?",
    pools: ["outfits", "wardrobe"],
    count: 3,
    reveal: "{player} would most want to see {choice}"
  },
  {
    question: "Which would {player} most want to do with {partner} on a lazy Sunday?",
    pools: ["activities", "setting", "food"],
    count: 3,
    reveal: "{player} would most want {choice} on a lazy Sunday"
  },
  {
    question: "Which would {player} most want {partner} to surprise them with?",
    pools: ["food", "props", "wardrobe", "setting"],
    count: 3,
    reveal: "{player} would most want {partner} to surprise them with {choice}"
  },
  {
    question: "Which would {player} most want to hold right now?",
    pools: ["bodyparts", "props", "expressions"],
    count: 3,
    reveal: "{player} would most want to hold {choice}"
  },
  {
    question: "Which would {player} most want to look at with {partner} tonight?",
    pools: ["expressions", "outfits", "setting"],
    count: 3,
    reveal: "{player} would most want to look at {choice}"
  },
  {
    question: "Which would {player} most want {partner} to leave on their pillow?",
    pools: ["props", "food", "wardrobe"],
    count: 3,
    reveal: "{player} would most want {partner} to leave {choice} on their pillow"
  },
  {
    question: "Which would {player} most want to share with {partner} right now?",
    pools: ["food", "setting", "activities"],
    count: 3,
    reveal: "{player} would most want to share {choice} with {partner}"
  },
  {
    question: "Which would {player} most want to see when walking through the front door?",
    pools: ["expressions", "outfits", "setting", "food"],
    count: 3,
    reveal: "{player} would most want to see {choice} when walking in the door"
  },
  {
    question: "Which would {player} most want to do with {partner} the next time it rains?",
    pools: ["activities", "setting", "food"],
    count: 3,
    reveal: "{player} would most want {choice} on a rainy day"
  },
  {
    question: "Which would {player} most want to fall asleep next to?",
    pools: ["expressions", "bodyparts", "setting", "props"],
    count: 3,
    reveal: "{player} would most want to fall asleep next to {choice}"
  },
  {
    question: "Which would {player} most want {partner} to steal and wear?",
    pools: ["wardrobe", "outfits"],
    count: 3,
    reveal: "{player} would most want {partner} to steal and wear {choice}"
  },
  {
    question: "Which would {player} most want to do the second they get a free evening with {partner}?",
    pools: ["activities", "setting", "food"],
    count: 3,
    reveal: "{player} would most want {choice} on a free evening"
  },
  {
    question: "Which would {player} most want to feel against their skin right now?",
    pools: ["bodyparts", "wardrobe", "props"],
    count: 3,
    reveal: "{player} would most want to feel {choice} against their skin"
  },
  {
    question: "Which would {player} most want {partner} to do while cooking?",
    pools: ["activities", "goofy", "expressions"],
    count: 3,
    reveal: "{player} would most want {partner} doing {choice} while cooking"
  },
  {
    question: "Which would {player} most want to recreate with {partner}?",
    pools: ["activities", "setting", "outfits"],
    count: 3,
    reveal: "{player} would most want to recreate {choice}"
  },
  {
    question: "Which would {player} most want to see across the table from them?",
    pools: ["expressions", "food", "outfits"],
    count: 3,
    reveal: "{player} would most want to see {choice} across the table"
  },
  {
    question: "Which would {player} most want waiting for them when getting home?",
    pools: ["expressions", "setting", "food", "outfits"],
    count: 3,
    reveal: "{player} would most want {choice} waiting for them at home"
  },
  {
    question: "Which would {player} most want to do with {partner} right now if there were no plans?",
    pools: ["activities", "setting", "food", "props"],
    count: 3,
    reveal: "{player} would most want {choice} right now"
  },

  {
    question: "Where should {partner} place a soft kiss on {player} first?",
    pools: ["bodyparts"],
    count: 3,
    reveal: "{player} wants {partner} to kiss {choice} first"
  },
  {
    question: "Which setting feels most like the ideal date night for {player}?",
    pools: ["setting"],
    count: 3,
    reveal: "{player} picked {choice} as the ideal date night setting"
  },
  {
    question: "Which treat would {player} most want to feed to {partner}?",
    pools: ["food"],
    count: 3,
    reveal: "{player} wants to feed {choice} to {partner}"
  },
  {
    question: "Which look from {partner} makes {player} smile immediately?",
    pools: ["expressions", "goofy"],
    count: 3,
    reveal: "{player} says {choice} makes them smile straight away"
  },
  {
    question: "Which should be laid out on the bed for {partner} tonight?",
    pools: ["wardrobe", "props"],
    count: 3,
    reveal: "{player} would lay out {choice} on the bed for {partner}"
  },
  {
    question: "Which part of {partner} does {player} love touching the most?",
    pools: ["bodyparts"],
    count: 3,
    reveal: "{player} loves touching {choice} the most"
  },
  {
    question: "Which cozy spot would {player} pick for a slow evening in with {partner}?",
    pools: ["setting", "food"],
    count: 3,
    reveal: "{player} would pick {choice} for a cosy evening in"
  },
  {
    question: "Which outfit would {player} secretly hope {partner} wears all evening?",
    pools: ["outfits", "wardrobe"],
    count: 3,
    reveal: "{player} secretly hopes to see {choice} all evening"
  }
],

medium: [
  // ===== ORIGINAL 10 (UPDATED POOLS & PLACEHOLDERS) =====
  {
    question: "Which would {player} most want to kiss first?",
    pools: ["bodyparts", "expressions"],
    count: 3,
    reveal: "{player} would most want to kiss {partner}'s {choice} first"
  },
  {
    question: "Which would {player} most want {partner}'s hands on right now?",
    pools: ["bodyparts", "props", "wardrobe"],
    count: 3,
    reveal: "{player} would most want {partner}'s hands on {choice}"
  },
  {
    question: "Which would {player} most want {partner} to wear to bed tonight?",
    pools: ["outfits", "wardrobe"],
    count: 3,
    reveal: "{player} would most want to see {choice} in bed tonight"
  },
  {
    question: "Which would {player} most want to feel against them right now?",
    pools: ["bodyparts", "props", "food", "wardrobe"],
    count: 3,
    reveal: "{player} would most want to feel {choice} against them"
  },
  {
    question: "Which would {player} most want {partner} to do the moment they’re alone?",
    pools: ["activities", "expressions", "outfits"],
    count: 3,
    reveal: "{player} would most want {choice} the moment they’re alone"
  },
  {
    question: "Which would {player} most want to explore with their mouth?",
    pools: ["bodyparts", "food"],
    count: 3,
    reveal: "{player} would most want to explore {choice} with their mouth"
  },
  {
    question: "Which would {player} most want {partner} to leave on while everything else comes off?",
    pools: ["wardrobe", "outfits", "props"],
    count: 3,
    reveal: "{player} would most want {partner} to leave on {choice}"
  },
  {
    question: "Which would {player} most want to do with {partner} when no one’s watching?",
    pools: ["activities", "setting"],
    count: 3,
    reveal: "{player} would most want {choice} when no one’s watching"
  },
  {
    question: "Which would {player} most want to feel {partner}'s breath on?",
    pools: ["bodyparts"],
    count: 3,
    reveal: "{player} would most want to feel {partner}'s breath on {choice}"
  },
  {
    question: "Which would {player} most want to start with tonight?",
    pools: ["activities", "bodyparts", "props", "food", "setting"],
    count: 3,
    reveal: "{player} would most want to start tonight with {choice}"
  },

  {
    question: "Which look from {partner} would make {player} lose focus immediately?",
    pools: ["expressions", "outfits"],
    count: 3,
    reveal: "{player} says {choice} would make them lose focus immediately"
  },
  {
    question: "Which setting makes {player} want to pull {partner} closer?",
    pools: ["setting"],
    count: 3,
    reveal: "{player} says {choice} makes them want to pull {partner} closer"
  },
  {
    question: "Which treat would {player} most want to taste off {partner}'s skin?",
    pools: ["food"],
    count: 3,
    reveal: "{player} would most want to taste {choice} off {partner}"
  },
  {
    question: "Which prop would {player} most want {partner} to use tonight?",
    pools: ["props", "food", "wardrobe"],
    count: 3,
    reveal: "{player} would most want {partner} to use {choice} tonight"
  },
  {
    question: "Where should {partner} linger the longest when kissing {player}?",
    pools: ["bodyparts"],
    count: 3,
    reveal: "{player} wants {partner} to linger longest on {choice}"
  },
  {
    question: "Which should be waiting on the bed when {player} walks in?",
    pools: ["wardrobe", "props", "food"],
    count: 3,
    reveal: "{player} would love to find {choice} waiting on the bed"
  },
  {
    question: "Which daring moment would give {player} the biggest thrill with {partner}?",
    pools: ["activities", "setting"],
    count: 3,
    reveal: "{player} picked {choice} for the biggest thrill"
  },
  {
    question: "Which cheeky look from {partner} would still make {player} laugh in the middle of the moment?",
    pools: ["goofy", "outfits"],
    count: 3,
    reveal: "{player} says {choice} would crack them up mid-moment"
  },
  {
    question: "Which would {player} most want to slowly peel off {partner} tonight?",
    pools: ["outfits", "wardrobe", "food"],
    count: 3,
    reveal: "{player} would most want to slowly peel off {choice}"
  },
  {
    question: "Which combination sounds most like {player}'s ideal late-night plan with {partner}?",
    pools: ["setting", "activities", "food", "props"],
    count: 3,
    reveal: "{player}'s ideal late-night plan is {choice}"
  }
],


  spicy: [
  // ===== ORIGINAL 10 (UPDATED POOLS & PLACEHOLDERS) =====
  {
    question: "Which would {player} most want to put their mouth on first?",
    pools: ["bodyparts", "food"],
    count: 3,
    reveal: "{player} would most want to put their mouth on {choice} first"
  },
  {
    question: "Which would {player} most want to do to {partner} right now?",
    pools: ["activities"],
    count: 3,
    reveal: "{player} would most want {choice} right now"
  },
  {
    question: "Which would {player} most want to feel against or around them tonight?",
    pools: ["props", "wardrobe", "bodyparts"],
    count: 3,
    reveal: "{player} would most want to feel {choice}"
  },
  {
    question: "Which would {player} most want {partner} to do with their hands?",
    pools: ["activities", "props", "bodyparts"],
    count: 3,
    reveal: "{player} would most want {partner}'s hands doing {choice}"
  },
  {
    question: "Which move or position would {player} most want to try in the next 30 minutes?",
    pools: ["activities"],
    count: 3,
    reveal: "{player} would most want to try {choice} in the next 30 minutes"
  },
  {
    question: "Which would {player} most want to taste right now?",
    pools: ["food", "bodyparts"],
    count: 3,
    reveal: "{player} would most want to taste {choice} right now"
  },
  {
    question: "Which would {player} most want {partner} to wear while things heat up?",
    pools: ["outfits", "wardrobe", "props"],
    count: 3,
    reveal: "{player} would most want {partner} in {choice}"
  },
  {
    question: "Which would {player} most want to keep doing until neither can take it anymore?",
    pools: ["activities"],
    count: 3,
    reveal: "{player} would most want {choice} until neither can take it anymore"
  },
  {
    question: "Where would {player} most want to leave their mark?",
    pools: ["bodyparts"],
    count: 3,
    reveal: "{player} would most want to leave a mark on {choice}"
  },
  {
    question: "Which would {player} most want to do with the lights fully on?",
    pools: ["activities", "outfits", "bodyparts"],
    count: 3,
    reveal: "{player} would most want {choice} with the lights on"
  },

  {
    question: "Which prop would {player} most want {partner} to bring into the bedroom tonight?",
    pools: ["props", "food", "wardrobe", "goofy"],
    count: 3,
    reveal: "{player} wants {partner} to bring {choice} into the bedroom"
  },
  {
    question: "Which setting makes {player} want to push {partner} straight onto the nearest surface?",
    pools: ["setting"],
    count: 3,
    reveal: "{player} says {choice} brings out their boldest side"
  },
  {
    question: "Which expression on {partner}'s face drives {player} completely wild?",
    pools: ["expressions"],
    count: 3,
    reveal: "{player} says {choice} drives them completely wild"
  },
  {
    question: "Which should {partner} use to tease {player} before getting down to business?",
    pools: ["props", "food", "goofy"],
    count: 3,
    reveal: "{player} wants {partner} to tease them with {choice}"
  },
  {
    question: "Where does {player} want {partner}'s hands to stay pinned tonight?",
    pools: ["bodyparts", "setting", "food"],
    count: 3,
    reveal: "{player} wants {partner}'s hands on {choice}"
  },
  {
    question: "Which outfit does {player} want to rip straight off {partner}?",
    pools: ["outfits", "wardrobe"],
    count: 3,
    reveal: "{player} wants to rip {choice} straight off {partner}"
  },
  {
    question: "Which secret fantasy does {player} most want to act out with {partner}?",
    pools: ["activities", "setting"],
    count: 3,
    reveal: "{player}'s pick to act out next is {choice}"
  },
  {
    question: "Which part of {partner} can {player} never get enough of?",
    pools: ["bodyparts", "expressions"],
    count: 3,
    reveal: "{player} can never get enough of {choice}"
  },
  {
    question: "Which bold dare would {player} pick for {partner} right now?",
    pools: ["activities", "props", "goofy"],
    count: 3,
    reveal: "{player}'s bold dare for {partner} is {choice}"
  },
  {
    question: "Which combination would make tonight completely unforgettable for {player}?",
    pools: ["setting", "activities", "props", "wardrobe"],
    count: 3,
    reveal: "{player}'s unforgettable night includes {choice}"
  }
]
};