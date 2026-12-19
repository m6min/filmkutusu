interface ErrorWithCode {
  code?: unknown
  message?: unknown
}

const FIREBASE_ERROR_MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'Geçerli bir e-posta adresi girin.',
  'auth/user-disabled': 'Bu hesap devre dışı bırakılmış.',
  'auth/user-not-found': 'Bu e-posta adresine bağlı bir hesap bulunamadı.',
  'auth/wrong-password': 'E-posta veya şifre hatalı.',
  'auth/invalid-credential': 'E-posta veya şifre hatalı.',
  'auth/email-already-in-use': 'Bu e-posta adresi zaten kullanımda.',
  'auth/weak-password': 'Şifre en az 6 karakter olmalıdır.',
  'auth/operation-not-allowed': 'Bu oturum açma yöntemi şu anda kullanılamıyor.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin.',
  'auth/network-request-failed': 'Bağlantı kurulamadı. İnternet bağlantınızı kontrol edin.',
  'auth/requires-recent-login': 'Bu işlem için yeniden giriş yapmanız gerekiyor.',
  'auth/missing-email': 'Lütfen e-posta adresinizi girin.',
  'permission-denied': 'Bu işlem için yetkiniz bulunmuyor.',
  'not-found': 'İstenen kayıt bulunamadı.',
  'already-exists': 'Bu kayıt zaten mevcut.',
  unavailable: 'Hizmet şu anda geçici olarak kullanılamıyor. Lütfen tekrar deneyin.',
  'deadline-exceeded': 'İstek zaman aşımına uğradı. Lütfen tekrar deneyin.',
  unauthenticated: 'Bu işlem için oturum açmanız gerekiyor.',
  'resource-exhausted': 'İstek sınırına ulaşıldı. Lütfen biraz bekleyin.',
  cancelled: 'İşlem iptal edildi.',
}

export function getFirebaseErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as ErrorWithCode).code
    if (typeof code === 'string') {
      return code
    }
  }
  return ''
}

export function mapFirebaseError(error: unknown, fallback = 'Beklenmeyen bir hata oluştu.'): string {
  const code = getFirebaseErrorCode(error)
  if (code && code in FIREBASE_ERROR_MESSAGES) {
    return FIREBASE_ERROR_MESSAGES[code]
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  if (typeof error === 'string' && error.trim()) {
    return error.trim()
  }
  return fallback
}
