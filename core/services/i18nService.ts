import { readFileSync } from 'fs';
import { join } from 'path';

interface TranslationData {
  [key: string]: any;
}

class I18nService {
  private translations: Map<string, TranslationData> = new Map();
  private defaultLanguage = 'en';
  private currentLanguage = 'en';

  constructor() {
    this.loadTranslations();
  }

  private loadTranslations(): void {
    const languages = ['en', 'fr'];
    
    for (const lang of languages) {
      try {
        const filePath = join(__dirname, '..', 'i18n', `${lang}.json`);
        const content = readFileSync(filePath, 'utf-8');
        const translations = JSON.parse(content);
        this.translations.set(lang, translations);
      } catch (error) {
        console.error(`Failed to load translations for language ${lang}:`, error);
      }
    }
  }

  public setLanguage(language: string): void {
    if (this.translations.has(language)) {
      this.currentLanguage = language;
    } else {
      console.warn(`Language ${language} not found, using default language ${this.defaultLanguage}`);
      this.currentLanguage = this.defaultLanguage;
    }
  }

  public getLanguage(): string {
    return this.currentLanguage;
  }

  public getAvailableLanguages(): string[] {
    return Array.from(this.translations.keys());
  }

  public translate(key: string, params?: Record<string, string | number>): string {
    const translation = this.getTranslation(key, this.currentLanguage) || 
                       this.getTranslation(key, this.defaultLanguage) || 
                       key;

    if (params) {
      return this.interpolate(translation, params);
    }

    return translation;
  }

  public t(key: string, params?: Record<string, string | number>): string {
    return this.translate(key, params);
  }

  private getTranslation(key: string, language: string): string | null {
    const translations = this.translations.get(language);
    if (!translations) return null;

    const keys = key.split('.');
    let current: any = translations;

    for (const k of keys) {
      if (current && typeof current === 'object' && k in current) {
        current = current[k];
      } else {
        return null;
      }
    }

    return typeof current === 'string' ? current : null;
  }

  private interpolate(text: string, params: Record<string, string | number>): string {
    return text.replace(/\{(\w+)\}/g, (match, key) => {
      return params[key]?.toString() || match;
    });
  }

  public getTranslations(language?: string): TranslationData | null {
    const lang = language || this.currentLanguage;
    return this.translations.get(lang) || null;
  }

  public addTranslations(language: string, translations: TranslationData): void {
    const existing = this.translations.get(language) || {};
    this.translations.set(language, { ...existing, ...translations });
  }

  public reloadTranslations(): void {
    this.translations.clear();
    this.loadTranslations();
  }
}

export const i18nService = new I18nService();
export default i18nService;