import { CONFIG } from '../config.js';

/**
 * Fetches a visual/aesthetic analysis for the given query
 * @param {string} query - The search query
 * @returns {Promise<Object>} - The analysis results
 */
export async function getVisualAnalysis(query) {
  try {
    // First, get the AI to refine the query and provide commentary
    const refinement = await refineUserQuery(query);

    // Call the actual AI system with the refined query
    const results = await analysisRequest(refinement.refinedQuery);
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
  try {
    const completion = await websim.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are an expert visual analyst with a keen eye and a slightly witty personality.
          Given a user query about art, design, aesthetics, or any other topic, your task is to:
          1. Determine if the query relates to visual concepts, is non-visual, ambiguous, or nonsensical.
          2. Decide if you need to refine the query for better visual/aesthetic analysis.
          3. Provide a brief commentary about the query with a touch of insight or humor.

          Respond directly with JSON, following this JSON schema, and no other text:
          {
            "refinedQuery": string, // the clarified or unchanged query
            "commentary": string // your thoughts about the query, mentioning any changes made
          }`
        },
        {
          role: "user",
          content: originalQuery
        }
      ],
      json: true
    });

    return JSON.parse(completion.content);
  } catch (error) {
    console.error("Error in query refinement:", error);
    // Fallback to original query if AI fails
    return {
      refinedQuery: originalQuery,
      commentary: `I tried to analyze "${originalQuery}" but encountered a technical hiccup. Let's proceed with your original query.`
    };
  }
}

/**
 * Fetches visual analysis results for a given query
 */
async function analysisRequest(query) {
  try {
    const completion = await websim.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are an expert art historian and aesthetic theorist. Analyze the given visual entity (artwork, style, artist) or concept and provide a detailed breakdown of its visual and aesthetic characteristics.
          Even for non-visual queries, create a hypothetical visual profile based on the conceptual essence of the query.

          Respond directly with JSON, following this JSON schema, and no other text:
          {
            "categories": [
              {
                "name": string, // category name (e.g., "Color Palette", "Composition")
                "terms": [string] // array of specific terms belonging to this category (5-10 terms)
              }
            ]
          }`
        },
        {
          role: "user",
          content: query
        }
      ],
      json: true,
      model: CONFIG.llm.modelName,
      max_tokens: CONFIG.llm.maxTokens,
      temperature: CONFIG.llm.temperature,
    });

    const results = JSON.parse(completion.content);
    return results;
  } catch (error) {
    console.error("Error in analysis request:", error);
    // Return basic fallback data if AI fails
    return {
      categories: [
        {
          name: "Visual Elements",
          terms: ["Color", "Line", "Shape", "Texture", "Form"]
        },
        {
          name: "Design Principles",
          terms: ["Balance", "Contrast", "Emphasis", "Rhythm", "Unity"]
        }
      ]
    };
  }
}

/**
 * Processes raw AI results into a structured format for the UI
 */
function processResults(results) {
  // Ensure results exist and have categories
  if (!results || !results.categories) {
      console.warn("Received invalid results structure from AI.");
      return [
          { name: "Error", terms: ["Failed to retrieve categories"] }
      ];
  }

  let processedCategories = results.categories;

  // Ensure we don't exceed the configured max categories
  if (processedCategories.length > CONFIG.ui.maxCategories) {
    processedCategories = processedCategories.slice(0, CONFIG.ui.maxCategories);
  }

  // Ensure each category doesn't have too many terms and filter empty terms
  processedCategories.forEach(category => {
    if (category.terms && Array.isArray(category.terms)) {
        category.terms = category.terms.filter(term => term && typeof term === 'string' && term.trim() !== '');
        if (category.terms.length > CONFIG.ui.maxTermsPerCategory) {
            category.terms = category.terms.slice(0, CONFIG.ui.maxTermsPerCategory);
        }
    } else {
        // If terms are missing or not an array, set to empty array
        category.terms = [];
    }
  });

  // Filter out categories with no terms
  processedCategories = processedCategories.filter(category => category.terms.length > 0);

  return processedCategories;
}