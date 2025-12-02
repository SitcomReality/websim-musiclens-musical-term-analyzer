/**
 * Get a definition for a musical term
 * @param {string} term - The term to define
 * @returns {Promise<string>} - The definition as HTML
 */
export async function getTermDefinition(term) {
  try {
    const completion = await websim.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a musical encyclopedia. Provide a clear, concise definition of the given musical term, technique, or concept.
          Your definition should be informative yet accessible to someone with basic musical knowledge.
          Keep your response to 2-3 sentences for clarity. Include HTML formatting if helpful.`
        },
        {
          role: "user",
          content: `Define this musical term: ${term}`
        }
      ]
    });
    
    return `<strong>${term}</strong>: ${completion.content}`;
  } catch (error) {
    console.error("Error in definition service:", error);
    return `<strong>${term}</strong> is a musical term or concept that contributes to the distinctive sound and style of an artist or genre. <em>(Unable to fetch detailed definition at this time.)</em>`;
  }
}