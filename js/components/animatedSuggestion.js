import { CONFIG } from '../config.js';
import { generateRandomSuggestion } from '../services/suggestionService.js';

export class AnimatedSuggestion {
  constructor(containerSelector, onSuggestionClick) {
    this.container = document.querySelector(containerSelector);
    this.onSuggestionClick = onSuggestionClick;
    this.currentElement = null;
    this.isAnimating = false;
    this.queue = [];
    this.paused = false;
    
    this.initialize();
  }
  
  async initialize() {
    // Create container for suggestions if it doesn't exist
    if (!this.container) {
      console.error('Container element not found');
      return;
    }
    
    // Style the container
    this.container.style.position = 'relative';
    this.container.style.height = '40px';
    this.container.style.overflow = 'hidden';
    this.container.style.margin = '20px auto';
    this.container.style.maxWidth = '700px';
    
    // Start generating suggestions with initial delay
    setTimeout(() => this.startSuggestionCycle(), CONFIG.ui.animatedSuggestionDelay);
  }
  
  createSuggestionElement(text) {
    const element = document.createElement('div');
    element.className = 'animated-suggestion';
    element.textContent = text;
    element.style.position = 'absolute';
    element.style.width = '100%';
    element.style.padding = '8px';
    element.style.borderRadius = '8px';
    element.style.backgroundColor = 'var(--card-color)';
    element.style.boxShadow = 'var(--box-shadow)';
    element.style.cursor = 'pointer';
    element.style.transform = 'translateX(-100%)';
    element.style.transition = `transform ${CONFIG.ui.animatedSuggestionDuration}ms ease-in-out`;
    element.style.textAlign = 'center';
    element.style.color = 'var(--primary-color)';
    element.style.fontWeight = '500';
    
    element.addEventListener('click', () => {
      if (this.onSuggestionClick && typeof this.onSuggestionClick === 'function') {
        this.onSuggestionClick(text);
      }
    });
    
    element.addEventListener('mouseenter', () => {
      this.paused = true;
    });
    
    element.addEventListener('mouseleave', () => {
      this.paused = false;
    });
    
    return element;
  }
  
  async getNextSuggestion() {
    // If we have suggestions in queue, use them first
    if (this.queue.length > 0) {
      return this.queue.shift();
    }
    
    // Otherwise generate a new one
    return await generateRandomSuggestion();
  }
  
  async showSuggestion() {
    if (this.isAnimating || this.paused) return;
    
    this.isAnimating = true;
    
    const suggestionText = await this.getNextSuggestion();
    const element = this.createSuggestionElement(suggestionText);
    
    // Add to DOM
    this.container.appendChild(element);
    this.currentElement = element;
    
    // Force reflow to make sure initial state is applied
    void element.offsetWidth;
    
    // Slide in
    element.style.transform = 'translateX(0)';
    
    // Wait for display duration
    await new Promise(resolve => setTimeout(resolve, CONFIG.ui.animatedSuggestionInterval));
    
    if (this.paused) {
      // If paused, wait until unpaused
      const checkPause = () => {
        if (this.paused) {
          setTimeout(checkPause, 100);
        } else {
          // Slide out
          this.slideSuggestionOut();
        }
      };
      checkPause();
    } else {
      // Slide out
      this.slideSuggestionOut();
    }
  }
  
  slideSuggestionOut() {
    if (!this.currentElement) {
      this.isAnimating = false;
      return;
    }
    
    this.currentElement.style.transform = 'translateX(100%)';
    
    setTimeout(() => {
      if (this.currentElement && this.currentElement.parentNode) {
        this.currentElement.parentNode.removeChild(this.currentElement);
      }
      this.currentElement = null;
      this.isAnimating = false;
      
      // Show next suggestion
      this.showSuggestion();
    }, CONFIG.ui.animatedSuggestionDuration);
  }
  
  async startSuggestionCycle() {
    // Preload a few suggestions for smoother experience
    for (let i = 0; i < 3; i++) {
      this.queue.push(await generateRandomSuggestion());
    }
    
    // Start showing suggestions
    this.showSuggestion();
  }
  
  pause() {
    this.paused = true;
  }
  
  resume() {
    this.paused = false;
  }
}