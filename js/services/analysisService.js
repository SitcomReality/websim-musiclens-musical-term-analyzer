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
  try {
    const completion = await websim.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are an expert music analyst with a playful, slightly snarky personality. 
          Given a user query about music (artist, song, album) or any other topic, your task is to:
          1. Determine if the query is musical, non-musical, ambiguous, or nonsensical
          2. Decide if you need to refine the query for better musical analysis
          3. Provide a brief commentary about the query with a touch of wit
          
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
 * Fetches musical analysis results for a given query
 */
async function mockAnalysisRequest(query) {
  try {
    const completion = await websim.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are an expert musicologist. Analyze the given musical entity (artist, song, album) or concept and provide a detailed breakdown of its musical characteristics.
          Even for non-musical queries, create a hypothetical musical profile based on the conceptual essence of the query.
          
          Respond directly with JSON, following this JSON schema, and no other text:
          {
            "categories": [
              {
                "name": string, // category name (e.g., "Genres & Subgenres", "Production Techniques")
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
      json: true
    });
    
    const results = JSON.parse(completion.content);
    return results;
  } catch (error) {
    console.error("Error in analysis request:", error);
    // Return basic fallback data if AI fails
    return { 
      categories: [
        {
          name: "Genres & Subgenres",
          terms: ["Pop", "Rock", "Electronic", "Ambient", "Experimental"]
        },
        {
          name: "Musical Elements",
          terms: ["Melody", "Rhythm", "Harmony", "Texture", "Dynamics"]
        }
      ]
    };
  }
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