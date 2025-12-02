import { createApp } from 'vue';
import { getMusicalAnalysis } from './services/analysisService.js';
import { getTermDefinition } from './services/definitionService.js';
import { copyToClipboard } from './utils/clipboard.js';
import { ThemeManager } from './utils/themeManager.js';
import { CONFIG } from './config.js';

// Initialize WebsimSocket for multiplayer functionality
const room = new WebsimSocket();

const app = createApp({
  data() {
    return {
      searchQuery: '',
      isLoading: false,
      analysisResults: null,
      commentary: '',
      refinedQuery: '',
      selectedTerms: [],
      showModal: false,
      currentTerm: '',
      currentDefinition: '',
      isLoadingDefinition: false,
      copyButtonText: 'Copy',
      themeManager: new ThemeManager(),
      searchHistory: [],
      showHistory: false,
      definitionHistory: [],
      showDefinitionHistory: false,
      sharedSearches: [],
      displayedSuggestions: [],
      suggestionRotationInterval: null,
      recentlyUsedSuggestionIds: [], // Track recently used suggestion IDs
      // New state for manual prompt-token input
      isAddingManualToken: false,
      manualTokenValue: ''
    };
  },
  
  computed: {
    selectedTermsString() {
      return this.selectedTerms.join(', ');
    },
    
    currentSuggestion() {
      if (this.sharedSearches.length === 0) return "Try searching for an artist, movie, concept, or anything!";
      return this.sharedSearches[0].query;
    }
  },
  
  methods: {
    async analyzeMusic() {
      if (!this.searchQuery.trim()) return;
      
      this.isLoading = true;
      this.analysisResults = null;
      this.commentary = '';
      this.refinedQuery = '';
      
      try {
        const response = await getMusicalAnalysis(this.searchQuery);
        this.analysisResults = response.categories;
        this.commentary = response.commentary;
        this.refinedQuery = response.refinedQuery;
        
        // Add to history
        this.addToHistory({
          query: this.searchQuery,
          refinedQuery: response.refinedQuery,
          commentary: response.commentary,
          timestamp: new Date().toLocaleString()
        });
        
        // Add to shared database
        this.addToSharedSearches({
          query: this.searchQuery,
          refinedQuery: response.refinedQuery,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Error analyzing input:', error);
        alert('Sorry, we had trouble analyzing that. Please try again.');
      } finally {
        this.isLoading = false;
      }
    },
    
    toggleTermSelection(term) {
      if (this.selectedTerms.includes(term)) {
        this.selectedTerms = this.selectedTerms.filter(t => t !== term);
      } else {
        this.selectedTerms.push(term);
      }
    },
    
    async showTermDefinition(term) {
      this.currentTerm = term;
      this.showModal = true;
      this.isLoadingDefinition = true;
      
      try {
        // Check if we already have the definition in history
        const existingDefinition = this.definitionHistory.find(item => item.term === term);
        
        if (existingDefinition) {
          this.currentDefinition = existingDefinition.definition;
        } else {
          this.currentDefinition = await getTermDefinition(term);
          // Add to definition history
          this.addToDefinitionHistory({
            term: term,
            definition: this.currentDefinition,
            timestamp: new Date().toLocaleString()
          });
        }
      } catch (error) {
        console.error('Error fetching definition:', error);
        this.currentDefinition = 'Sorry, we could not load the definition at this time.';
      } finally {
        this.isLoadingDefinition = false;
      }
    },
    
    closeModal() {
      this.showModal = false;
      this.currentTerm = '';
      this.currentDefinition = '';
    },
    
    async copyPromptToClipboard() {
      if (await copyToClipboard(this.selectedTermsString)) {
        this.copyButtonText = 'Copied!';
        setTimeout(() => {
          this.copyButtonText = 'Copy';
        }, 2000);
      } else {
        this.copyButtonText = 'Failed';
        setTimeout(() => {
          this.copyButtonText = 'Copy';
        }, 2000);
      }
    },
    
    /**
     * Remove a single selected term when its token is clicked
     * @param {string} term
     */
    removeTerm(term) {
      this.selectedTerms = this.selectedTerms.filter(t => t !== term);
    },

    // Start manual token input mode
    startManualTokenInput() {
      this.isAddingManualToken = true;
      this.manualTokenValue = '';
      this.$nextTick(() => {
        if (this.$refs.manualTokenInput) {
          this.$refs.manualTokenInput.focus();
        }
      });
    },

    // Commit manual token on Enter or blur
    commitManualToken() {
      const value = this.manualTokenValue.trim();
      if (value) {
        if (!this.selectedTerms.includes(value)) {
          this.selectedTerms.push(value);
        }
      }
      this.manualTokenValue = '';
      this.isAddingManualToken = false;
    },

    // Cancel manual token input on Escape
    cancelManualToken() {
      this.manualTokenValue = '';
      this.isAddingManualToken = false;
    },
    
    toggleTheme() {
      this.themeManager.toggleTheme();
    },
    
    toggleDefinitionHistory() {
      this.showDefinitionHistory = !this.showDefinitionHistory;
      if (this.showDefinitionHistory) {
        this.showHistory = false;
      }
    },
    
    toggleHistory() {
      this.showHistory = !this.showHistory;
      if (this.showHistory) {
        this.showDefinitionHistory = false;
      }
    },
    
    addToHistory(item) {
      // Add to the beginning of the array
      this.searchHistory.unshift(item);
      
      // Limit history size
      if (this.searchHistory.length > CONFIG.ui.maxHistoryItems) {
        this.searchHistory = this.searchHistory.slice(0, CONFIG.ui.maxHistoryItems);
      }
      
      // Save to localStorage
      localStorage.setItem('musicLensHistory', JSON.stringify(this.searchHistory));
    },
    
    addToDefinitionHistory(item) {
      // Check if already exists, if so remove it (to move it to the top)
      this.definitionHistory = this.definitionHistory.filter(i => i.term !== item.term);
      
      // Add to the beginning of the array
      this.definitionHistory.unshift(item);
      
      // Limit history size
      if (this.definitionHistory.length > CONFIG.ui.maxDefinitionHistoryItems) {
        this.definitionHistory = this.definitionHistory.slice(0, CONFIG.ui.maxDefinitionHistoryItems);
      }
      
      // Save to localStorage
      localStorage.setItem('musicLensDefinitionHistory', JSON.stringify(this.definitionHistory));
    },
    
    loadHistoryFromStorage() {
      const saved = localStorage.getItem('musicLensHistory');
      if (saved) {
        try {
          this.searchHistory = JSON.parse(saved);
        } catch (e) {
          console.error('Error loading history:', e);
          this.searchHistory = [];
        }
      }
      
      const savedDefinitions = localStorage.getItem('musicLensDefinitionHistory');
      if (savedDefinitions) {
        try {
          this.definitionHistory = JSON.parse(savedDefinitions);
        } catch (e) {
          console.error('Error loading definition history:', e);
          this.definitionHistory = [];
        }
      }
    },
    
    useHistoryItem(item) {
      this.searchQuery = item.query;
      this.analyzeMusic();
    },
    
    useDefinitionItem(item) {
      this.currentTerm = item.term;
      this.currentDefinition = item.definition;
      this.showModal = true;
    },
    
    clearHistory() {
      this.searchHistory = [];
      localStorage.removeItem('musicLensHistory');
    },
    
    clearDefinitionHistory() {
      this.definitionHistory = [];
      localStorage.removeItem('musicLensDefinitionHistory');
    },
    
    async addToSharedSearches(searchItem) {
      try {
        const collection = room.collection('sharedSearches');

        // Truncate the query to the first 100 characters for storage and duplicate checks
        const truncatedQuery = (searchItem.query || '').slice(0, 100);

        // 1) Prevent exact-duplicate queries from being saved again
        const existingWithSameQuery = collection
          .filter({ query: truncatedQuery })
          .getList();

        if (existingWithSameQuery && existingWithSameQuery.length > 0) {
          return; // Do not save duplicates
        }

        // 2) Create a new shared search record (store truncated query)
        await collection.create({
          query: truncatedQuery,
          refinedQuery: (searchItem.refinedQuery || '').slice(0, 100)
        });

        // 3) Enforce a maximum of 100 shared searches by purging the oldest entries
        let allSearches = collection.getList(); // newest to oldest
        if (allSearches.length > 100) {
          const excess = allSearches.slice(100); // entries beyond the 100 newest
          excess.forEach((record) => {
            collection.delete(record.id);
          });
        }
      } catch (error) {
        console.error('Error adding to shared searches:', error);
      }
    },
    
    loadSharedSearches() {
      // Subscribe to shared searches
      room.collection('sharedSearches').subscribe((searches) => {
        // Sort by most recent first
        this.sharedSearches = searches
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, CONFIG.ui.maxSharedSearches);
        
        // Initialize displayed suggestions if needed
        if (this.displayedSuggestions.length === 0 && this.sharedSearches.length > 0) {
          this.initializeDisplayedSuggestions();
        }
      });
    },
    
    initializeDisplayedSuggestions() {
      // Make a copy of shared searches to shuffle
      const shuffled = [...this.sharedSearches];
      
      // Fisher-Yates shuffle algorithm
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      
      // Take first 3 or as many as available and position them
      this.displayedSuggestions = shuffled
        .slice(0, Math.min(3, shuffled.length))
        .map((s, i) => ({
          ...s,
          animationState: 'visible',
          style: { top: `${i * 40}px` } // Position each suggestion
        }));
        
      // Track the IDs of the displayed suggestions
      this.recentlyUsedSuggestionIds = this.displayedSuggestions.map(s => s.id);
    },
    
    startSuggestionRotation() {
      // Clear any existing interval
      if (this.suggestionRotationInterval) {
        clearInterval(this.suggestionRotationInterval);
      }
      
      // Set up rotation
      this.suggestionRotationInterval = setInterval(() => {
        this.rotateSuggestions();
      }, CONFIG.ui.suggestionRotationInterval);
    },
    
    rotateSuggestions() {
      if (this.sharedSearches.length <= 3) return;
      
      // Mark the oldest suggestion for removal
      const oldestIndex = 0; // We'll always remove the first one for consistent animation
      const removedId = this.displayedSuggestions[oldestIndex].id;
      this.displayedSuggestions[oldestIndex].animationState = 'leaving';
      
      // Find a new suggestion that isn't currently displayed or recently used
      const currentIds = this.displayedSuggestions.map(s => s.id);
      const availableSuggestions = this.sharedSearches.filter(s => 
        !currentIds.includes(s.id) && !this.recentlyUsedSuggestionIds.includes(s.id)
      );
      
      // If no suggestions are available that haven't been recently used, fall back to any that aren't currently displayed
      let candidateSuggestions = availableSuggestions.length > 0 ? 
        availableSuggestions : 
        this.sharedSearches.filter(s => !currentIds.includes(s.id));
      
      if (candidateSuggestions.length === 0) return;
      
      // Randomly select a new suggestion
      const randomIndex = Math.floor(Math.random() * candidateSuggestions.length);
      const newSuggestion = {
        ...candidateSuggestions[randomIndex],
        animationState: 'entering'
      };
      
      // Position each suggestion
      const positionedSuggestions = this.displayedSuggestions.map((s, i) => ({
        ...s,
        style: { top: `${i * 40}px` }
      }));
      
      // Add the new suggestion at the bottom position
      const newIndex = positionedSuggestions.length;
      newSuggestion.style = { top: `${newIndex * 40}px` };
      
      // Update the recently used suggestions list
      this.recentlyUsedSuggestionIds = [
        ...this.recentlyUsedSuggestionIds.filter(id => id !== removedId),
        newSuggestion.id
      ];
      
      // Keep only the 4 most recent suggestion IDs
      if (this.recentlyUsedSuggestionIds.length > 4) {
        this.recentlyUsedSuggestionIds = this.recentlyUsedSuggestionIds.slice(-4);
      }
      
      // Add the new suggestion
      setTimeout(() => {
        this.displayedSuggestions = [
          ...positionedSuggestions,
          newSuggestion
        ];
        
        // Remove the old suggestion after animation completes
        setTimeout(() => {
          this.displayedSuggestions = this.displayedSuggestions
            .filter(s => s.animationState !== 'leaving')
            .map((s, i) => ({
              ...s,
              animationState: s.animationState === 'entering' ? 'visible' : s.animationState,
              style: { top: `${i * 40}px` } // Reposition remaining suggestions
            }));
        }, 500); // Match CSS transition time
      }, 100);
    },
    
    useSuggestion(suggestion) {
      this.searchQuery = suggestion.query;
      this.analyzeMusic();
    },
  },
  
  mounted() {
    this.loadHistoryFromStorage();
    this.loadSharedSearches();
    this.startSuggestionRotation();
  },
  
  beforeUnmount() {
    // Clear interval when component is destroyed
    if (this.suggestionRotationInterval) {
      clearInterval(this.suggestionRotationInterval);
    }
  }
});

// Initialize theme manager
const themeManager = new ThemeManager();
themeManager.initialize();

app.mount('#app');