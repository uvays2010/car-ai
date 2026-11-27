import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import crypto from 'crypto';
import type { CarIdentificationResult, Language } from '../src/types/car.ts';
import { findCatalogMatch } from './store.ts';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const LANGUAGE_NAMES: Record<Language, string> = {
  uz: 'Uzbek (Latin script)',
  ru: 'Russian',
  en: 'English',
};

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isVehicle: {
      type: Type.BOOLEAN,
      description: 'True if the image clearly depicts a car, SUV, truck, coupe, or motor vehicle.',
    },
    imageQuality: {
      type: Type.STRING,
      description: 'Must be one of: "good", "fair", "poor".',
    },
    visibilityWarning: {
      type: Type.STRING,
      description:
        'Empty string if clear. Otherwise a concise warning explaining blur, darkness, cropping, heavy obstruction, or if no vehicle is visible.',
    },
    manufacturer: {
      type: Type.STRING,
      description: 'Corporate automotive manufacturer (e.g. "Mercedes-Benz Group AG", "BMW AG", or "Unknown").',
    },
    brand: {
      type: Type.STRING,
      description: 'Vehicle brand/marque name (e.g. "Mercedes-Benz", "BMW", "Toyota", or "Unknown").',
    },
    model: {
      type: Type.STRING,
      description: 'Exact model name (e.g. "E-Class", "5 Series", "911", "Land Cruiser", or "Unknown").',
    },
    generation: {
      type: Type.STRING,
      description:
        'Specific chassis/generation code (e.g. "W124", "W210", "W211", "W212", "W213", "W214", "E39", "E60", "F10", "G30", "G60", "992", "J300") or "Unknown" if uncertain.',
    },
    productionYear: {
      type: Type.STRING,
      description: 'Estimated production year or range for this exact generation/facelift (e.g. "2016–2019" or "2020–2023") or "Unknown".',
    },
    bodyType: {
      type: Type.STRING,
      description: 'Body style (e.g. "Sedan", "SUV", "Coupe", "Hatchback", "Estate", "Pickup", or "Unknown").',
    },
    trim: {
      type: Type.STRING,
      description: 'Visible trim/package only if visually verifiable (e.g. "M Sport", "AMG Line", "GR Sport"), otherwise "Unknown".',
    },
    engine: {
      type: Type.STRING,
      description: 'Engine details ONLY if confirmed by visible badging or generation-exclusive powertrain (e.g. "E63 S 4.0L V8"), otherwise "Unknown". NEVER guess.',
    },
    fuelType: {
      type: Type.STRING,
      description: 'Fuel type ONLY if visually certain (e.g. EV-only model, charging port, diesel/hybrid badge), otherwise "Unknown". NEVER guess.',
    },
    transmission: {
      type: Type.STRING,
      description: 'Transmission ONLY if generation is exclusively equipped with one (e.g. "9G-TRONIC Automatic" or "Single-Speed EV"), otherwise "Unknown".',
    },
    drivetrain: {
      type: Type.STRING,
      description: 'Drivetrain ONLY if confirmed by visible badge (4MATIC, xDrive, quattro) or exclusive layout, otherwise "Unknown".',
    },
    color: {
      type: Type.STRING,
      description: 'Exterior paint color observed in the image (e.g. "Black", "Dark Metallic Blue", "Metallic Silver", "Pearl White").',
    },
    faceliftStatus: {
      type: Type.STRING,
      description: '"Pre-restyling", "Restyling / Facelift", "Initial Launch", or "Unknown".',
    },
    confidenceScore: {
      type: Type.INTEGER,
      description: 'Estimated model confidence from 0 to 99 (never 100, representing probabilistic confidence, not guaranteed accuracy).',
    },
    designElements: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '4 to 6 concrete visual clues observed (headlight geometry, DRL signature, grille shape, bumper intakes, C-pillar, Hofmeister kink, taillights, wheel arches).',
    },
    summary: {
      type: Type.STRING,
      description: 'Concise 2-3 sentence expert identification overview explaining why this exact model and generation were identified.',
    },
    candidates: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          brand: { type: Type.STRING },
          model: { type: Type.STRING },
          generation: { type: Type.STRING },
          yearRange: { type: Type.STRING },
          confidence: { type: Type.INTEGER },
          reasoning: { type: Type.STRING },
        },
        required: ['brand', 'model', 'generation', 'yearRange', 'confidence', 'reasoning'],
      },
      description: 'Top 3 ranked candidate vehicle matches with estimated confidence percentages.',
    },
  },
  required: [
    'isVehicle',
    'imageQuality',
    'visibilityWarning',
    'manufacturer',
    'brand',
    'model',
    'generation',
    'productionYear',
    'bodyType',
    'trim',
    'engine',
    'fuelType',
    'transmission',
    'drivetrain',
    'color',
    'faceliftStatus',
    'confidenceScore',
    'designElements',
    'summary',
    'candidates',
  ],
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientApiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('high demand') ||
    msg.includes('temporarily') ||
    msg.includes('ECONNRESET') ||
    msg.includes('fetch failed')
  );
}

