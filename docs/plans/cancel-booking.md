# Plan: từ chối huỷ lịch không hợp lệ

Bản gốc: starter-booking-app Session 11, commit và tag v0.1. Phạm vi: bổ sung quy tắc từ chối cho chức năng huỷ đã có, giữ dữ liệu và giao diện hiện tại.

## Tiêu chí nghiệm thu

Lịch đã đặt trong tương lai: bấm Huỷ lịch và xác nhận; lịch đổi sang Đã huỷ, tải lại vẫn còn dòng và trạng thái. Ví dụ lịch ngày 2099-06-01 09:00.
Lịch đã huỷ: gửi yêu cầu huỷ lần nữa; nhận 409 và thông báo, trạng thái không đổi, không huỷ thêm lịch khác trong chuỗi.
Lịch đã bắt đầu hoặc đã qua: gửi yêu cầu huỷ; nhận 409 và thông báo, lịch vẫn Đã đặt. Tại đúng giờ bắt đầu cũng bị từ chối.
Chuỗi tương lai: chọn huỷ từ một buổi trở đi; buổi được chọn và các buổi sau đổi trạng thái, buổi trước giữ nguyên. Dữ liệu cũ vẫn đọc được sau khi tải lại.

## Task 1: lịch đã huỷ

Test: tạo lịch tương lai, huỷ một lần, huỷ lại với single và following; kiểm 409 và dữ liệu không đổi. Chạy npm test, lưu kết quả đỏ; commit test trước code. Sau đó thêm chặn ở API, chạy lại và lưu xanh; không sửa test.

## Task 2: lịch đã bắt đầu

Test: tạo lịch quá khứ và kiểm từ chối single/following, trạng thái không đổi; kiểm ranh giới bắt đầu và lịch tương lai. Chạy npm test, lưu đỏ; commit test trước code. Thêm chặn ở API và hiển thị lỗi trên giao diện nếu cần; chạy lại và lưu xanh.

## Kiểm tra và phát hành

Cố ý bỏ một quy tắc từ chối trong code, chạy test để xác nhận test trượt rồi khôi phục. Kiểm từng tiêu chí bằng trình duyệt, dữ liệu v0.1, npm test và npm run build. Ghi bằng chứng, CHANGELOG và hướng dẫn triển khai; tag v0.2 ở commit phát hành.

## Tình trạng thực tế

Đã viết test và code cho hai quy tắc, theo các commit test/feat riêng. Không chạy test hoặc ứng dụng theo yêu cầu; chưa có bằng chứng đỏ/xanh hay kết quả pass/fail.
Chưa thực hiện mutation, kiểm tra trình duyệt, build hoặc phát hành v0.2. Cần các bước kiểm tra này trước khi coi bài hoàn tất.
