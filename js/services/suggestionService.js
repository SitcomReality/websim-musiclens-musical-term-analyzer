import { wordlists } from '../wordlists/index.js';

/**
 * Service for generating random suggestions and managing the horizontal suggestion banner
 */
export class SuggestionService {
  constructor() {
    this.currentSuggestion = '';
    this.interval = null;
    this.fadeTimeout = null;
    this.suggestionElement = null;
    this.suggestionContainerElement = null;
    this.isTransitioning = false;
    this.clickCallback = null;
  }

  /**
   * Initialize the horizontal suggestion banner
   * @param {Function} clickCallback - Function to call when a suggestion is clicked
   */
  initialize(clickCallback) {
    this.clickCallback = clickCallback;
    this.createSuggestionContainer();
    this.startSuggestionRotation();
  }

  /**
   * Creates the DOM elements for the suggestion banner
   */
  createSuggestionContainer() {
    // Create container
    this.suggestionContainerElement = document.createElement('div');
    this.suggestionContainerElement.className = 'horizontal-suggestion-container';
    
    // Create the suggestion element
    this.suggestionElement = document.createElement('div');
    this.suggestionElement.className = 'horizontal-suggestion';
    this.suggestionContainerElement.appendChild(this.suggestionElement);
    
    // Add click handler
    this.suggestionElement.addEventListener('click', () => {
      if (this.clickCallback && this.currentSuggestion) {
        this.clickCallback(this.currentSuggestion);
      }
    });
    
    // Insert after the tagline
    const tagline = document.querySelector('.tagline');
    if (tagline && tagline.parentNode) {
      tagline.parentNode.insertBefore(this.suggestionContainerElement, tagline.nextSibling);
    }
  }

  /**
   * Starts the rotation of random suggestions
   */
  startSuggestionRotation() {
    // Show first suggestion
    this.showNewSuggestion();
    
    // Set up interval for rotation
    this.interval = setInterval(() => {
      this.rotateSuggestion();
    }, 6000); // Change suggestion every 6 seconds
  }

  /**
   * Rotates to a new suggestion with animation
   */
  rotateSuggestion() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    
    // Slide out current suggestion
    this.suggestionElement.classList.add('slide-out');
    
    // Wait for animation to complete
    setTimeout(() => {
      // Generate new suggestion
      this.showNewSuggestion();
      
      // Reset animation classes
      this.suggestionElement.classList.remove('slide-out');
      this.suggestionElement.classList.add('slide-in');
      
      // Remove slide-in class after animation completes
      setTimeout(() => {
        this.suggestionElement.classList.remove('slide-in');
        this.isTransitioning = false;
      }, 500);
    }, 500);
  }

  /**
   * Generates and displays a new random suggestion
   */
  showNewSuggestion() {
    this.currentSuggestion = this.generateRandomSuggestion();
    this.suggestionElement.textContent = this.currentSuggestion;
  }

  /**
   * Generates a random suggestion by combining words from different categories
   * @returns {string} - The generated suggestion
   */
  generateRandomSuggestion() {
    // Select 3 random word categories
    const categories = Object.keys(wordlists);
    const shuffledCategories = this.shuffleArray([...categories]);
    const selectedCategories = shuffledCategories.slice(0, 3);
    
    // Generate a word from each selected category
    const words = selectedCategories.map(category => {
      const list = wordlists[category];
      return list[Math.floor(Math.random() * list.length)];
    });
    
    // Join with spaces
    return words.join(' ');
  }

  /**
   * Shuffles an array using Fisher-Yates algorithm
   * @param {Array} array - Array to shuffle
   * @returns {Array} - Shuffled array
   */
  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  /**
   * Cleans up the service
   */
  cleanup() {
    if (this.interval) {
      clearInterval(this.interval);
    }
    if (this.fadeTimeout) {
      clearTimeout(this.fadeTimeout);
    }
  }
}