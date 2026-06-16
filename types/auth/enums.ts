export enum AuthMessage {
  LOGIN_SUCCESS = "Đăng nhập thành công",
  LOGIN_FAIL = "Đăng nhập thất bại",
  REGISTER_SUCCESS = "Đăng ký thành công",
  REGISTER_FAIL = "Đăng ký thất bại",
  LOGOUT_SUCCESS = "Đăng xuất thành công",
  LOGOUT_FAIL = "Đăng xuất thất bại",
  EMAIL_EXISTS = "Email đã tồn tại",
  INVALID_CREDENTIALS = "Sai email hoặc mật khẩu",
  NOT_AUTHENTICATED = "Vui lòng đăng nhập",
  FORBIDDEN = "Bạn không có quyền truy cập",
  USER_NOT_FOUND = "Không tìm thấy người dùng",
}
