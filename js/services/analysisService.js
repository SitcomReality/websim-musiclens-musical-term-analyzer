import { CONFIG } from '../config.js';

/**
 * Fetches a musical analysis for the given query (artist, song, or album)
 * @param {string} query - The search query
 * @returns {Promise<Array>} - The analysis results
 */
export async function getMusicalAnalysis(query) {
  try {
    // For demonstration, using a mock implementation
    // In production, this would call the actual AI system
    const results = await mockAnalysisRequest(query);
    return processResults(results);
  } catch (error) {
    console.error("Error in analysis service:", error);
    throw error;
  }
}

/**
 * Temporary mock implementation until real AI integration
 */
async function mockAnalysisRequest(query) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Mock data for demonstration
  const mockData = {
    "Pink Floyd": generatePinkFloydData(),
    "Beyoncé": generateBeyonceData(),
    "Radiohead": generateRadioheadData(),
    "default": generateGenericData()
  };
  
  // Return matching data or default
  const lowerQuery = query.toLowerCase();
  if (lowerQuery.includes("pink floyd")) return mockData["Pink Floyd"];
  if (lowerQuery.includes("beyoncé") || lowerQuery.includes("beyonce")) return mockData["Beyoncé"];
  if (lowerQuery.includes("radiohead")) return mockData["Radiohead"];
  
  // For any other query, use the default with some randomization
  return customizeGenericData(mockData["default"], query);
}

/**
 * Processes raw AI results into a structured format for the UI
 */
function processResults(results) {
  // Ensure we don't exceed the configured max categories
  if (results.length > CONFIG.ui.maxCategories) {
    results = results.slice(0, CONFIG.ui.maxCategories);
  }
  
  // Ensure each category doesn't have too many terms
  results.forEach(category => {
    if (category.terms && category.terms.length > CONFIG.ui.maxTermsPerCategory) {
      category.terms = category.terms.slice(0, CONFIG.ui.maxTermsPerCategory);
    }
  });
  
  return results;
}

// Mock data generators
function generatePinkFloydData() {
  return [
    {
      name: "Genres & Subgenres",
      terms: ["Progressive Rock", "Psychedelic Rock", "Art Rock", "Space Rock", "Experimental Rock", "Concept Album"]
    },
    {
      name: "Production Techniques",
      terms: ["Quadraphonic Sound", "Musique Concrète", "Tape Loops", "Ambient Soundscapes", "Studio Effects", "Found Sounds"]
    },
    {
      name: "Instruments & Timbre",
      terms: ["Hammond Organ", "Slide Guitar", "Synthesizers", "Saxophone", "Acoustic Guitar", "Electric Piano"]
    },
    {
      name: "Compositional Elements",
      terms: ["Extended Instrumentals", "Sound Collage", "Dynamic Range", "Leitmotifs", "Atmospheric", "Long-form Composition"]
    },
    {
      name: "Lyrical Themes",
      terms: ["Alienation", "Mental Illness", "Existentialism", "Anti-war", "Capitalism Critique", "Human Condition"]
    }
  ];
}

function generateBeyonceData() {
  return [
    {
      name: "Genres & Subgenres",
      terms: ["R&B", "Pop", "Hip-Hop", "Soul", "Funk", "Afrobeats", "Alternative R&B"]
    },
    {
      name: "Vocal Characteristics",
      terms: ["Melismatic Passages", "Vocal Runs", "Belt Technique", "Head Voice", "Chest Voice", "Vibrato Control"]
    },
    {
      name: "Production Elements",
      terms: ["Beat Switches", "Multi-tracking", "Sample-based", "Electronic Percussion", "Horn Sections", "Drum Programming"]
    },
    {
      name: "Lyrical Themes",
      terms: ["Female Empowerment", "Black Experience", "Relationship Dynamics", "Self-affirmation", "Cultural Identity"]
    },
    {
      name: "Performance Style",
      terms: ["Choreography Integration", "Visual Storytelling", "Concept Albums", "Cross-disciplinary Art"]
    }
  ];
}

function generateRadioheadData() {
  return [
    {
      name: "Genres & Subgenres",
      terms: ["Alternative Rock", "Art Rock", "Electronic", "Experimental Rock", "Post-Rock", "IDM"]
    },
    {
      name: "Production Techniques",
      terms: ["Glitch", "Sampling", "Layering", "Sound Manipulation", "Modular Synthesis", "Tape Effects"]
    },
    {
      name: "Compositional Elements",
      terms: ["Polyrhythms", "Modal Scales", "Unconventional Song Structures", "Atonality", "Ambient Textures"]
    },
    {
      name: "Instrumental Characteristics",
      terms: ["Ondes Martenot", "Processed Guitar", "Drum Machines", "Piano Arpeggios", "String Arrangements"]
    },
    {
      name: "Lyrical Themes",
      terms: ["Alienation", "Technology Anxiety", "Political Critique", "Existential Dread", "Environmental Concerns"]
    }
  ];
}

function generateGenericData() {
  return [
    {
      name: "Genres & Subgenres",
      terms: ["Pop", "Rock", "Hip-Hop", "Electronic", "Jazz", "Classical", "Folk", "Country", "R&B", "Soul"]
    },
    {
      name: "Rhythm & Tempo",
      terms: ["4/4 Time", "Syncopation", "Backbeat", "Polyrhythm", "Tempo Changes", "Swing Rhythm"]
    },
    {
      name: "Melody & Harmony",
      terms: ["Major Key", "Minor Key", "Modal", "Pentatonic", "Chord Progressions", "Counterpoint"]
    },
    {
      name: "Vocal Style",
      terms: ["Falsetto", "Vibrato", "Growl", "Melisma", "Auto-Tune", "Whisper Singing"]
    },
    {
      name: "Production Elements",
      terms: ["Reverb", "Compression", "EQ", "Delay", "Distortion", "Sampling"]
    }
  ];
}

function customizeGenericData(data, query) {
  // Deep clone the data
  const customData = JSON.parse(JSON.stringify(data));
  
  // Add some randomization based on the query string
  const queryHash = query.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  // Use the hash to select different terms from each category
  customData.forEach(category => {
    const terms = category.terms;
    // Shuffle terms based on query hash
    for (let i = terms.length - 1; i > 0; i--) {
      const j = Math.floor((queryHash % 100) / 100 * (i + 1));
      [terms[i], terms[j]] = [terms[j], terms[i]];
    }
    // Take a subset
    category.terms = terms.slice(0, 5 + (queryHash % 5));
  });
  
  return customData;
}

