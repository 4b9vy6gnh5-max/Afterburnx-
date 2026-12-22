import { WORLD_LOCATIONS } from '../data/world';
import type {
  ActiveCharacterId,
  GameState,
  LocationId,
  NpcStatus,
  StatDeltas,
  TurnApiResponse,
} from '../types/game';

export interface StoryChoice {
  id: string;
  label: string;
  nextSceneId?: string;
  actionType?: 'travel' | 'scene' | 'custom';
}

interface SceneResult {
  narration: string;
  sceneBeat: string;
  activeLocationId: LocationId;
  activeCharacter: ActiveCharacterId;
  choices: string[];
  statDeltas: StatDeltas;
  newWound?: string | null;
  healedWound?: string | null;
  tigersSavedDelta?: number;
  tigersLostDelta?: number;
  campsDestroyedDelta?: number;
  activePoacherCampsDelta?: number;
  worldScarAdded?: string | null;
  locationConditionUpdate?: string | null;
  blazeStatus?: NpcStatus | null;
  irisStatus?: NpcStatus | null;
  bossStatus?: NpcStatus | null;
  captureArcCompleted?: boolean;
  bossDefeated?: boolean;
  isGameOver?: boolean;
  endingSummary?: string | null;
}

function includesAny(text: string, words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

function buildForestScene(state: GameState, action: string): SceneResult {
  const a = action.toLowerCase();

  if (state.turn === 1 && includesAny(a, ['signal', 'fern', 'melt', 'silently'])) {
    return {
      narration: `You drop your chin once and click your tongue low—the quiet warning the tigress knows. Her ears flatten, golden eyes holding yours for a heartbeat before she nudges her cub by the scruff and vanishes into the dripping ferns without snapping a single twig.

You press low beside a mossy root, the stitched stab wound along your stomach pulling tight as you crouch. Twenty yards ahead, two men push through the wet brush carrying heavy bolt cutters and a coiled rope. The nearest one mutters through cheap tobacco smoke.

"Tracks are fresh," the second whispers, swinging a flashlight beam right past your boots. "Boss wants the cub alive. Drop the mother if she charges."

They step down into the narrow ravine below you—backs exposed, separated by ten feet of slick pine needles.`,
      sceneBeat: 'Shadow in the Ravine',
      activeLocationId: 'deep_forest',
      activeCharacter: 'onyxfang',
      choices: [
        'Drop behind the rear man and take him out silently with your dagger',
        'Trail them quietly back to their hidden eastern poacher camp',
        'Throw a stone into the ferns to split them apart',
        'Lead the mother further away toward Blaze’s house at the forest edge',
      ],
      statDeltas: { health: 0, injurySeverity: 2, fury: 10, stealth: 5, tigerBond: 6, reputation: 2 },
      locationConditionUpdate: 'Mother & cub hidden · Two poachers in the ravine',
    };
  }

  if (state.turn === 1 && includesAny(a, ['step between', 'ambush', 'draw', 'lead poacher'])) {
    return {
      narration: `You don’t run. You step straight across the damp moss, dagger drawn low against your thigh, placing yourself cleanly between the mother and the game trail. Behind you, the tigress rumbles once—a warning vibration you feel in your ribs—and tucks her cub behind the hollow roots.

The lead poacher rounds the bend with his rifle slung lazily and freezes when your orange eyes catch the green twilight. Before he can shout, you close the distance in two silent strides. Steel flashes once; he hits the wet ferns without firing a shot.

His partner panics, firing wildly into the canopy before stumbling backward through the briars. Hot lead tears a shallow burning crease along your shoulder—stinging hard—and he bolts screaming toward the eastern clearings.`,
      sceneBeat: 'First Blood Under the Canopy',
      activeLocationId: 'deep_forest',
      activeCharacter: 'onyxfang',
      choices: [
        'Chase the fleeing poacher straight into his eastern camp',
        'Check on the mother and cub before the blood draws more men',
        'Wrap the shoulder graze and head to Blaze’s house to stitch up',
        'Bury the warning clean and search the fallen man’s pack for maps',
      ],
      statDeltas: { health: -12, injurySeverity: 10, fury: 14, combat: 6, tigerBond: 8, reputation: 12 },
      newWound: 'Grazed gunshot burn across upper shoulder',
      tigersSavedDelta: 1,
      locationConditionUpdate: 'Blood stains the ferns · Poachers alerted',
    };
  }

  if (includesAny(a, ['drop behind', 'silence', 'take him out', 'knife', 'dagger', 'kill'])) {
    return {
      narration: `You slip down the wet bank like smoke. The rear man hears nothing until your hand closes over his jaw and the cold edge of your dagger settles against his throat. He goes limp into the moss without a sound.

The second turns a beat too late, bolt cutters clattering to the mud. He raises his hands, suddenly small and shaking beneath the ancient trees. "Wait—wait, I just haul the cages! The auction compound is east—east past the ridge!"

You take his radio, smash it under your boot, and leave the clearing cold and quiet. Behind you, the mother tiger steps briefly from the ferns, watching you with unblinking golden eyes before vanishing into the deeper green.`,
      sceneBeat: 'Silent Reckoning',
      activeLocationId: 'deep_forest',
      activeCharacter: 'onyxfang',
      choices: [
        'Follow the captured radio trail straight to the Poacher Camps',
        'Track down the Circus Grounds at the forest edge',
        'Visit Open Fields & Graves before the next hunt',
        'Rest briefly at Blaze’s house to keep your stitches dry',
      ],
      statDeltas: { health: -4, injurySeverity: 3, fury: 8, stealth: 6, combat: 5, tigerBond: 10, reputation: 14 },
      tigersSavedDelta: state.tigersSaved === 0 ? 1 : 0,
      worldScarAdded: 'A silent poacher patrol lost in the deep ravine',
      locationConditionUpdate: 'Quiet again · Patrol silenced',
    };
  }

  if (includesAny(a, ['stone', 'lure', 'split', 'count', 'circle wide', 'ridge', 'lead'])) {
    return {
      narration: `You arc high along the ridge, boots silent on cushioned moss, counting three sets of boot prints—two carrying rope and wire snares, the third lagging behind with a bolt-action rifle. You flick a river stone downslope into the brambles.

The snap pulls the rifleman aside instantly while the other two press forward straight into an empty patch of ferns where the mother already escaped. High above them, the canopy breathes quiet approval. Your breathing steadies, even with the old ache pulsing beneath your ribs.

From this vantage you spot three landmarks cutting scars into the forest: cooking smoke drifting from an eastern poacher camp, the faint neon glow of the circus tents, and a warm chimney curl rising from Blaze’s cabin.`,
      sceneBeat: 'Eyes on the Ridge',
      activeLocationId: 'deep_forest',
      activeCharacter: 'onyxfang',
      choices: [
        'Follow the smoke east toward the Poacher Camps',
        'Slip west toward the flickering lights of the Circus Grounds',
        'Head down to the Town Edge to listen to the brokers',
        'Check in at Blaze’s house while the trail is cool',
      ],
      statDeltas: { health: 2, injurySeverity: -2, stealth: 8, tigerBond: 6 },
      locationConditionUpdate: 'Mother & cub safely north · Three paths visible',
    };
  }

  if (includesAny(a, ['bullet', 'male', 'wound', 'check on', 'mother', 'cub', 'bond', 'search'])) {
    return {
      narration: `You kneel quietly in the green twilight. The scent of wet earth and crushed cedar settles your pulse. A deep, low chuff rolls out from behind the fallen cedar—the mother returns for a breath, resting her heavy flank near your shoulder. Her cub tumbles clumsily against your combat boot before batting at the frayed leather of your dagger strap.

Beside the fallen cedar you catch a torn scrap of canvas stamped with a market lot number and a rough charcoal route heading toward the fortified compound. Whatever patience the forest has left is running thin.

Somewhere past the eastern trees, a caged roar echoes like distant thunder.`,
      sceneBeat: 'A Chuff in the Twilight',
      activeLocationId: 'deep_forest',
      activeCharacter: 'onyxfang',
      choices: [
        'Follow the roar east into the Poacher Camps',
        'Investigate the Circus Grounds backstage cages',
        'Scout the Boss’s Fortified Compound perimeter',
        'Walk to Open Fields & Graves to honor the fallen',
      ],
      statDeltas: { health: 6, injurySeverity: -4, fury: -4, tigerBond: 12 },
      locationConditionUpdate: 'Sacred ground calm · Route to compound spotted',
    };
  }

  return {
    narration: `Daylight filters down through the ancient canopy in shafts of green twilight. Massive padded tracks cross the soft mud beside fresh boot marks, the forest taut with anticipation. Every leaf feels awake; every shadow watches the trespassers cutting into tiger ground.

Your old scars throb softly with the damp air, reminding you of every blade and bullet you already walked away from. The distant low rumble of a tiger breaks the quiet—not a challenge, but a signal.

Where do you turn the hunt next?`,
    sceneBeat: 'Heart of the Canopy',
    activeLocationId: 'deep_forest',
    activeCharacter: 'onyxfang',
    choices: [
      'Strike the eastern Poacher Camps before dark',
      'Slip behind the tents at the Circus Grounds',
      'Head to Blaze’s house to patch wounds and rest',
      'Visit Open Fields & Graves in quiet remembrance',
    ],
    statDeltas: { health: 2, tigerBond: 3 },
  };
}

function buildCaptureIrisScene(state: GameState): SceneResult {
  return {
    narration: `The ambush hits fast from the blind side. A crackling shock prod drives into your ribs before your dagger finishes clearing the sheath—muscles locking, breath tearing out as steel boots pin you to the mud. Through blurred vision, you see them haul a gaunt caged tiger forward, jolting the bars until it snarls defiantly, sparks snapping in the rain.

Darkness swallows the clearing—until cold air hits your face hours later in the ditch beyond their wire. Somehow you broke loose, or they dumped you thinking you wouldn't wake. Your thigh gash has torn open wide, soaking your black shorts dark. You try to push up and collapse hard into the wet leaves.

Then strong hands grip your shoulders—not poachers. A hard-eyed woman in a faded green waxed jacket hauls you up against her side and drags you into the pines. When your thigh gives out, she kneels, pours sharp stinging alcohol straight into the cut, and wrenches a tight cloth tourniquet above it.

"Hold still," she says flatly, gray-green eyes cold as iron. "We’re both hunting the same fucking monsters. Name’s Iris. Lean on me until we reach shelter."`,
    sceneBeat: 'Iris in the Rain',
    activeLocationId: 'deep_forest',
    activeCharacter: 'iris',
    choices: [
      'Accept Iris’s help and let her carry you toward Blaze’s house',
      'Ask Iris to fight beside you against the poacher network',
      'Push past the pain and track the truck that held the tiger',
      'Sit tight by her hidden campfire while she brings back food',
    ],
    statDeltas: { health: 18, injurySeverity: 14, fury: 22, tigerBond: 6, reputation: 8 },
    newWound: 'Reopened deep thigh cut wrapped with Iris’s tourniquet',
    irisStatus: 'ally',
    captureArcCompleted: true,
    worldScarAdded: 'Survived the syndicate ambush · Forged pact with Iris',
    locationConditionUpdate: 'Iris found you bleeding and pulled you from the dark',
  };
}

function buildPoacherCampScene(state: GameState, action: string): SceneResult {
  const a = action.toLowerCase();

  // Trigger the Iris capture/rescue arc once if heavily hurt or assaulting recklessly
  if (!state.captureArcCompleted && state.stats.health <= 38) {
    return buildCaptureIrisScene(state);
  }

  if (includesAny(a, ['torch', 'burn', 'destroy', 'fire', 'raid', 'attack', 'storm', 'fight'])) {
    const campsLeft = Math.max(0, state.activePoacherCamps - 1);
    const allyLine =
      state.irisStatus === 'ally'
        ? '\n\nIris drops from the opposite brush with a brutal efficiency—two sharp shots from the treeline scatter the gunmen before you close with your dagger.'
        : state.blazeStatus === 'ally'
          ? '\n\nBlaze flanks hard from the left, broad shoulders slamming a guard into a supply crate to buy you the split second you need.'
          : '';

    return {
      narration: `You kick over the fire ring and shove a burning branch straight under the canvas tarp. Orange flame climbs fast against the wet timber while three poachers scramble blindly for rifles, screaming over one another like trapped rats.

Your dagger moves faster than their fear. Steel opens the lead man’s coat strap and drops him hard in the mud; the second drops his rifle and sprints wildly into the dark. You wrench the iron latch free on the wooden cage and step back as a battered tigress bolts out—ribs showing under her dull coat—pausing one breathless instant to look back at you before plunging into the deep trees.${allyLine}

Behind you, black smoke curls above the clearing. This scar is finished.`,
      sceneBeat: 'Ashes in the Clearing',
      activeLocationId: 'poacher_camp',
      activeCharacter: state.irisStatus === 'ally' ? 'iris' : state.blazeStatus === 'ally' ? 'blaze' : 'onyxfang',
      choices: [
        'Track the surviving poacher straight to the Fortified Market Compound',
        'Head to Blaze’s house to clean fresh cuts and recover',
        'Check the Circus Grounds for more caged cats',
        'Follow the freed tigress into the Deep Forest',
      ],
      statDeltas: { health: -16, injurySeverity: 10, fury: 12, combat: 8, tigerBond: 14, reputation: 18 },
      newWound: state.stats.combat < 80 ? 'Soot-darkened knife slash along forearm' : null,
      tigersSavedDelta: 1,
      campsDestroyedDelta: 1,
      activePoacherCampsDelta: state.activePoacherCamps > 0 ? -1 : 0,
      worldScarAdded: `Poacher clearing burned to ash (${campsLeft} active remaining)`,
      locationConditionUpdate:
        campsLeft > 0
          ? `Ruined clearing smoking · ${campsLeft} camps still active elsewhere`
          : 'All outer poacher camps burned · Only the Boss Compound stands',
    };
  }

  if (includesAny(a, ['cage', 'unlock', 'free', 'sneak', 'stealth', 'quiet'])) {
    return {
      narration: `You stay low beneath the barbed shadow of the brush, counting two men laughing around a low campfire while empty bottles glisten in the mud. A massive male tiger paces a rusted cage ten paces away—paws scraped raw, golden eyes burning with furious defiance.

Slipping behind the canvas edge, you pry the rusted bolt open with your dagger hilt wrapped in cloth so the metal makes barely a whisper. The male pushes the gate open silently. For one charged second, his huge forehead brushes near your bruised shoulder—quiet recognition—before he charges straight toward the firelight, scattering the men in shrieking panic while you vanish back into the dark.`,
      sceneBeat: 'Golden Fury Unleashed',
      activeLocationId: 'poacher_camp',
      activeCharacter: 'onyxfang',
      choices: [
        'Strike the scattered poachers while the tiger tears through the clearing',
        'Burn the empty camp supplies before leaving',
        'Slip away toward the Circus Grounds backstage',
        'Return to the Deep Forest with your Tiger Bond stronger',
      ],
      statDeltas: { health: -5, injurySeverity: 4, fury: 8, stealth: 8, tigerBond: 18, reputation: 14 },
      tigersSavedDelta: 1,
      locationConditionUpdate: 'Caged male freed · Camp in chaos',
      worldScarAdded: 'A freed male tiger now hunts the eastern ridge',
    };
  }

  if (includesAny(a, ['ambush', 'capture', 'push'])) {
    if (!state.captureArcCompleted) {
      return buildCaptureIrisScene(state);
    }
  }

  return {
    narration: `You crouch at the ragged edge of a clearing hacked raw from the forest. Cigarette butts, coiled wire snares, and rusted iron cages stink of copper and wet smoke. Two poachers huddle near a sputtering fire talking loudly about the next shipment bound for the Boss’s compound.

Inside the nearest cage, ribs press sharp against matted orange fur—the tiger lifts its head directly toward your hiding spot, unblinking, waiting.

One careless snap of a twig will bring rifles up across the whole clearing.`,
    sceneBeat: 'Smoke and Iron Bars',
    activeLocationId: 'poacher_camp',
    activeCharacter: 'onyxfang',
    choices: [
      'Sneak behind the cage and silently pry the lock free',
      'Kick the fire into the canvas and storm the camp with your dagger',
      'Listen closely to learn routes into the Boss’s Fortified Compound',
      'Fall back to Blaze’s house if wounds feel too heavy',
    ],
    statDeltas: { fury: 8, stealth: 2 },
    locationConditionUpdate: 'Guards around fire · Caged tiger waiting',
  };
}

function buildCircusScene(state: GameState, action: string): SceneResult {
  const a = action.toLowerCase();

  if (includesAny(a, ['cut', 'unlock', 'free', 'backstage', 'release', 'storm', 'fight'])) {
    return {
      narration: `Cheap strings of yellow bulbs buzz above the mud as muffled applause leaks out from the striped big top. Behind the curtain sits a row of iron boxes so narrow the tigers inside cannot even turn around. The air hits hard—fear-sweat, dung, and old iron.

Two handlers linger by a padlock key ring, joking about the whip until your boot drives one face-first into the crate stack. The second bolts backward tripping over coiled ropes before your blade pins his coat sleeve to the tent pole. "Open them," you hiss, orange eyes burning under your loose dark ginger strand. "Every single latch."

He throws the keys shaking and sprints off into the dark. Two starved tigresses step out carefully onto the grass—wobbly, breathing hard, tasting clean night air for the first time in months—before guiding each other straight back toward the trees.`,
      sceneBeat: 'Behind the Striped Canvas',
      activeLocationId: 'circus_grounds',
      activeCharacter: 'onyxfang',
      choices: [
        'Guide the freed tigresses deep into the sanctuary forest',
        'Interrogate the trapped wagon driver about the Town Edge buyers',
        'Set the empty cages ablaze so no cat is locked here again',
        'Head to Blaze’s house to patch up and rest',
      ],
      statDeltas: { health: -8, injurySeverity: 5, fury: 10, combat: 5, tigerBond: 18, reputation: 16 },
      tigersSavedDelta: 2,
      worldScarAdded: 'Mercer’s traveling circus backstage broken open',
      locationConditionUpdate: 'Tents abandoned · Backstage cages emptied',
    };
  }

  return {
    narration: `Painted canvas strips ripple under storm clouds, glowing cheap and ugly against the dark pine wall. From the front, recorded music and distant laughter echo out. Behind the fence, shadowed silhouettes press silently against cramped iron bars—dull striped coats, ribs stark under skin.

A single handler patrols the mud with a lantern and leather whip, muttering to himself before ducking inside a rattling wagon. The path to the cage keys sits wide open—for now.`,
    sceneBeat: 'Cheap Lights, Small Cages',
    activeLocationId: 'circus_grounds',
    activeCharacter: 'onyxfang',
    choices: [
      'Slip backstage, force the keys, and free the caged tigresses',
      'Watch from the dark to see if a syndicate truck arrives',
      'Move along the wet alley toward the Town Edge brokers',
      'Slip back into the Deep Forest',
    ],
    statDeltas: { fury: 12, stealth: 3 },
  };
}

function buildTownEdgeScene(state: GameState, action: string): SceneResult {
  const a = action.toLowerCase();

  if (includesAny(a, ['corner', 'confront', 'intimidate', 'blood', 'fight', 'grab'])) {
    return {
      narration: `Rain slicks the cracked concrete beneath flickering sodium streetlights. Behind the shuttered hardware shop, two young brokers laugh openly over a phone showing a photo of a drugged tiger cub. "Easy payout," one grins. "Boss’s gate opens at midnight."

You step cleanly out of the alley shadow—black jacket soaked, eye scar gleaming under orange light, dagger resting across your palm. Their laughter dies instantly. One slips backward into a puddle trying to run; you pin the other hard against the brick wall, blade cold against his collar.

"Midnight?" you ask quietly. He babbles everything in ten terrified seconds: the north drainage culvert, the blind spot behind the western floodlight tower, and the Boss’s private room above the market cages.`,
      sceneBeat: 'Sodium Light Confession',
      activeLocationId: 'town_edge',
      activeCharacter: 'onyxfang',
      choices: [
        'Use the culvert secret to infiltrate the Boss’s Fortified Compound',
        'Strike the remaining Poacher Camps first to weaken his guards',
        'Disappear back to Blaze’s house before sirens start',
        'Retreat to the quiet shelter of the Deep Forest',
      ],
      statDeltas: { health: -4, fury: 6, stealth: 8, combat: 4, reputation: 15 },
      worldScarAdded: 'Brokers rattled at the Town Edge · North culvert intel gained',
      locationConditionUpdate: 'Street brokers fled indoors · Compound blind spot revealed',
    };
  }

  return {
    narration: `The ancient treeline ends abruptly at broken asphalt, humming neon signs, and wet gutters. Noise leaks out from a dim storefront bar where young men brag loudly about tiger pelts and live buyers from out of town.

Your boots feel foreign on concrete—cold and exposed—yet every word these men spill points directly toward the fortified market deeper inside the trees.`,
    sceneBeat: 'Concrete & Treeline',
    activeLocationId: 'town_edge',
    activeCharacter: 'onyxfang',
    choices: [
      'Corner the loud brokers in the wet alley for compound intel',
      'Eavesdrop quietly from the shadows to stay unseen',
      'Walk west along the edge back to the Circus Grounds',
      'Follow the timber road straight to Blaze’s house',
    ],
    statDeltas: { stealth: 4, fury: 6 },
  };
}

function buildBlazeHouseScene(state: GameState, action: string): SceneResult {
  const a = action.toLowerCase();

  if (includesAny(a, ['ask blaze', 'fight beside', 'join', 'recruit', 'ally', 'with you'])) {
    return {
      narration: `Blaze stands by the stone hearth, firelight tracing his warm tan jaw and messy short brown hair as he folds clean linen over the table. His yellow eyes hold yours longer than usual—worry tightening at the corners before settling into quiet resolve.

"I told you I’m tired of patching you up after you walk into hell alone," he says softly, stepping close enough that you feel the heat from his palms as he checks the bandage at your ribs. "If you’re hitting the compound, I’m coming. Not to stop you. To make sure you walk out."

He grabs his heavy matte jacket off the peg and locks the door behind you. For the first time in months, you aren’t stepping back into the rain alone.`,
      sceneBeat: 'Quiet Resolve by the Fire',
      activeLocationId: 'blaze_house',
      activeCharacter: 'blaze',
      choices: [
        'Head straight toward the Boss’s Fortified Compound with Blaze',
        'Finish burning the outer Poacher Camps together',
        'Rest one more hour by the hearth to heal completely',
        'Check on the quiet graves before the final push',
      ],
      statDeltas: { health: 22, injurySeverity: -24, fury: -6, combat: 6, tigerBond: 4 },
      blazeStatus: 'ally',
      healedWound: state.wounds.length > 4 ? state.wounds[state.wounds.length - 1] : null,
      locationConditionUpdate: 'Fire banked · Blaze fighting beside you',
    };
  }

  return {
    narration: `Warm cedar air meets you the moment the heavy timber door swings inward—the sharpest contrast imaginable to wet mud and iron. Blaze crosses the room immediately without a lecture, yellow eyes dropping straight to the dark wet fabric along your side.

He eases you onto the bed edge, heats a clean sewing needle beside the crackling fireplace, and works patiently through the worst of your cuts. When you flinch at the sting, his hand rests steady and warm on your shoulder. "You never stop," he murmurs, wrapping fresh clean gauze tight around your ribs. "Just stay here till the bleeding stops. Please."

The ache dulls into a manageable throb. Clean dry sheets and crackling firelight give your body its first real rest in days.`,
    sceneBeat: 'Firelight & Stitches',
    activeLocationId: 'blaze_house',
    activeCharacter: 'blaze',
    choices: [
      'Ask Blaze to fight beside you against the Boss’s compound',
      'Return to the Deep Forest while your strength is fresh',
      'Head back out to destroy any remaining Poacher Camps',
      'Visit Open Fields & Graves in the quiet mist',
    ],
    statDeltas: { health: 34, injurySeverity: -28, fury: -10 },
    healedWound:
      state.wounds.length > 4 ? state.wounds[state.wounds.length - 1] : 'Fresh bleeding slowed',
    blazeStatus: state.blazeStatus === 'ally' ? 'ally' : 'recovering_hub',
    locationConditionUpdate: 'Warm hearth · Stitches clean and bandaged',
  };
}

function buildGravesScene(state: GameState): SceneResult {
  const lostText =
    state.tigersLost > 0
      ? `The newest mound sits dark beside the river stones—wild orange blossoms still clinging to the damp mist. You press your palm into the cool earth, remembering the weight of a body going still and golden eyes dimming beneath the rain.`
      : `Two old mounds rest peacefully beneath the pines, river stones smooth with dew and bright clusters of wildflowers pushing up through the fog. You vowed there wouldn’t be a third.`;

  return {
    narration: `Mist drifts knee-high through the clearing, wrapping the pines in heavy poetic silence. ${lostText}

Grief doesn’t soften you—it hardens right into steel beneath your ribs. Every scar you wear belongs to this meadow. Every name the poachers forgot stays carved into your memory until the compound burns.

When you rise and slide your dagger back cleanly into its thigh strap, your focus is razor sharp.`,
    sceneBeat: 'Wildflowers in the Fog',
    activeLocationId: 'open_graves',
    activeCharacter: 'onyxfang',
    choices: [
      'March straight toward the Boss’s Fortified Market Compound',
      'Hunt down the remaining outer Poacher Camps',
      'Return quietly to the living Deep Forest',
      'Rest briefly at Blaze’s house before the storm',
    ],
    statDeltas: { health: 4, fury: 18, tigerBond: 12, combat: 4 },
    locationConditionUpdate: 'Wildflowers placed · Grief forged into resolve',
  };
}

function buildBossCompoundScene(state: GameState, action: string): SceneResult {
  const a = action.toLowerCase();

  // If the player barges straight into the compound early with low health/prep, trigger Iris rescue!
  if (!state.captureArcCompleted && (state.stats.health < 45 || (state.turn < 4 && state.tigersSaved === 0))) {
    return buildCaptureIrisScene(state);
  }

  if (includesAny(a, ['confront', 'boss', 'throat', 'final', 'finish', 'kill', 'storm', 'free all', 'culvert', 'lights'])) {
    const hasBlaze = state.blazeStatus === 'ally';
    const hasIris = state.irisStatus === 'ally';
    const hasTigers = state.tigersSaved >= 2;

    const alliesDesc = [
      hasBlaze ? 'Blaze clears the lower catwalk beside you, refusing to let a single guard flank your back.' : '',
      hasIris ? 'Iris cuts the tower spotlight with dead-eye fire and drops the steel lever on the cage row.' : '',
      hasTigers ? 'Out of the mist at the broken culvert pours the thunder of freed tigers—massive striped shadows crashing straight into the scattering guards.' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return {
      narration: `Rain hisses against the floodlights as the compound erupts. Alarms scream across razor wire, buyers sprinting blindly for their trucks while steel cages rattle free down the central row. ${alliesDesc || 'You move alone through blinding white light and rolling smoke—wounds screaming, orange eyes locked on the upper gallery.'}

Inside the dry steel room above the market sits The Boss in his tailored wool coat. His smirk falters the instant your soaked silhouette fills the doorway, eye scar dark, dagger wet and low. He reaches slowly for a pistol on the table—and never finishes the draw.

Your blade closes the argument in one clean, irreversible breath. Outside, heavy black-and-gold shapes pour silently past the ruined gate back toward the green twilight. The compound burns behind you, smoke drifting for miles.`,
      sceneBeat: 'The Syndicate Falls',
      activeLocationId: 'boss_compound',
      activeCharacter: 'boss',
      choices: [
        'Lead the freed tigers home into the Deep Forest',
        'Walk back toward Blaze’s house at dawn',
        'Visit Open Fields & Graves with the war finally over',
        'Roam the quiet scarred forest with Iris and Blaze',
      ],
      statDeltas: { health: -14, injurySeverity: 8, fury: 10, combat: 10, tigerBond: 25, reputation: 35 },
      tigersSavedDelta: 4,
      campsDestroyedDelta: 1,
      activePoacherCampsDelta: -state.activePoacherCamps,
      bossStatus: 'defeated',
      bossDefeated: true,
      worldScarAdded: 'Fortified Market Compound burned to hollow steel and ash',
      locationConditionUpdate: 'Compound destroyed · Syndicate leader defeated',
      endingSummary: `The Boss is dead, the market cages lie twisted open, and ${state.tigersSaved + 4} tigers walk free beneath the ancient canopy.${hasBlaze ? ' Blaze stands steady beside you at dawn.' : ''}${hasIris ? ' Iris nods once from the ridge, hunting partners for life.' : ''} The forest finally breathes again.`,
    };
  }

  return {
    narration: `Razor wire glistens under glaring white floodlights. Watchtowers sweep across mud churned deep by trucks while armed guards pace the upper catwalks. Through the gaps in the rusted wall you see rows of iron cages lined up like a meat market—buyers strolling between them, negotiating prices over living tigers.

Every instinct screams to vault straight in, dagger drawn. The power generator hums behind the western fence; the drainage culvert runs low along the north mud; and the upper office window glows amber where The Boss watches everything unfold.`,
    sceneBeat: 'Walls of Wire & Light',
    activeLocationId: 'boss_compound',
    activeCharacter: 'boss',
    choices: [
      'Slip through the culvert, cut the floodlights, and confront The Boss',
      'Free the lined-up cages first and turn the compound into chaos',
      'Storm straight up the steel stairs for the final confrontation',
      'Pull back to Blaze’s house or recruit allies first',
    ],
    statDeltas: { fury: 14, stealth: 2 },
  };
}

export function runLocalGameTurn(state: GameState, rawAction: string): TurnApiResponse {
  const action = rawAction.trim();
  const a = action.toLowerCase();

  // Explicit travel commands first
  let targetLoc: LocationId = state.locationId;
  if (includesAny(a, ['blaze', 'cabin', 'house', 'fireplace', 'stitch'])) {
    targetLoc = 'blaze_house';
  } else if (includesAny(a, ['grave', 'meadow', 'bur', 'memorial', 'flower', 'open field'])) {
    targetLoc = 'open_graves';
  } else if (includesAny(a, ['circus', 'tent', 'wagon'])) {
    targetLoc = 'circus_grounds';
  } else if (includesAny(a, ['town', 'street', 'concrete', 'broker', 'alley'])) {
    targetLoc = 'town_edge';
  } else if (includesAny(a, ['compound', 'fortified', 'boss', 'market', 'culvert', 'watchtower', 'confrontation', 'steel stairs'])) {
    targetLoc = 'boss_compound';
  } else if (includesAny(a, ['poacher camp', 'eastern camp', 'smoke east', 'remaining camp', 'clearing', 'truck', 'camp'])) {
    targetLoc = 'poacher_camp';
  } else if (includesAny(a, ['deep forest', 'sanctuary', 'into the trees', 'canopy', 'home'])) {
    targetLoc = 'deep_forest';
  }

  // Handle Iris camp recovery beat if Iris just rescued Onyxfang
  if (state.activeCharacter === 'iris' && includesAny(a, ['deer', 'campfire', 'sit tight', 'food', 'ask iris', 'fight beside'])) {
    return {
      narration: `Iris returns before dawn carrying a whole deer slung across her shoulders, mud dried to her knees and not a flicker of strain in her sharp gray-green eyes. She drops it cleanly by the shielded fire and passes you a tin cup of boiled water.

"The east ridge clears out before noon if we hit them before the trucks roll," she says bluntly, wiping her knife on her canvas jacket. "You're tough as hell, Onyxfang—even bleeding out you didn't beg. Say the word and I walk straight into that compound beside you."`,
      sceneBeat: 'Venison & Steel',
      activeLocationId: 'deep_forest',
      activeCharacter: 'iris',
      choices: [
        'Keep Iris beside you and strike the Poacher Camps',
        'Head straight to the Boss’s Fortified Compound with Iris',
        'Stop by Blaze’s house to patch the thigh wound properly',
        'Walk to Open Fields & Graves before resuming the hunt',
      ],
      statDeltas: { health: 24, injurySeverity: -16, combat: 6, fury: 6 },
      irisStatus: 'ally',
      locationConditionUpdate: 'Iris armed and traveling beside you',
    };
  }

  let result: SceneResult;
  switch (targetLoc) {
    case 'blaze_house':
      result = buildBlazeHouseScene(state, action);
      break;
    case 'open_graves':
      result = buildGravesScene(state);
      break;
    case 'circus_grounds':
      result = buildCircusScene(state, action);
      break;
    case 'town_edge':
      result = buildTownEdgeScene(state, action);
      break;
    case 'boss_compound':
      result = buildBossCompoundScene(state, action);
      break;
    case 'poacher_camp':
      result = buildPoacherCampScene(state, action);
      break;
    case 'deep_forest':
    default:
      result = buildForestScene(state, action);
      break;
  }

  // Safety check so travel updates feel faithful even when jumping via map
  if (targetLoc !== state.locationId && a.startsWith('travel to ')) {
    const loc = WORLD_LOCATIONS[targetLoc];
    if (!result.sceneBeat) {
      result.sceneBeat = loc.shortName;
    }
  }

  return {
    narration: result.narration,
    sceneBeat: result.sceneBeat,
    activeLocationId: result.activeLocationId,
    activeCharacter: result.activeCharacter,
    choices: result.choices,
    statDeltas: result.statDeltas,
    newWound: result.newWound ?? null,
    healedWound: result.healedWound ?? null,
    tigersSavedDelta: result.tigersSavedDelta ?? 0,
    tigersLostDelta: result.tigersLostDelta ?? 0,
    campsDestroyedDelta: result.campsDestroyedDelta ?? 0,
    activePoacherCampsDelta: result.activePoacherCampsDelta ?? 0,
    worldScarAdded: result.worldScarAdded ?? null,
    locationConditionUpdate: result.locationConditionUpdate ?? null,
    blazeStatus: result.blazeStatus ?? null,
    irisStatus: result.irisStatus ?? null,
    bossStatus: result.bossStatus ?? null,
    captureArcCompleted: Boolean(result.captureArcCompleted),
    bossDefeated: Boolean(result.bossDefeated),
    isGameOver: Boolean(result.isGameOver),
    endingSummary: result.endingSummary ?? null,
  };
}
