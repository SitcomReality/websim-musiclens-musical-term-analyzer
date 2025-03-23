/**
 * Manages the application theme (light/dark)
 */
export class ThemeManager {
  constructor() {
    this.darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    this.currentTheme = localStorage.getItem('theme') || 'auto';
  }
  
  /**
   * Initializes theme based on user preference or system settings
   */
  initialize() {
    if (this.currentTheme === 'auto') {
      this.setThemeBySystemPreference();
      // Listen for system preference changes
      this.darkModeMediaQuery.addEventListener('change', () => {
        if (this.currentTheme === 'auto') {
          this.setThemeBySystemPreference();
        }
      });
    } else {
      this.applyTheme(this.currentTheme);
    }
  }
  
  /**
   * Sets theme based on system preference
   */
  setThemeBySystemPreference() {
    const isDarkMode = this.darkModeMediaQuery.matches;
    this.applyTheme(isDarkMode ? 'dark' : 'light');
  }
  
  /**
   * Applies the specified theme
   * @param {string} theme - 'light', 'dark', or 'auto'
   */
  setTheme(theme) {
    this.currentTheme = theme;
    localStorage.setItem('theme', theme);
    
    if (theme === 'auto') {
      this.setThemeBySystemPreference();
    } else {
      this.applyTheme(theme);
    }
  }
  
  /**
   * Applies theme CSS classes
   * @param {string} theme - 'light' or 'dark'
   */
  applyTheme(theme) {
    document.body.classList.remove('light-theme', 'dark-theme');
    document.body.classList.add(`${theme}-theme`);
  }
  
  /**
   * Toggles between light and dark theme
   */
  toggleTheme() {
    const newTheme = document.body.classList.contains('dark-theme') ? 'light' : 'dark';
    this.setTheme(newTheme);
    return newTheme;
  }
}

