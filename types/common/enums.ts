/**
 * Common Enums - Shared across modules
 */

// Collection Names
export enum CollectionName {
  QUIZZES = 'quizzes',
  QUESTIONS = 'questions',
}

// Common Messages
export enum CommonMessage {
  VALIDATION_ERROR = 'Dữ liệu không hợp lệ',
  SERVER_ERROR = 'Có lỗi xảy ra trên server',
  SERVER_RUNNING = 'Server đang chạy',
  WELCOME_MESSAGE = 'Chào mừng đến với Todo API!'
}

// Sort Direction (Common)
export enum SortDirection {
  ASC = 1,
  DESC = -1
}
