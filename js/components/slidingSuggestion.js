import { getRandomSuggestion } from '../services/randomSuggestionService.js';

/**
 * Manages the sliding suggestion component that appears above the search field
 */
export class SlidingSuggestion {
  constructor(options) {
    this.container = null;
    this.suggestionElement = null;
    this.currentSuggestion = '';
    this.options = {
      displayDuration: 6000,
      transitionDuration: 800,
      parentSelector: '.search-section',
      onSuggestionClick: null,
      ...options
    };
    
    this.isAnimating = false;
    this.queue = [];
    this.initialize();
  }
  
  /**
   * Creates and initializes the suggestion container
   */
  initialize() {
    // Create container element
    this.container = document.createElement('div');
    this.container.className = 'sliding-suggestion-container';
    
    // Create suggestion element
    this.suggestionElement = document.createElement('div');
    this.suggestionElement.className = 'sliding-suggestion';
    
    // Add suggestion to container
    this.container.appendChild(this.suggestionElement);
    
    // Add listener for suggestion click
    this.suggestionElement.addEventListener('click', () => {
      if (this.options.onSuggestionClick && this.currentSuggestion) {
        this.options.onSuggestionClick(this.currentSuggestion);
      }
    });
    
    // Add to DOM
    const parent = document.querySelector(this.options.parentSelector);
    if (parent) {
      parent.insertBefore(this.container, parent.firstChild);
    }
    
    // Start displaying suggestions
    this.startSuggestionCycle();
  }
  
  /**
   * Begins the cycle of displaying suggestions
   */
  async startSuggestionCycle() {
    await this.displayNextSuggestion();
    
    // Set up recurring cycle
    setInterval(async () => {
      await this.displayNextSuggestion();
    }, this.options.displayDuration);
  }
  
  /**
   * Displays the next suggestion with slide animation
   */
  async displayNextSuggestion() {
    if (this.isAnimating) {
      return;
    }
    
    try {
      this.isAnimating = true;
      
      // Get new suggestion
      const suggestion = await getRandomSuggestion();
      this.currentSuggestion = suggestion;
      
      // Prepare new suggestion element
      this.suggestionElement.textContent = suggestion;
      this.suggestionElement.style.transition = `transform ${this.options.transitionDuration}ms ease-in-out`;
      
      // Slide in from left
      this.suggestionElement.style.transform = 'translateX(-100%)';
      setTimeout(() => {
        this.suggestionElement.style.transform = 'translateX(0)';
      }, 50);
      
      // Wait for display duration
      await new Promise(resolve => setTimeout(resolve, this.options.displayDuration));
      
      // Slide out to right
      this.suggestionElement.style.transform = 'translateX(100%)';
      
      // Reset after animation completes
      await new Promise(resolve => setTimeout(resolve, this.options.transitionDuration));
      
    } catch (error) {
      console.error('Error displaying suggestion:', error);
    } finally {
      this.isAnimating = false;
    }
  }
}