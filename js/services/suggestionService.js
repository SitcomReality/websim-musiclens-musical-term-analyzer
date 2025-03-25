import { generateRandomSuggestion } from './textGeneratorService.js';

/**
 * Service to manage the sliding suggestion system
 */
export class SuggestionService {
  constructor() {
    this.currentSuggestion = '';
    this.isAnimating = false;
    this.suggestionContainer = null;
    this.suggestionElement = null;
    this.suggestionInterval = null;
    this.onSuggestionClick = null;
  }
  
  /**
   * Initialize the suggestion service
   * @param {HTMLElement} container - Container element for suggestions
   * @param {Function} clickCallback - Callback when a suggestion is clicked
   */
  async initialize(container, clickCallback) {
    this.suggestionContainer = container;
    this.onSuggestionClick = clickCallback;
    
    // Create the suggestion element
    this.suggestionElement = document.createElement('div');
    this.suggestionElement.className = 'sliding-suggestion';
    this.suggestionElement.addEventListener('click', () => {
      if (this.currentSuggestion && this.onSuggestionClick) {
        this.onSuggestionClick(this.currentSuggestion);
      }
    });
    
    this.suggestionContainer.appendChild(this.suggestionElement);
    
    // Get the first suggestion
    await this.updateSuggestion();
    
    // Start the interval to update suggestions
    this.startSuggestionInterval();
  }
  
  /**
   * Update with a new suggestion and animate it
   */
  async updateSuggestion() {
    if (this.isAnimating) return;
    
    this.isAnimating = true;
    
    // Generate a new suggestion
    const newSuggestion = await generateRandomSuggestion();
    this.currentSuggestion = newSuggestion;
    
    // Slide out the current suggestion
    if (this.suggestionElement.textContent) {
      this.suggestionElement.classList.add('slide-out');
      
      // Wait for animation to complete
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    // Update text and prepare for slide in
    this.suggestionElement.textContent = `Try: "${newSuggestion}"`;
    this.suggestionElement.classList.remove('slide-out');
    this.suggestionElement.classList.add('slide-in');
    
    // Reset animation classes after slide in completes
    setTimeout(() => {
      this.suggestionElement.classList.remove('slide-in');
      this.isAnimating = false;
    }, 500);
  }
  
  /**
   * Start the interval to periodically update suggestions
   */
  startSuggestionInterval() {
    // Clear any existing interval
    if (this.suggestionInterval) {
      clearInterval(this.suggestionInterval);
    }
    
    // Update suggestion every 8 seconds
    this.suggestionInterval = setInterval(() => {
      this.updateSuggestion();
    }, 8000);
  }
  
  /**
   * Clean up resources when the service is no longer needed
   */
  destroy() {
    if (this.suggestionInterval) {
      clearInterval(this.suggestionInterval);
    }
    
    if (this.suggestionElement && this.suggestionContainer) {
      this.suggestionContainer.removeChild(this.suggestionElement);
    }
  }
}