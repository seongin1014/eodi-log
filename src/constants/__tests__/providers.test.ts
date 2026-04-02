import { OAUTH_PROVIDERS, isValidProvider } from '../providers';

describe('OAUTH_PROVIDERS', () => {
  it('contains all 7 providers', () => {
    const keys = Object.keys(OAUTH_PROVIDERS);
    expect(keys).toHaveLength(7);
  });

  it('has naver provider', () => {
    expect(OAUTH_PROVIDERS).toHaveProperty('naver');
  });

  it('has kakao provider', () => {
    expect(OAUTH_PROVIDERS).toHaveProperty('kakao');
  });

  it('has google provider', () => {
    expect(OAUTH_PROVIDERS).toHaveProperty('google');
  });

  it('has apple provider', () => {
    expect(OAUTH_PROVIDERS).toHaveProperty('apple');
  });

  it('has facebook provider', () => {
    expect(OAUTH_PROVIDERS).toHaveProperty('facebook');
  });

  it('has github provider', () => {
    expect(OAUTH_PROVIDERS).toHaveProperty('github');
  });

  it('has other provider', () => {
    expect(OAUTH_PROVIDERS).toHaveProperty('other');
  });

  it('each provider has name, color, and icon fields', () => {
    for (const key of Object.keys(OAUTH_PROVIDERS) as Array<keyof typeof OAUTH_PROVIDERS>) {
      const provider = OAUTH_PROVIDERS[key];
      expect(provider).toHaveProperty('name');
      expect(provider).toHaveProperty('color');
      expect(provider).toHaveProperty('icon');
    }
  });
});

describe('isValidProvider', () => {
  it('returns true for all valid provider keys', () => {
    expect(isValidProvider('naver')).toBe(true);
    expect(isValidProvider('kakao')).toBe(true);
    expect(isValidProvider('google')).toBe(true);
    expect(isValidProvider('apple')).toBe(true);
    expect(isValidProvider('facebook')).toBe(true);
    expect(isValidProvider('github')).toBe(true);
    expect(isValidProvider('other')).toBe(true);
  });

  it('returns false for an unknown provider key', () => {
    expect(isValidProvider('twitter')).toBe(false);
  });

  it('returns false for an empty string', () => {
    expect(isValidProvider('')).toBe(false);
  });

  it('returns false for a numeric string', () => {
    expect(isValidProvider('123')).toBe(false);
  });

  it('is case-sensitive — uppercase keys are invalid', () => {
    expect(isValidProvider('Google')).toBe(false);
    expect(isValidProvider('NAVER')).toBe(false);
  });
});
