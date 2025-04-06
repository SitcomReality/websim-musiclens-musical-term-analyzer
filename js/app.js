import { createApp } from 'vue';
import { getVisualAnalysis } from './services/analysisService.js';
import { getTermDefinition } from './services/definitionService.js';
import { copyToClipboard } from './utils/clipboard.js';
import { ThemeManager } from './utils/themeManager.js';
import { CONFIG } from './config.js';

// Initialize WebsimSocket for multiplayer functionality
const room = new WebsimSocket();
const SHARED_SEARCH_COLLECTION = 'sharedArtSearches_v1';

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
      recentlyUsedSuggestionIds: []
    };
  },

  computed: {
    selectedTermsString() {
      return this.selectedTerms.join(', ');
    }
  },

  methods: {
    async analyzeConcept() {
      if (!this.searchQuery.trim()) return;

      this.isLoading = true;
      this.analysisResults = null;
      this.commentary = '';
      this.refinedQuery = '';
      this.selectedTerms = [];

      try {
        const response = await getVisualAnalysis(this.searchQuery);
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
          refinedQuery: response.refinedQuery
        });
      } catch (error) {
        console.error('Error analyzing input:', error);
        alert('Sorry, we had trouble analyzing that concept. Please try again.');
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
        const existingDefinition = this.definitionHistory.find(item => item.term === term);

        if (existingDefinition) {
          this.currentDefinition = existingDefinition.definition;
        } else {
          this.currentDefinition = await getTermDefinition(term);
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
      this.searchHistory.unshift(item);

      if (this.searchHistory.length > CONFIG.ui.maxHistoryItems) {
        this.searchHistory = this.searchHistory.slice(0, CONFIG.ui.maxHistoryItems);
      }

      localStorage.setItem('artLensHistory', JSON.stringify(this.searchHistory));
    },

    addToDefinitionHistory(item) {
      this.definitionHistory = this.definitionHistory.filter(i => i.term !== item.term);
      this.definitionHistory.unshift(item);

      if (this.definitionHistory.length > CONFIG.ui.maxDefinitionHistoryItems) {
        this.definitionHistory = this.definitionHistory.slice(0, CONFIG.ui.maxDefinitionHistoryItems);
      }

      localStorage.setItem('artLensDefinitionHistory', JSON.stringify(this.definitionHistory));
    },

    loadHistoryFromStorage() {
      const saved = localStorage.getItem('artLensHistory');
      if (saved) {
        try {
          this.searchHistory = JSON.parse(saved);
        } catch (e) {
          console.error('Error loading history:', e);
          this.searchHistory = [];
        }
      }

      const savedDefinitions = localStorage.getItem('artLensDefinitionHistory');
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
      this.analyzeConcept();
    },

    useDefinitionItem(item) {
      this.currentTerm = item.term;
      this.currentDefinition = item.definition;
      this.showModal = true;
    },

    clearHistory() {
      this.searchHistory = [];
      localStorage.removeItem('artLensHistory');
    },

    clearDefinitionHistory() {
      this.definitionHistory = [];
      localStorage.removeItem('artLensDefinitionHistory');
    },

    async addToSharedSearches(searchItem) {
      try {
        await room.collection(SHARED_SEARCH_COLLECTION).create({
          query: searchItem.query,
          refinedQuery: searchItem.refinedQuery
        });
      } catch (error) {
        console.error('Error adding to shared searches:', error);
      }
    },

    loadSharedSearches() {
      room.collection(SHARED_SEARCH_COLLECTION).subscribe((searches) => {
        const validSearches = searches.filter(s => s && typeof s.query === 'string');
        this.sharedSearches = validSearches.sort((a, b) =>
          new Date(b.created_at) - new Date(a.created_at)
        ).slice(0, CONFIG.ui.maxSharedSearches);

        if (this.displayedSuggestions.length === 0 && this.sharedSearches.length > 0) {
          this.initializeDisplayedSuggestions();
        } else if (this.sharedSearches.length > 0 && this.suggestionRotationInterval === null) {
          this.startSuggestionRotation();
        } else if (this.sharedSearches.length === 0 && this.suggestionRotationInterval !== null) {
          this.stopSuggestionRotation();
          this.displayedSuggestions = [];
        }
      });
    },

    initializeDisplayedSuggestions() {
      if (this.sharedSearches.length === 0) {
        this.displayedSuggestions = [];
        this.recentlyUsedSuggestionIds = [];
        this.stopSuggestionRotation();
        return;
      }

      const shuffled = [...this.sharedSearches];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      this.displayedSuggestions = shuffled
        .slice(0, Math.min(3, shuffled.length))
        .map((s, i) => ({
          ...s,
          animationState: 'visible',
          style: { top: `${i * 40}px` }
        }));

      this.recentlyUsedSuggestionIds = this.displayedSuggestions.map(s => s.id);
      if (this.sharedSearches.length > 3) {
        this.startSuggestionRotation();
      }
    },

    startSuggestionRotation() {
      this.stopSuggestionRotation();

      if (this.sharedSearches.length > 3) {
        this.suggestionRotationInterval = setInterval(() => {
          this.rotateSuggestions();
        }, CONFIG.ui.suggestionRotationInterval);
      }
    },

    stopSuggestionRotation() {
      if (this.suggestionRotationInterval) {
        clearInterval(this.suggestionRotationInterval);
        this.suggestionRotationInterval = null;
      }
    },

    rotateSuggestions() {
      if (this.sharedSearches.length <= this.displayedSuggestions.length || this.displayedSuggestions.length === 0) {
        this.stopSuggestionRotation();
        return;
      }

      const oldestIndex = 0;
      if (!this.displayedSuggestions[oldestIndex]) return;

      const removedId = this.displayedSuggestions[oldestIndex].id;
      this.displayedSuggestions[oldestIndex].animationState = 'leaving';

      const currentIds = this.displayedSuggestions.map(s => s.id);
      const potentialSuggestions = this.sharedSearches.filter(s =>
        !currentIds.includes(s.id) && !this.recentlyUsedSuggestionIds.includes(s.id)
      );

      let candidateSuggestions = potentialSuggestions;
      if (candidateSuggestions.length === 0) {
        candidateSuggestions = this.sharedSearches.filter(s => !currentIds.includes(s.id));
      }

      if (candidateSuggestions.length === 0) {
        const leavingSuggestion = this.displayedSuggestions.find(s => s.animationState === 'leaving');
        if (leavingSuggestion) leavingSuggestion.animationState = 'visible';
        return;
      }

      const randomIndex = Math.floor(Math.random() * candidateSuggestions.length);
      const newSuggestionData = candidateSuggestions[randomIndex];

      const newSuggestion = {
        ...newSuggestionData,
        animationState: 'entering',
        style: { top: `${this.displayedSuggestions.length * 40}px` }
      };

      this.recentlyUsedSuggestionIds = [
        ...this.recentlyUsedSuggestionIds.filter(id => id !== removedId),
        newSuggestion.id
      ];

      const maxRecent = 5;
      if (this.recentlyUsedSuggestionIds.length > maxRecent) {
        this.recentlyUsedSuggestionIds = this.recentlyUsedSuggestionIds.slice(-maxRecent);
      }

      const currentDisplayed = this.displayedSuggestions.filter(s => s.animationState !== 'leaving');

      setTimeout(() => {
        this.displayedSuggestions = [
          ...currentDisplayed.slice(1),
          newSuggestion
        ];

        this.displayedSuggestions.forEach((s, i) => {
          s.style = { top: `${i * 40}px` };
          if (s.animationState === 'entering') {
            setTimeout(() => s.animationState = 'visible', 50);
          }
        });

      }, 500);
    },

    useSuggestion(suggestion) {
      this.searchQuery = suggestion.query;
      this.analyzeConcept();
    },
  },

  mounted() {
    this.loadHistoryFromStorage();
    this.loadSharedSearches();
  },

  beforeUnmount() {
    this.stopSuggestionRotation();
  }
});

const themeManager = new ThemeManager();
themeManager.initialize();

app.mount('#app');