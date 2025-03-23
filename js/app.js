import { createApp } from 'vue';
import { getMusicalAnalysis } from './services/analysisService.js';
import { getTermDefinition } from './services/definitionService.js';
import { copyToClipboard } from './utils/clipboard.js';
import { ThemeManager } from './utils/themeManager.js';
import { CONFIG } from './config.js';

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
      showDefinitionHistory: false
    };
  },
  
  computed: {
    selectedTermsString() {
      return this.selectedTerms.join(', ');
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
    }
  },
  
  mounted() {
    this.loadHistoryFromStorage();
  }
});

// Initialize theme manager
const themeManager = new ThemeManager();
themeManager.initialize();

app.mount('#app');