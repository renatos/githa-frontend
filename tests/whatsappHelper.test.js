import { describe, it, expect } from 'vitest';
import { getWhatsappLink } from '../src/utils/whatsappHelper';

describe('whatsappHelper', () => {
  it('returns # when phone is empty', () => {
    expect(getWhatsappLink('')).toBe('#');
    expect(getWhatsappLink(null)).toBe('#');
  });

  it('prefixes 55 for local Brazilian numbers', () => {
    expect(getWhatsappLink('31999998888')).toBe('https://wa.me/5531999998888');
    expect(getWhatsappLink('(31) 9999-8888')).toBe('https://wa.me/553199998888');
  });

  it('keeps Brazilian numbers that already start with 55', () => {
    expect(getWhatsappLink('5531999998888')).toBe('https://wa.me/5531999998888');
  });

  it('does not prefix 55 for international numbers starting with +', () => {
    expect(getWhatsappLink('+19176979353')).toBe('https://wa.me/19176979353');
    expect(getWhatsappLink('+1 (917) 697-9353')).toBe('https://wa.me/19176979353');
    expect(getWhatsappLink('+351912345678', 'Olá!')).toBe(
      'https://wa.me/351912345678?text=Ol%C3%A1!'
    );
  });
});
