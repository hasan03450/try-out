export interface PromptOptions {
  language: string;
  style: string;
  extraPrompt?: string;
}

export function buildPrompt({ language, style, extraPrompt }: PromptOptions): string {
  const extraClause = extraPrompt?.trim() ? `\nADDITIONAL FOCUS: ${extraPrompt.trim()}.\n` : '';
  const isArabic = language === 'Arabic';

  const rtlNote = isArabic
    ? `\nCRITICAL LANGUAGE & LAYOUT RULES:
- ALL text MUST be in Arabic script (العربية), written right-to-left
- Use elegant, professional Arabic typography (bold sans-serif for headings, clean sans for body)
- The main title should be large and prominent, placed prominently (typically top-right area)
- Feature labels with icons should align right-to-left
- Numbers can stay in either Arabic-Indic (٠١٢٣) or Western (0123) — match what looks most professional
- DO NOT mix Arabic with other scripts unnecessarily — model numbers (e.g. "CVT 3300 B") and brand name can stay in Latin\n`
    : `\nALL text on the poster MUST be in ${language}. Use professional, clean typography appropriate for ${language}.\n`;

  return `You are creating a professional e-commerce product marketing poster, in the polished style used by major appliance brands like Orbegozo, Philips, or Bosch for their product catalogs.

THE ATTACHED IMAGE IS THE EXACT PRODUCT. You MUST use this exact product in the poster — do NOT redesign, redraw, or alter the product itself. Keep its shape, colors, branding, buttons, and all details IDENTICAL to the attached photo. Treat it as a real product photo that you are placing into a marketing layout.

POSTER COMPOSITION:
- Portrait orientation (3:4 aspect ratio), square or near-square works too
- The product should be the visual hero — large, clearly visible, well-lit, set in a realistic contextual environment (e.g. modern home interior, kitchen, living room) that matches the product type
- Add a tasteful subtle background scene that complements but does NOT distract from the product
- Include a brand badge area (top corner) — leave space for it but you don't need to invent a logo, you can write "BRAND" placeholder text or leave the area subtly defined
- Add 4-6 feature highlight icons arranged in a clean column on one side, each with a minimalist line-icon and 1-2 lines of label text
- Include a clear product title and model number area (top)
- Include a short marketing tagline at the bottom
- Use a professional color palette — clean whites, warm neutrals, with one tasteful accent color drawn from the product or scene
- Style direction: ${style}

${rtlNote}${extraClause}
TEXT TO RENDER ON THE POSTER (you decide exact wording in ${language} based on what the product is):
1. Brand area (top): a brand name placeholder
2. Product title + model number prominently displayed
3. A short descriptive subtitle (e.g. "Series name" or category)
4. 4-6 short feature bullets paired with line-icons (think: power rating, special functions, safety features, design qualities) — keep each bullet to 2-4 words
5. A bottom tagline — one inspirational marketing sentence

ABSOLUTE RULES:
- The product itself MUST look IDENTICAL to the attached image (same model, same color, same details)
- All text must be perfectly rendered, professional typography, no gibberish or fake letters
- No watermarks, no URLs, no fake QR codes
- Photorealistic, magazine-quality, suitable for print or e-commerce
- The poster should look like it was designed by a professional graphic designer for a real brand catalog

Generate the final poster now.`;
}
