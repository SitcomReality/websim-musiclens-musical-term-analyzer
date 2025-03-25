/**
 * Service to generate random text suggestions using the text-generator API
 */
export async function generateRandomSuggestion() {
  try {
    // Call the text-generator API to get random verb, adjective, and animal
    const completion = await websim.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a creative text generator. Generate a random sentence by providing exactly three words:
          1. A verb in present tense
          2. An adjective
          3. An animal (plural form)
          
          Respond directly with JSON, following this JSON schema, and no other text:
          {
            "verb": string,
            "adjective": string,
            "animal": string
          }`
        },
        {
          role: "user",
          content: "Generate a random creative suggestion with a verb in present tense, an adjective, and animals in plural form."
        }
      ],
      json: true
    });
    
    const result = JSON.parse(completion.content);
    return `${result.verb} ${result.adjective} ${result.animal}`;
  } catch (error) {
    console.error("Error generating suggestion:", error);
    // Fallback suggestions if the API call fails
    const fallbackSuggestions = [
      "Dancing colorful butterflies",
      "Singing happy dolphins",
      "Running energetic wolves",
      "Flying majestic eagles"
    ];
    return fallbackSuggestions[Math.floor(Math.random() * fallbackSuggestions.length)];
  }
}