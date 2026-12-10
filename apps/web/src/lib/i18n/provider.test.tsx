import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { I18nProvider, useI18n } from './provider';

function Probe() {
  const { locale, t, htmlLang, intlLocale } = useI18n();
  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <span data-testid="html-lang">{htmlLang}</span>
      <span data-testid="intl-locale">{intlLocale}</span>
      <span data-testid="translated">{t('common.saveChanges')}</span>
    </div>
  );
}

describe('I18nProvider', () => {
  it('falls back to English when rendered without a provider', () => {
    render(<Probe />);

    expect(screen.getByTestId('locale')).toHaveTextContent('en');
    expect(screen.getByTestId('html-lang')).toHaveTextContent('en');
    expect(screen.getByTestId('translated')).toHaveTextContent('Save changes');
  });

  it('translates descendants for the provided locale', () => {
    render(
      <I18nProvider locale="pt">
        <Probe />
      </I18nProvider>,
    );

    expect(screen.getByTestId('locale')).toHaveTextContent('pt');
    expect(screen.getByTestId('html-lang')).toHaveTextContent('pt-BR');
    expect(screen.getByTestId('intl-locale')).toHaveTextContent('pt-BR');
    expect(screen.getByTestId('translated')).toHaveTextContent('Salvar alterações');
  });
});
