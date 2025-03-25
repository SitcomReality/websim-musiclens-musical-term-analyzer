/**
 * Service to generate random text suggestions using local word lists
 */

// Local word lists for generating suggestions
const verbs = ['Explore', 'Analyze', 'Discover', 'Investigate', 'Study', 'Examine', 'Research', 'Decode', 'Uncover', 'Understand'];
const adjectives = ['Musical', 'Melodic', 'Rhythmic', 'Harmonic', 'Sonic', 'Tonal', 'Vibrant', 'Acoustic', 'Ambient', 'Resonant'];
const nouns = ['Dimensions', 'Elements', 'Patterns', 'Structures', 'Compositions', 'Arrangements', 'Textures', 'Landscapes', 'Atmospheres', 'Expressions'];

/**
 * Fetches a random suggestion by combining words from specific categories
 * @returns {Promise<string>} A randomly generated suggestion
 */
export async function getRandomSuggestion() {
  try {
    // First try to fetch from the external API
    const response = await fetch('https://websim.ai/@SitcomReality/create-random-text-string-from-word-lists/api', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        listNames: ['Verb', 'Adjective', 'Animals'],
        options: {
          tense: 'Present Tense'
        }
      })
    });
    
    if (response.ok) {
      const data = await response.json();
      return data.text || getLocalSuggestion();
    }
    
    // If API fails, fall back to local generation
    return getLocalSuggestion();
  } catch (error) {
    console.error('Error fetching random suggestion:', error);
    // Fall back to local generation on any error
    return getLocalSuggestion();
  }
}

/**
 * Generates a random suggestion using local word lists
 * @returns {string} A locally generated suggestion
 */
function getLocalSuggestion() {
  const randomVerb = verbs[Math.floor(Math.random() * verbs.length)];
  const randomAdjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
  
  return `${randomVerb} ${randomAdjective} ${randomNoun}`;
}