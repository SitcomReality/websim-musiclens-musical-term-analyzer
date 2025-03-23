import { CONFIG } from '../config.js';

/**
 * Fetches a musical analysis for the given query (artist, song, or album)
 * @param {string} query - The search query
 * @returns {Promise<Object>} - The analysis results
 */
export async function getMusicalAnalysis(query) {
  try {
    // First, get the AI to refine the query and provide commentary
    const refinement = await refineUserQuery(query);
    
    // For demonstration, using a mock implementation
    // In production, this would call the actual AI system with the refined query
    const results = await mockAnalysisRequest(refinement.refinedQuery);
    return {
      categories: processResults(results.categories),
      commentary: refinement.commentary,
      refinedQuery: refinement.refinedQuery
    };
  } catch (error) {
    console.error("Error in analysis service:", error);
    throw error;
  }
}

/**
 * Refines the user query through AI and generates commentary
 * @param {string} originalQuery - The original user query
 * @returns {Promise<Object>} - The refined query and commentary
 */
async function refineUserQuery(originalQuery) {
  // Simulate AI query refinement
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const lowerQuery = originalQuery.toLowerCase();
  let refinedQuery = originalQuery;
  let commentary = "";
  
  // Check for nonsensical or made-up queries
  if (/^[a-z]{5,}$/.test(lowerQuery) && !commonWords.includes(lowerQuery)) {
    refinedQuery = originalQuery;
    commentary = `"${originalQuery}"? If that's a real thing - like a band, song, or musical concept I haven't heard of - it's not in my training data. I've created a musical profile based on what this word suggests sonically. No changes made to your query, because honestly, where would I even start?`;
  }
  // Check for non-musical queries
  else if (nonMusicalQueries.some(term => lowerQuery.includes(term))) {
    refinedQuery = originalQuery;
    commentary = `"${originalQuery}" isn't typically what I'd call a musical request, but I've decided to humor you! I've translated this into sonic characteristics that might capture its essence if it were a musical piece. Your odd request remains unchanged.`;
  }
  // Ambiguous queries - actually refine these
  else if (ambiguousTerms.some(term => lowerQuery.includes(term))) {
    if (lowerQuery.includes("queen")) {
      refinedQuery = "Queen (band)";
      commentary = `I'm assuming you meant Queen the legendary rock band with Freddie Mercury, not Queen the monarch or Queen the chess piece (which would make for some interesting music, I suppose). I've refined your query to "${refinedQuery}". If you meant something else, please clarify.`;
    } else if (lowerQuery.includes("prince")) {
      refinedQuery = "Prince (musician)";
      commentary = `I've interpreted your query as Prince the iconic musician, not a royal family member (though Prince was musical royalty, to be fair). I've refined your query to "${refinedQuery}". If you meant something else, feel free to be more specific.`;
    } else {
      // For other ambiguous terms
      const term = ambiguousTerms.find(t => lowerQuery.includes(t));
      refinedQuery = `${term} (music)`;
      commentary = `"${originalQuery}" could refer to several different things. I've chosen to interpret it as the musical entity and refined your query to "${refinedQuery}". If you meant something else, try being more specific with your query.`;
    }
  } 
  // Default for recognizable musical entities
  else if (lowerQuery.includes("pink floyd") || lowerQuery.includes("beyoncé") || lowerQuery.includes("beyonce") || lowerQuery.includes("radiohead")) {
    refinedQuery = originalQuery;
    commentary = `Analyzing "${originalQuery}" - a solid musical choice that doesn't need any refinement. I'll break down the key elements that make their sound unique.`;
  }
  // Default case for everything else
  else {
    refinedQuery = originalQuery;
    commentary = `I've analyzed "${originalQuery}" and identified these musical characteristics. No refinement needed for your query. If this isn't what you expected, try being more specific.`;
  }
  
  return { refinedQuery, commentary };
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
    "Queen (band)": {
      categories: [
        {
          name: "Genres & Subgenres",
          terms: ["Rock", "Glam Rock", "Hard Rock", "Progressive Rock", "Opera Rock", "Theatrical Rock"]
        },
        {
          name: "Vocal Characteristics",
          terms: ["Falsetto", "Vocal Harmonies", "Operatic Vocals", "Stage Presence", "Mercurial Voice"]
        },
        {
          name: "Instrumental Characteristics",
          terms: ["Guitar Solos", "Piano-driven Songs", "Complex Drum Patterns", "Bass Lines", "Orchestral Arrangements"]
        },
        {
          name: "Compositional Elements",
          terms: ["Complex Song Structures", "Multi-part Songs", "Storytelling", "Theatricality", "Dramatic Buildups"]
        },
        {
          name: "Lyrical Themes",
          terms: ["Love", "Life", "Death", "Rebellion", "Social Commentary", "Fantasy"]
        }
      ],
      commentary: "Queen is known for their theatrical and bombastic rock sound, characterized by complex compositions, operatic vocals, and guitar-driven melodies. Their music often explores themes of love, life, and social commentary."
    },
    "Prince (musician)": {
      categories: [
        {
          name: "Genres & Subgenres",
          terms: ["Rock", "Funk", "R&B", "Pop", "Soul", "Electronic", "Experimental"]
        },
        {
          name: "Vocal Characteristics",
          terms: ["Falsetto", "Vocal Range", "Emotive Delivery", "Vocal Percussion", "Scat Singing"]
        },
        {
          name: "Instrumental Characteristics",
          terms: ["Guitar Work", "Bass Lines", "Drum Machines", "Synthesizers", "Keyboards"]
        },
        {
          name: "Compositional Elements",
          terms: ["Fusion of Styles", "Experimentation", "Extended Instrumentals", "Lyrical Storytelling", "Sensual Themes"]
        },
        {
          name: "Lyrical Themes",
          terms: ["Love", "Sex", "Relationships", "Social Commentary", "Spirituality", "Self-empowerment"]
        }
      ],
      commentary: "Prince's music is a fusion of rock, funk, R&B, and pop, characterized by his virtuosic guitar playing, emotive vocals, and eclectic style. His songs often explore themes of love, sex, and social commentary."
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
  if (lowerQuery.includes("queen (band)")) return mockData["Queen (band)"];
  if (lowerQuery.includes("prince (musician)")) return mockData["Prince (musician)"];
  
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