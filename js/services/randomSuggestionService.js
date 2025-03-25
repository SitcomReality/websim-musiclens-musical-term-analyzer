/**
 * Service to generate random text suggestions using word lists API
 */

/**
 * Fetches a random suggestion by combining words from specific categories
 * @returns {Promise<string>} A randomly generated suggestion
 */
export async function getRandomSuggestion() {
  try {
    const response = await fetch('https://websim.ai/@SitcomReality/create-random-text-string-from-word-lists/api', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      mode: 'no-cors', 
      body: JSON.stringify({
        listNames: ['Verb', 'Adjective', 'Animals'],
        options: {
          tense: 'Present Tense'
        }
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch random suggestion');
    }
    
    const data = await response.json();
    return data.text || 'Explore musical dimensions';
  } catch (error) {
    console.error('Error fetching random suggestion:', error);
    return 'Explore musical dimensions';
  }
}