/**
 * Service for generating random suggestions using the word lists API
 */

/**
 * Generates a random suggestion using the word lists API
 * @returns {Promise<string>} A random suggestion sentence
 */
export async function generateRandomSuggestion() {
  try {
    const response = await fetch('/api/create-random-text-string-from-word-lists/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        wordLists: ['Verb', 'Adjective', 'Animals'],
        options: {
          tense: 'Present',
        }
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to generate random suggestion');
    }
    
    const data = await response.json();
    return data.text || 'Try something random like music or animals';
  } catch (error) {
    console.error('Error generating random suggestion:', error);
    return 'Try something random like music or animals';
  }
}