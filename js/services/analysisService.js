import { CONFIG } from '../config.js';

/**
 * Fetches a musical analysis for the given query (artist, song, or album)
 * @param {string} query - The search query
 * @returns {Promise<Object>} - The analysis results
 */
export async function getMusicalAnalysis(query) {
  try {
    // For demonstration, using a mock implementation
    // In production, this would call the actual AI system
    const results = await mockAnalysisRequest(query);
    return {
      categories: processResults(results.categories),
      commentary: results.commentary
    };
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
  
  // Generate AI commentary based on the query
  let commentary = generateCommentary(query);
  
  // Mock data for demonstration
  const mockData = {
    "Pink Floyd": {
      categories: [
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
      ],
      commentary: "Pink Floyd is known for their progressive rock sound with psychedelic elements and conceptual albums. Their music often explores themes of existentialism and social critique."
    },
    "Beyoncé": {
      categories: [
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
      ],
      commentary: "Beyoncé's music combines R&B, pop, and hip-hop elements with powerful vocals and themes of empowerment. Her work often pushes genre boundaries and incorporates visual storytelling."
    },
    "Radiohead": {
      categories: [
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
      ],
      commentary: "Radiohead's sound has evolved from alternative rock to incorporate experimental electronic elements. Their music often features complex compositions and themes of alienation and technology."
    },
    "default": {
      categories: [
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
      ],
      commentary: commentary
    }
  };
  
  // Return matching data or default
  const lowerQuery = query.toLowerCase();
  if (lowerQuery.includes("pink floyd")) return mockData["Pink Floyd"];
  if (lowerQuery.includes("beyoncé") || lowerQuery.includes("beyonce")) return mockData["Beyoncé"];
  if (lowerQuery.includes("radiohead")) return mockData["Radiohead"];
  
  // For any other query, use the default with some randomization
  const customData = customizeGenericData(mockData["default"].categories, query);
  return {
    categories: customData,
    commentary: mockData["default"].commentary
  };
}

/**
 * Generates commentary based on the query
 */
function generateCommentary(query) {
  const lowerQuery = query.toLowerCase();
  
  // Check for nonsensical or made-up queries
  if (/^[a-z]{5,}$/.test(lowerQuery) && !commonWords.includes(lowerQuery)) {
    return "If that's a real thing - like a band, song, or musical concept I haven't heard of - it's not in my training data. I've created a musical profile based on what this word suggests sonically.";
  }
  
  // Check for non-musical queries
  if (nonMusicalQueries.some(term => lowerQuery.includes(term))) {
    return "That's not typically a musical request, but I've decided to humor you! I've translated this into sonic characteristics that might capture its essence if it were a musical piece.";
  }
  
  // Ambiguous queries
  if (ambiguousTerms.some(term => lowerQuery.includes(term))) {
    return `"${query}" could refer to several different musical entities. I've based my analysis on the most likely interpretation, but you can clarify if you meant something specific like the band, the song, or another meaning.`;
  }
  
  // Default commentary
  return `I've analyzed "${query}" and identified these musical characteristics. If this isn't what you expected, try being more specific with your query.`;
}

const commonWords = ["music", "song", "band", "album", "artist", "sound", "genre", "pop", "rock", "jazz", "hip", "hop"];

const nonMusicalQueries = ["lol", "dropped", "kid", "ice cream", "coffee", "beach", "mountain", "tree", "cat", "dog"];

const ambiguousTerms = ["mercury", "queen", "prince", "genesis", "journey", "cream", "jam", "yes", "tool"];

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

/**
 * Customizes generic data with randomization based on the query
 * @param {Array} data - The generic data to customize
 * @param {string} query - The query string
 * @returns {Array} - The customized data
 */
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