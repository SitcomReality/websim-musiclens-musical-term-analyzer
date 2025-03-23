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
      themeManager: new ThemeManager()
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
        this.currentDefinition = await getTermDefinition(term);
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
  }
});

// Initialize theme manager
const themeManager = new ThemeManager();
themeManager.initialize();

app.mount('#app');