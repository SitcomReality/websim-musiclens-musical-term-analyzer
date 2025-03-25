/**
 * Service to generate random text suggestions using local word lists
 */

// Local word lists to replace the API call
const wordLists = {
  Verb: ['Explore', 'Discover', 'Analyze', 'Imagine', 'Create', 'Visualize', 'Transform', 'Combine', 'Blend', 'Merge', 'Sample'],
  Adjective: ['futuristic', 'nostalgic', 'energetic', 'melancholic', 'haunting', 'dreamy', 'upbeat', 'psychedelic', 'soulful', 'vibrant', 'ethereal', 'cosmic'],
  Animals: ['wolf', 'eagle', 'tiger', 'dolphin', 'phoenix', 'dragon', 'butterfly', 'owl', 'fox', 'panther', 'lion', 'hawk', 'serpent']
};

/**
 * Generates a random suggestion by combining words from local categories
 * @returns {Promise<string>} A randomly generated suggestion
 */
export async function getRandomSuggestion() {
  try {
    // Get random word from each list
    const verb = wordLists.Verb[Math.floor(Math.random() * wordLists.Verb.length)];
    const adjective = wordLists.Adjective[Math.floor(Math.random() * wordLists.Adjective.length)];
    const animal = wordLists.Animals[Math.floor(Math.random() * wordLists.Animals.length)];
    
    // Combine words into a suggestion
    return `${verb} ${adjective} ${animal} music`;
  } catch (error) {
    console.error('Error generating random suggestion:', error);
    return 'Explore musical dimensions';
  }
}