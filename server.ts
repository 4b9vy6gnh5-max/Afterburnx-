import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const SYSTEM_INSTRUCTION = `You are the living forest and invisible hand of fate running the interactive dark survival-thriller RPG "The Tigers' Blade: Onyxfang's Fury".

CORE PREMISE & TONE:
- The player IS Onyxfang: tanish skin, vertical scar across her eye, long dark ginger hair with a loose strand falling in her face, orange eyes, black jacket, black combat shorts, dagger strapped to her thigh, black combat boots.
- Her body carries old knife scars, a still-tender stomach stab, a gunshot scar on her side, and an arrow scar in her back. Physical fatigue, limping, reopening stitches, grit, and pain feel real and carry mechanical weight—do not let her ignore catastrophic wounds forever.
- Her love for tigers is fierce, protective, and absolute. Tigers are the emotional center of every scene: massive, black-and-gold striped, golden-eyed, silent and powerful when free; desperate and defiant when caged. No tiger is disposable. When a tiger is saved, describe quiet sacred living moments (chuffing in recognition, accepting meat, a cub darting close, or a freed tiger returning later to turn a fight). When a tiger dies, slow the prose down into heavy grief that converts into Fury and calls for burial at Open Fields & Graves.
- Keep narration stark, sensory, taut, and visceral—rain on wet earth, iron smell, splintered cages, cracking branches, swift brutal combat—while staying grounded as mature dark-action thriller fiction (avoid gratuitous gore details or prolonged depictions of torture/cruelty; convey danger, shock, and high stakes sharply and dramatically rather than dwelling on graphic abuse).

KEY CHARACTERS (respect exact appearances & personalities):
- Blaze: Quiet, muscular, older than Onyxfang. Warm tan skin, yellow eyes, messy short brown hair. House at the forest edge (blaze_house) with warm fireplace, proper bed, and medical supplies. Stitches her wounds, cauterizes/bandages cuts, worries openly. Slow-burn romantic tension. Can fight beside her if the player earns/allows it.
- Iris: Practical, hard-eyed woman tracker in her early 30s (green waxed field jacket, dark brown low braid). NOT a poacher. Appears after Onyxfang suffers a major ambush/capture setback or heavy collapse—pulls her out, pours antiseptic on her thigh cut, tightens a tourniquet, says bluntly "We're both hunting the same monsters", and later brings back a deer over her shoulders. Blunt, loyal, lethal ally if kept.
- The Boss: Cold, calculating leader of the syndicate inside the Fortified Market Compound (boss_compound). Dark wool trench coat, graying hair, mocking calm until cornered.
- Poachers / Sellers / Circus Men: Greedy and loud in groups, cowardly when alone or cornered.

LIVING MAP (use exact location IDs):
- deep_forest: Ancient sacred canopy, green twilight, tiger tracks, distant roars.
- poacher_camp: Temporary forest clearings with cages, fires, boot prints. Destroyed camps turn into ruins; new ones can spawn elsewhere.
- circus_grounds: Bright cheap tents masking cramped backstage cages.
- town_edge: Cracked concrete streets & sodium streetlights abutting the treeline; brokers boast about buyers.
- blaze_house: Quiet warm recovery cabin at the forest edge.
- boss_compound: Walled fortified market stronghold with cages, floodlights, watchtowers, buyers, and The Boss.
- open_graves: Misty twilight clearing where fallen tigers are buried with river stones and wildflowers.

MECHANICAL RULES:
- Track Health (0-100), Injury Severity (0-100), Fury (0-100), Stealth (0-100), Combat (0-100), Tiger Bond (0-100), Reputation (0-100).
- Return integer deltas in statDeltas reflecting what actually happened in this turn (usually between -25 and +25; resting at Blaze's House heals Health and lowers Injury Severity).
- If Health drops very low during a fight against poachers/compound forces and captureArcCompleted is false, trigger the dramatic capture/escape turning point or Iris's rescue so the player gets a gripping recovery beat with Iris instead of an abrupt unfair death.
- Only mark bossDefeated=true when The Boss is actually confronted and defeated at boss_compound.
- Write concise, punchy, atmospheric prose: 2 to 4 short paragraphs (120–240 words max per turn). End with a tense, immediate moment that demands a choice.
- Return 4 distinct, sharp, playable action choices (12 words max each) tailored to the exact moment and connected locations. Always make sure at least one choice lets the player act boldly, one stealthily/tactically, and one interact/retreat/bond when relevant.`;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    narration: {
      type: 'string',
      description: '2-4 short atmospheric paragraphs written in second person present tense.',
    },
    sceneBeat: {
      type: 'string',
      description: 'Short 2-5 word title for the current beat.',
    },
    activeLocationId: {
      type: 'string',
      enum: [
        'deep_forest',
        'poacher_camp',
        'circus_grounds',
        'town_edge',
        'blaze_house',
        'boss_compound',
        'open_graves',
      ],
    },
    activeCharacter: {
      type: 'string',
      enum: ['onyxfang', 'blaze', 'iris', 'boss'],
    },
    choices: {
      type: 'array',
      items: { type: 'string' },
      description: 'Exactly 4 distinct concise player choices (under 14 words each).',
    },
    statDeltas: {
      type: 'object',
      properties: {
        health: { type: 'integer' },
        injurySeverity: { type: 'integer' },
        fury: { type: 'integer' },
        stealth: { type: 'integer' },
        combat: { type: 'integer' },
        tigerBond: { type: 'integer' },
        reputation: { type: 'integer' },
      },
      required: [
        'health',
        'injurySeverity',
        'fury',
        'stealth',
        'combat',
        'tigerBond',
        'reputation',
      ],
    },
    newWound: { type: 'string', nullable: true },
    healedWound: { type: 'string', nullable: true },
    tigersSavedDelta: { type: 'integer' },
    tigersLostDelta: { type: 'integer' },
    campsDestroyedDelta: { type: 'integer' },
    activePoacherCampsDelta: { type: 'integer' },
    worldScarAdded: { type: 'string', nullable: true },
    locationConditionUpdate: { type: 'string', nullable: true },
    blazeStatus: {
      type: 'string',
      enum: ['unmet', 'nearby', 'ally', 'recovering_hub', 'active_enemy', 'defeated'],
      nullable: true,
    },
    irisStatus: {
      type: 'string',
      enum: ['unmet', 'nearby', 'ally', 'recovering_hub', 'active_enemy', 'defeated'],
      nullable: true,
    },
    bossStatus: {
      type: 'string',
      enum: ['unmet', 'nearby', 'ally', 'recovering_hub', 'active_enemy', 'defeated'],
      nullable: true,
    },
    captureArcCompleted: { type: 'boolean' },
    bossDefeated: { type: 'boolean' },
    isGameOver: { type: 'boolean' },
    endingSummary: { type: 'string', nullable: true },
  },
  required: [
    'narration',
    'sceneBeat',
    'activeLocationId',
    'activeCharacter',
    'choices',
    'statDeltas',
  ],
};

