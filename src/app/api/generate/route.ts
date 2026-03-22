import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { offerType, discountAmount, deadline, consequences, urgencyLevel } = await req.json();
    if (!offerType) return NextResponse.json({ error: "Offer type is required." }, { status: 400 });

    const urgencyMap: Record<string, string> = {
      moderate: "Confident urgency — real but not aggressive",
      high: "Strong urgency — clear stakes, genuine deadline",
      extreme: "Maximum urgency — dramatic consequences, strong FOMO",
    };
    const urgencyGuidance = urgencyMap[urgencyLevel] || "High urgency";

    const prompt = `You are an expert conversion copywriter. Generate a complete countdown timer / limited-time offer page for:

**Offer Type:** ${offerType}
**Discount / Offer Amount:** ${discountAmount || "Not specified"}
**Deadline:** ${deadline || "48 hours from now"}
**Consequences of Missing:** ${consequences || "Full price, missed bonus"}
**Urgency Level:** ${urgencyGuidance}

Generate ALL of the following:

### HERO HEADLINE
3 variants across urgency spectrums (pick the best for each level)

### OFFER DETAILS
Exact description of what's being offered and the value

### BENEFIT-FOCUSED DESCRIPTION
"Here's what you get" section — value proposition in concrete terms

### WHAT HAPPENS AT ZERO
Description of what happens when the timer hits zero (genuine consequence copy)

### POST-DEADLINE FALLBACK
If they miss it: recovery offer, what to do next, "join the next cohort" type messaging

### CTA BUTTON COPY
3 variants with different urgency intensities

### EMAIL CAPTURE FOR LATE ARRIVALS
"Missed it? Get notified for the next one" copy

### URGENCY INTENSITY VARIATIONS
Generate the full page copy at 3 urgency levels:
- Moderate
- High
- Extreme

Each with appropriate tone, word choice, and visual callouts.`;

    const completion = await client.chat.completions.create({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.8 });
    const result = completion.choices[0]?.message?.content || "Failed to generate copy.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
