// Configuration settings for the application
export const CONFIG = {
  // LLM-related settings
  llm: {
    maxTokens: 1000,
    temperature: 0.7,
    systemPrompt: "You are an expert musicologist who provides detailed analysis of musical styles, genres, and characteristics.",
    modelName: "gpt-4-turbo"
  },
  
  // UI Configuration
  ui: {
    maxCategories: 8,
    maxTermsPerCategory: 15,
    defaultExamples: [
      "The Beatles",
      "Taylor Swift - 1989",
      "Kendrick Lamar - To Pimp a Butterfly",
      "Miles Davis - Kind of Blue"
    ],
    maxHistoryItems: 10, // Maximum number of history items to store
    maxDefinitionHistoryItems: 20, // Maximum number of definition history items to store
    maxSharedSearches: 15, // Maximum number of shared searches to store
    suggestionRotationInterval: 5000, // Time in ms between suggestion rotations
    animatedSuggestionInterval: 8000, // Time in ms between animated suggestions
    animatedSuggestionDuration: 500, // Duration of animation in ms
    animatedSuggestionDelay: 2000 // Delay before first suggestion in ms
  },
  
  // Default categories to organize music terms
  defaultCategories: [
    "Genres & Subgenres",
    "Production Techniques",
    "Instruments & Timbre",
    "Rhythm & Tempo",
    "Melody & Harmony",
    "Vocal Characteristics",
    "Lyrical Themes",
    "Cultural Influences"
  ]
};