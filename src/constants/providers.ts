export const OAUTH_PROVIDERS = {
  naver: { name: '네이버', color: '#03C75A', icon: 'N' },
  kakao: { name: '카카오', color: '#FEE500', icon: 'K' },
  google: { name: '구글', color: '#4285F4', icon: 'G' },
  apple: { name: '애플', color: '#000000', icon: '' },
  facebook: { name: '페이스북', color: '#1877F2', icon: 'f' },
  github: { name: 'GitHub', color: '#6E40C9', icon: 'GH' },
  other: { name: '기타', color: '#8E8E93', icon: '···' },
} as const;

export type OAuthProvider = keyof typeof OAUTH_PROVIDERS;

/**
 * Type guard to validate if a string is a valid OAuthProvider
 */
export function isValidProvider(value: string): value is OAuthProvider {
  return value in OAUTH_PROVIDERS;
}
