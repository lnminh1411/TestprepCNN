# Thêm meme của bạn

Meme hiện toàn màn hình 2 giây giữa các câu. Mỗi lần: 30% meme Việt, 70% meme Anh, dù thư mục nào nhiều file hơn.

1. Bỏ file vào `vi/` (meme tiếng Việt) hoặc `en/` (meme tiếng Anh). Không tạo thư mục con.
2. Nhận: `png`, `jpg`, `jpeg`, `webp`, `avif`, `gif`, `mp4`, `webm`. Nên dưới 1 MB. Video chạy không tiếng, chỉ thấy 2 giây đầu.
3. Muốn có chữ hoặc chọn lúc hiện, tạo `captions.toml` ngay trong `vi/` hoặc `en/`:

```toml
"meo-soc.gif" = { caption = "Đáp án vừa quay xe", moods = ["wrong"] }
"nhay.mp4" = { caption = "Dáng đi khi đúng 5 câu liền", moods = ["right", "streak"] }
```

Tên file phải khớp cả chữ hoa, chữ thường. Bỏ `moods` thì meme hiện ở mọi lúc. Bỏ `caption` thì chỉ hiện hình.

| `moods` | Khi nào |
|---|---|
| `right` | trả lời đúng |
| `wrong` | trả lời sai |
| `streak` | đúng nhiều câu liền |
| `powerup` | dùng vật phẩm |
| `final` | làm xong đề |

## Lưu ý

- Chỉ dùng hình, video bạn được phép chia sẻ. Trang web công khai, ai cũng xem được.
- Không dùng ảnh bạn cùng lớp, thầy cô hay người quen.
- Meme câu sai chỉ trêu lỗi sai, không trêu người làm bài.
- Không dùng hình chớp nháy nhanh (từ 3 lần mỗi giây).
