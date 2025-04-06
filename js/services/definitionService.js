/**
 * Get a definition for a visual/artistic term
 * @param {string} term - The term to define
 * @returns {Promise<string>} - The definition as HTML
 */
export async function getTermDefinition(term) {
  try {
    const completion = await websim.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are an art encyclopedia. Provide a clear, concise definition of the given artistic term, visual style, or aesthetic concept.
          Your definition should be informative yet accessible to someone with basic art knowledge.
          Keep your response to 2-3 sentences for clarity. Include HTML formatting if helpful.`
        },
        {
          role: "user",
          content: `Define this artistic term/concept: ${term}`
        }
      ]
    });

    return `<strong>${term}</strong>: ${completion.content}`;
  } catch (error) {
    console.error("Error in definition service:", error);
    return `<strong>${term}</strong> is an artistic term or concept that contributes to the distinctive look and feel of an artwork or style. <em>(Unable to fetch detailed definition at this time.)</em>`;
  }
}