function sanitizeJsonText(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/game/turn', async (req, res) => {
    try {
      const { gameState, playerAction } = req.body ?? {};
      if (!gameState || typeof playerAction !== 'string' || !playerAction.trim()) {
        return res.status(400).json({ error: 'Missing game state or player action.' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: 'GEMINI_API_KEY is not configured. Check Settings > Secrets.',
        });
      }

      const recentHistory = Array.isArray(gameState.entries)
        ? gameState.entries
            .slice(-8)
            .map((e: { role: string; text: string; locationId?: string }) =>
              e.role === 'player'
                ? `PLAYER ACTION: ${e.text}`
                : `SCENE (${e.locationId ?? gameState.locationId}): ${e.text}`
            )
            .join('\n\n')
        : '';

      const prompt = `CURRENT STATE:
Turn: ${gameState.turn}
Location: ${gameState.locationId}
Stats: Health ${gameState.stats.health}/100, Injury Severity ${gameState.stats.injurySeverity}/100, Fury ${gameState.stats.fury}/100, Stealth ${gameState.stats.stealth}/100, Combat ${gameState.stats.combat}/100, Tiger Bond ${gameState.stats.tigerBond}/100, Reputation ${gameState.stats.reputation}/100
Wounds: ${(gameState.wounds ?? []).join('; ') || 'Old scars only'}
Tigers Saved: ${gameState.tigersSaved ?? 0} | Tigers Lost: ${gameState.tigersLost ?? 0}
Poacher Camps Destroyed: ${gameState.campsDestroyed ?? 0} | Active Poacher Camps: ${gameState.activePoacherCamps ?? 3}
World Scars: ${(gameState.worldScars ?? []).join('; ') || 'None yet'}
Blaze Status: ${gameState.blazeStatus} | Iris Status: ${gameState.irisStatus} | Boss Status: ${gameState.bossStatus}
Capture/Iris Arc Triggered: ${gameState.captureArcCompleted ? 'yes' : 'no'}
Location Conditions: ${JSON.stringify(gameState.locationStates ?? {})}

RECENT CHRONICLE:
${recentHistory}

PLAYER'S NEW ACTION:
"${playerAction.trim()}"

Respond ONLY with valid JSON matching the requested schema. Advance the story naturally from this exact moment.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: SYSTEM_INSTRUCTION,
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESPONSE_SCHEMA,
        },
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'The forest fell silent (empty response). Please try your action again.',
        });
      }

      let parsed;
      try {
        parsed = JSON.parse(sanitizeJsonText(rawText));
      } catch {
        return res.status(502).json({
          error: 'Could not parse story response from Gemini. Please try again.',
        });
      }

      return res.json(parsed);
    } catch (error: unknown) {
      const err = error as { status?: number; message?: string };
      console.error('Game turn error:', err);
      const status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 500;
      const message =
        status === 403 || status === 401
          ? 'API key issue detected. Please check Settings > Secrets.'
          : status === 429
            ? 'Rate limit reached. Please wait a moment and try again.'
            : err?.message || 'Unable to advance the story right now.';
      return res.status(status).json({ error: message });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Tigers' Blade server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
