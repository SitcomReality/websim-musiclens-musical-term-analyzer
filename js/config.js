// Configuration settings for the application
export const CONFIG = {
  // LLM-related settings
  llm: {
    maxTokens: 1000,
    temperature: 0.7,
    systemPrompt: "You are an expert art historian and aesthetic theorist who provides detailed analysis of visual styles, artistic movements, and aesthetic characteristics.",
    modelName: "gpt-4-turbo"
  },

  // UI Configuration
  ui: {
    maxCategories: 8,
    maxTermsPerCategory: 15,
    defaultExamples: [
      "Van Gogh's Starry Night",
      "Bauhaus design",
      "Cyberpunk aesthetic",
      "Wes Anderson's visual style"
    ],
    maxHistoryItems: 10, // Maximum number of history items to store
    maxDefinitionHistoryItems: 20, // Maximum number of definition history items to store
    maxSharedSearches: 15, // Maximum number of shared searches to store
    suggestionRotationInterval: 5000 // Time in ms between suggestion rotations
  },

  // Default categories to organize visual terms
  defaultCategories: [
    "Art Movements & Styles",
    "Color Palette & Theory",
    "Composition & Layout",
    "Texture & Materials",
    "Lighting & Atmosphere",
    "Subject Matter & Themes",
    "Medium & Technique",
    "Emotional Impact & Mood"
  ]
};