export async function identifyVehicleFromImage(
  base64Data: string,
  mimeType: string,
  language: Language
): Promise<CarIdentificationResult> {
  const startedAt = Date.now();
  const ai = getAiClient();
  const targetLang = LANGUAGE_NAMES[language] || 'English';

  const systemInstruction = `You are CAR AI, an elite automotive forensic vision specialist.
Your primary mission is to identify the EXACT vehicle brand, model, chassis generation code, and restyling/facelift status from a single photograph—across ANY make, model, era, or region worldwide.

CRITICAL RULES:
1. GENERATION PRECISION: Never stop at just "E-Class" or "5 Series". Carefully examine headlight geometry, daytime running light (DRL) patterns, radiator grille slats/frame, lower bumper air intakes, hood creases, side mirror indicators, C-pillar / Hofmeister kink, door handles, and taillights to determine the exact chassis code:
   - Mercedes-Benz E-Class: distinguish W124 (1984-1997 boxy), W210 (1995-2002 quad-oval), W211 (2002-2009 angled oval), W212 (2009-2016 angular quad / 2013+ merged facelift), W213 (2016-2023 swept LED eyebrow), W214 (2023+ black EQ-frame + star taillights).
   - BMW 5 Series: distinguish E39, E60, F10, G30, G60.
   - Apply the same chassis-code rigor across ALL marques: Porsche (991, 992), Toyota (J200, J300, XV70), Audi (C7, C8, B9), Chevrolet (Cobalt, Lacetti, Monza, Malibu XL, Tracker, Equinox), Hyundai/Kia, BYD, Chery, Zeekr, Lexus, Bugatti, Lamborghini, Lada, etc.
2. ZERO HALLUCINATION POLICY: NEVER invent or guess unverified specifications as fact!
   - If engine, fuelType, transmission, drivetrain, or trim cannot be visually verified from badges (e.g., E63, 530i, xDrive, 4MATIC), charging ports, exhaust configuration, or generation-exclusive mechanics, output exactly "Unknown".
3. IMAGE QUALITY & NON-VEHICLE CHECK:
   - If the photo does not contain a car, set isVehicle=false, confidenceScore=0, brand="Unknown", model="Unknown", generation="Unknown", and write a clear visibilityWarning.
   - If blurry, dark, heavily cropped, or obstructed, set imageQuality="fair" or "poor" and provide a helpful visibilityWarning.
4. CANDIDATES: Always provide up to 3 ranked probabilistic candidates with realistic estimated confidence percentages (e.g., 87%, 9%, 4%).
5. LANGUAGE: Write "summary", "visibilityWarning", "designElements", "color", "bodyType", "faceliftStatus", and candidate "reasoning" naturally in ${targetLang}. Keep "brand", "model", "generation", and "Unknown" clean and standard (always use the literal English word "Unknown" when unknown so the frontend can localize it consistently).`;

  const contents = {
    parts: [
      {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      },
      {
        text: `Analyze this image carefully. Identify the exact vehicle brand, model, chassis generation code, facelift/restyling status, and visually verifiable specifications. Respond strictly in JSON matching the schema.`,
      },
    ],
  };

  const attempts: Array<{ model: string; thinkingLevel?: ThinkingLevel; delayMs: number }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.MEDIUM, delayMs: 0 },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 700 },
    { model: 'gemini-3.1-flash-lite', delayMs: 1200 },
  ];

  let responseText = '';
  let lastError: unknown = null;

  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await sleep(attempt.delayMs);
    }
    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          ...(attempt.thinkingLevel
            ? { thinkingConfig: { thinkingLevel: attempt.thinkingLevel } }
            : {}),
        },
      });
      responseText = (response.text ?? '').trim();
      if (responseText) break;
    } catch (err: unknown) {
      lastError = err;
      if (!isTransientApiError(err)) {
        throw err;
      }
    }
  }

  if (!responseText) {
    throw lastError || new Error('AI service is temporarily busy. Please try again.');
  }

  const rawText = responseText;
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawText) as Record<string, unknown>;
  } catch {
    throw new Error('AI returned an invalid JSON payload. Please try again with a clearer image.');
  }

  const brand = String(parsed.brand || 'Unknown');
  const model = String(parsed.model || 'Unknown');
  const generation = String(parsed.generation || 'Unknown');
  const catalogMatch = findCatalogMatch(brand, model, generation);

  const rawCandidates = Array.isArray(parsed.candidates) ? parsed.candidates : [];
  const candidates = rawCandidates.slice(0, 3).map((c) => {
    const item = c as Record<string, unknown>;
    return {
      brand: String(item.brand || 'Unknown'),
      model: String(item.model || 'Unknown'),
      generation: String(item.generation || 'Unknown'),
      yearRange: String(item.yearRange || 'Unknown'),
      confidence: Math.min(99, Math.max(0, Number(item.confidence || 0))),
      reasoning: String(item.reasoning || ''),
    };
  });

  const rawQuality = String(parsed.imageQuality || 'good').toLowerCase();
  const imageQuality = rawQuality === 'poor' || rawQuality === 'fair' ? rawQuality : 'good';
  const warningStr = String(parsed.visibilityWarning || '').trim();

  const latencyMs = Date.now() - startedAt;

  return {
    id: `scan-${crypto.randomUUID().slice(0, 10)}`,
    isVehicle: Boolean(parsed.isVehicle ?? true),
    imageQuality,
    visibilityWarning: warningStr.length > 0 ? warningStr : null,
    manufacturer: String(parsed.manufacturer || 'Unknown'),
    brand,
    model,
    generation,
    productionYear: String(parsed.productionYear || 'Unknown'),
    bodyType: String(parsed.bodyType || 'Unknown'),
    trim: String(parsed.trim || 'Unknown'),
    engine: String(parsed.engine || 'Unknown'),
    fuelType: String(parsed.fuelType || 'Unknown'),
    transmission: String(parsed.transmission || 'Unknown'),
    drivetrain: String(parsed.drivetrain || 'Unknown'),
    color: String(parsed.color || 'Unknown'),
    faceliftStatus: String(parsed.faceliftStatus || 'Unknown'),
    confidenceScore: Math.min(99, Math.max(0, Number(parsed.confidenceScore ?? 0))),
    designElements: Array.isArray(parsed.designElements)
      ? parsed.designElements.map((x) => String(x)).slice(0, 8)
      : [],
    summary: String(parsed.summary || ''),
    candidates,
    catalogMatch,
    analyzedAt: new Date().toISOString(),
    latencyMs,
  };
}

export async function testAiConnection(): Promise<{
  ok: boolean;
  model: string;
  latencyMs: number;
  message: string;
}> {
  const startedAt = Date.now();
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      model: 'gemini-4-hydrogen',
      latencyMs: 0,
      message: 'GEMINI_API_KEY is missing from server environment.',
    };
  }
  try {
    const ai = getAiClient();
    const res = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: 'Reply with OK',
    });
    return {
      ok: Boolean(res.text),
      model: 'gemini-4-hydrogen',
      latencyMs: Date.now() - startedAt,
      message: 'Vision AI endpoint responded normally.',
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown connection error';
    return {
      ok: false,
      model: 'gemini-4-hydrogen',
      latencyMs: Date.now() - startedAt,
      message: msg,
    };
  }
}
