window.HR_SAMPLES = {
 "sample-character-intro": {
  "template": "character-intro",
  "kicker": "Sample · Fictional Character",
  "name": "Kaito Arashi",
  "altName": "काइतो अराशी",
  "role": "Rogue Swordsman",
  "description": "Ek aisa talwarbaaz jiska ateet khud usse bhi yaad nahi. एक ही सवाल उसे हर लड़ाई में आगे धकेलता है — आख़िर वो किसके लिए लड़ रहा है?",
  "facts": [
   {
    "label": "Affiliation",
    "value": "Unknown"
   },
   {
    "label": "First seen",
    "value": "Episode 1"
   },
   {
    "label": "Status",
    "value": "Alive"
   }
  ],
  "image": "assets/placeholders/portrait.svg",
  "backgroundImage": "",
  "duration": 8
 },
 "sample-mystery-board": {
  "template": "mystery-board",
  "kicker": "Sample · Fictional Case File",
  "title": "Who sealed the Crown Gate?",
  "questionLabel": "The question",
  "question": "Gate ko kisne seal kiya?",
  "clues": [
   {
    "id": "c1",
    "tag": "Clue 01 · Ep 03",
    "title": "The broken crest",
    "text": "Crest ka ek hissa gayab hai — jaise kisi ne jaan-boojh kar toda ho.",
    "x": 390,
    "y": 410,
    "rot": -3,
    "image": "assets/placeholders/scene.svg"
   },
   {
    "id": "c2",
    "tag": "Clue 02 · Ep 07",
    "title": "Elder ka jhooth",
    "text": "Elder ne kaha woh wahan nahi tha, par uske jootay par gate ki mitti thi.",
    "x": 1530,
    "y": 400,
    "rot": 2.5,
    "unknown": true
   },
   {
    "id": "c3",
    "tag": "Clue 03 · Ep 09",
    "title": "Do taale, ek chaabi",
    "text": "Gate par do taale hain, par chaabi sirf ek hi bani thi.",
    "x": 370,
    "y": 800,
    "rot": 2,
    "note": "Matlab: seal karne wala andar ka aadmi tha."
   },
   {
    "id": "c4",
    "tag": "Clue 04 · Ep 11",
    "title": "Raat ka ghanta",
    "text": "Alarm bell raat ko ek baar bajti hai — par kisi ne suna nahi.",
    "x": 1550,
    "y": 790,
    "rot": -2
   },
   {
    "id": "c5",
    "tag": "Clue 05 · Ep 12",
    "title": "अधूरा नक्शा",
    "text": "नक्शे का आख़िरी हिस्सा किसी ने फाड़ दिया है।",
    "x": 960,
    "y": 905,
    "rot": 1.2,
    "unknown": true
   },
   {
    "id": "c6",
    "tag": "Clue 06 · Ep 01",
    "title": "The first warning",
    "text": "Pehle episode ki ek line ab ek alag matlab rakhti hai.",
    "x": 1230,
    "y": 165,
    "rot": -1.5
   }
  ],
  "links": [
   {
    "from": "center",
    "to": "c1"
   },
   {
    "from": "center",
    "to": "c2"
   },
   {
    "from": "center",
    "to": "c3"
   },
   {
    "from": "center",
    "to": "c4"
   },
   {
    "from": "center",
    "to": "c5"
   },
   {
    "from": "center",
    "to": "c6"
   },
   {
    "from": "c1",
    "to": "c3"
   },
   {
    "from": "c2",
    "to": "c4"
   }
  ],
  "highlight": "c3",
  "stamp": "Key evidence",
  "duration": 14
 },
 "sample-power-comparison": {
  "template": "power-comparison",
  "kicker": "Sample · Fictional Matchup",
  "title": "Ren vs Maru — kaun aage?",
  "disclaimer": "Fictional characters. Values are illustrative only — not anime canon.",
  "contenders": [
   {
    "name": "Ren Hoshino",
    "sub": "Blade Style",
    "image": "assets/placeholders/portrait.svg",
    "color": "white"
   },
   {
    "name": "Maru",
    "sub": "The Hollow King",
    "image": "assets/placeholders/portrait-c.svg",
    "color": "red"
   }
  ],
  "categories": [
   {
    "label": "Speed",
    "values": [
     80,
     55
    ]
   },
   {
    "label": "Durability",
    "values": [
     45,
     85
    ]
   },
   {
    "label": "Range",
    "values": [
     null,
     70
    ]
   },
   {
    "label": "Technique",
    "values": [
     90,
     60
    ]
   },
   {
    "label": "Stamina",
    "values": [
     50,
     75
    ]
   }
  ],
  "verdict": "Speed vs Durability — yahi is match ka asli sawaal hai.",
  "duration": 11
 }
};
window.HR_THEMES = {
 "cyan-noir": {
  "name": "Cyan Noir",
  "description": "Cool blue-black with a cyan accent — sci-fi / cyberpunk analysis videos.",
  "bg": "#070b10",
  "accent": "#19b5c8",
  "accent2": "#e8c86a",
  "text": "#e8f1f4",
  "muted": "#7f939b"
 },
 "ember-sans": {
  "name": "Ember · all sans",
  "description": "Warm orange accent and a single clean sans-serif (Inter) for headlines and body.",
  "bg": "#0e0b09",
  "accent": "#f2631f",
  "accent2": "#f5c26b",
  "text": "#f4ede4",
  "muted": "#9a8f84",
  "fontDisplay": "HR Body",
  "fontBody": "HR Body"
 },
 "haniryu": {
  "name": "HaniRyu (default)",
  "description": "The brand look: charcoal, warm white, cinematic red, muted gold; Playfair + Inter. An empty theme is identical to this one."
 },
 "violet-dusk": {
  "name": "Violet Dusk",
  "description": "Deep indigo with a violet accent and soft pink highlight — fantasy / mystery arcs.",
  "bg": "#0c0a14",
  "accent": "#8b5cf6",
  "accent2": "#f0abfc",
  "text": "#efeaf7",
  "muted": "#8d87a0"
 }
};
window.HR_SOUNDS = {
 "tick": {
  "files": [
   "ui_tick.wav",
   "tick_wood.wav",
   "tick_glass.wav"
  ],
  "weights": [
   5,
   2,
   1
  ],
  "noRepeat": false,
  "gain": 0.22,
  "pitchVariation": 0.04,
  "pan": 0.25,
  "use": "list points, words, timeline events",
  "pool": [
   "ui_tick.wav",
   "tick_wood.wav",
   "tick_glass.wav"
  ]
 },
 "whoosh": {
  "files": [
   "whoosh_soft.wav",
   "whoosh_air.wav",
   "whoosh_low.wav"
  ],
  "weights": [
   3,
   2,
   1
  ],
  "gain": 0.45,
  "pitchVariation": 0.03,
  "pan": 0,
  "use": "wipes, masks, curtains, exits, light leaks",
  "pool": [
   "whoosh_soft.wav",
   "whoosh_air.wav",
   "whoosh_low.wav"
  ]
 },
 "chime": {
  "file": "reveal_chime.wav",
  "gain": 0.5,
  "pitchVariation": 0,
  "pan": 0,
  "use": "reveals, 'subscribed', evidence zoom",
  "pool": [
   "reveal_chime.wav"
  ]
 },
 "impact": {
  "files": [
   "impact_low.wav",
   "impact_thud.wav",
   "impact_crack.wav"
  ],
  "weights": [
   3,
   2,
   1
  ],
  "gain": 0.8,
  "pitchVariation": 0,
  "pan": 0,
  "use": "key evidence, key events, glitch, VFX burst",
  "pool": [
   "impact_low.wav",
   "impact_thud.wav",
   "impact_crack.wav"
  ]
 },
 "riser": {
  "file": "riser_dark.wav",
  "gain": 0.55,
  "pitchVariation": 0,
  "pan": 0,
  "use": "build-up before a highlight",
  "pool": [
   "riser_dark.wav"
  ]
 },
 "slash": {
  "file": "slash_swish.wav",
  "gain": 0.55,
  "pitchVariation": 0.05,
  "pan": 0.3,
  "use": "sword / slash swish (VFX slash)",
  "pool": [
   "slash_swish.wav"
  ]
 },
 "zap": {
  "file": "zap_arc.wav",
  "gain": 0.4,
  "pitchVariation": 0.06,
  "pan": 0.3,
  "use": "electric crackle (VFX arc), power-ups",
  "pool": [
   "zap_arc.wav"
  ]
 },
 "boom": {
  "file": "boom_deep.wav",
  "gain": 0.8,
  "pitchVariation": 0,
  "pan": 0,
  "use": "deep boom: shockwaves, big reveals, scale",
  "pool": [
   "boom_deep.wav"
  ]
 },
 "sparkle": {
  "file": "sparkle.wav",
  "gain": 0.35,
  "pitchVariation": 0.05,
  "pan": 0.3,
  "use": "magic glints, small positive reveals",
  "pool": [
   "sparkle.wav"
  ]
 },
 "heartbeat": {
  "file": "heartbeat.wav",
  "gain": 0.75,
  "pitchVariation": 0,
  "pan": 0,
  "use": "fear / tension beats",
  "pool": [
   "heartbeat.wav"
  ]
 },
 "stamp": {
  "file": "stamp.wav",
  "gain": 0.75,
  "pitchVariation": 0.02,
  "pan": 0,
  "use": "evidence slam, verdict, 'confirmed' / 'not canon' stamps",
  "pool": [
   "stamp.wav"
  ]
 },
 "page": {
  "file": "page_turn.wav",
  "gain": 0.45,
  "pitchVariation": 0.04,
  "pan": 0.15,
  "use": "manga page / document turn",
  "pool": [
   "page_turn.wav"
  ]
 },
 "drone": {
  "file": "drone_dark.wav",
  "gain": 0.3,
  "pitchVariation": 0,
  "pan": 0,
  "use": "dark ambient bed under mystery sections (8 s)",
  "pool": [
   "drone_dark.wav"
  ]
 },
 "swipe": {
  "file": "swipe_fast.wav",
  "gain": 0.5,
  "pitchVariation": 0.04,
  "pan": 0.2,
  "use": "frame / card swipes, quick scene hand-offs",
  "pool": [
   "swipe_fast.wav"
  ]
 },
 "flip": {
  "file": "flip_burst.wav",
  "gain": 0.5,
  "pitchVariation": 0.03,
  "pan": 0.1,
  "use": "start of a rapid manga / image montage",
  "pool": [
   "flip_burst.wav"
  ]
 },
 "pop": {
  "file": "pop_soft.wav",
  "gain": 0.5,
  "pitchVariation": 0.08,
  "pan": 0.2,
  "use": "speech bubbles appearing",
  "pool": [
   "pop_soft.wav"
  ]
 },
 "thump": {
  "file": "thump_fall.wav",
  "gain": 0.8,
  "pitchVariation": 0,
  "pan": 0,
  "use": "a figure falling or landing, heavy landings",
  "pool": [
   "thump_fall.wav"
  ]
 },
 "stinger": {
  "file": "stinger_dark.wav",
  "gain": 0.55,
  "pitchVariation": 0,
  "pan": 0,
  "use": "jump-scare / threat reveals (use rarely)",
  "pool": [
   "stinger_dark.wav"
  ]
 }
};
