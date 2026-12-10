import { describe, expect, it } from 'vitest';

import { en } from './dictionaries/en';
import { pt } from './dictionaries/pt';
import { createTranslator, translate } from './translate';

describe('translate', () => {
  it('returns English copy for the default locale', () => {
    expect(translate('en', 'auth.signIn.submit')).toBe('Sign in');
  });

  it('returns Portuguese copy for the pt locale', () => {
    expect(translate('pt', 'auth.signIn.submit')).toBe('Entrar');
  });

  it('interpolates placeholder values', () => {
    expect(translate('en', 'tasks.progressLabel', { percent: 40 })).toBe('40 percent complete');
    expect(translate('pt', 'tasks.progressLabel', { percent: 40 })).toBe('40 por cento concluído');
  });

  it('leaves unknown placeholders intact instead of throwing', () => {
    expect(translate('en', 'projects.deleteQuestion', {})).toBe(
      'Delete “{name}”? Its tasks, wiki pages, schedule and memberships will also be permanently deleted.',
    );
  });

  it('binds a translator to one locale', () => {
    const t = createTranslator('pt');
    expect(t('common.saveChanges')).toBe('Salvar alterações');
  });

  it('keeps both dictionaries in key sync', () => {
    expect(Object.keys(pt).sort()).toEqual(Object.keys(en).sort());
  });
});
