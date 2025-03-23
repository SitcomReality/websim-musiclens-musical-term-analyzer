/**
 * Get a definition for a musical term
 * @param {string} term - The term to define
 * @returns {Promise<string>} - The definition as HTML
 */
export async function getTermDefinition(term) {
  try {
    // Simulate API call with mock data for now
    // In production, this would call the AI service
    return await mockDefinitionRequest(term);
  } catch (error) {
    console.error("Error in definition service:", error);
    throw error;
  }
}

/**
 * Temporary mock implementation until real AI integration
 */
async function mockDefinitionRequest(term) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // A database of predefined definitions
  const definitions = {
    // Genres
    "Progressive Rock": "A form of rock music that emerged in the late 1960s, characterized by its ambitious compositions, technical complexity, and conceptual themes. Progressive rock often incorporates elements of classical music, jazz, and experimental sounds.",
    
    "R&B": "Rhythm and Blues, often abbreviated as R&B, is a genre of popular music that originated in African American communities in the 1940s. Modern R&B combines elements of rhythm and blues, soul, funk, pop, and hip hop.",
    
    "Alternative Rock": "A style of rock music that emerged from the independent music underground of the 1980s and became widely popular in the 1990s. It is characterized by distorted guitars, contrasting song dynamics, and a DIY ethos inherited from punk rock.",
    
    // Techniques
    "Melismatic Passages": "A style of singing where a single syllable of text is sung over multiple musical notes in succession. This ornamental technique is common in R&B, gospel, soul, and various world music traditions.",
    
    "Polyrhythms": "The simultaneous use of two or more contrasting rhythms in a musical composition. Polyrhythms create complex, interwoven patterns and are common in African music, jazz, progressive rock, and various classical compositions.",
    
    "Sound Collage": "A compositional technique where various sounds are assembled to create a new sonic experience, often using recorded material, found sounds, and electronic manipulation. It was pioneered in musique concrète and is used in experimental and psychedelic music.",
    
    // Default for unknown terms
    "default": "A musical term or concept used to describe specific elements, techniques, or characteristics in musical composition, performance, or production."
  };
  
  // Return matching definition or default
  return definitions[term] || 
         `<strong>${term}</strong> is a musical term or concept that contributes to the distinctive sound and style of an artist or genre. <em>(Tap for a more detailed definition in the future.)</em>`;
}

