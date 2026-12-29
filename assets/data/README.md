# Hướng dẫn dữ liệu ôn tập (`assets/data/`)

Toàn bộ nội dung của web nằm trong thư mục này dưới dạng **JSON** — thêm, sửa hay xóa câu hỏi, chương học, ma trận đề, bộ đề gốc hay sổ tay ôn tập thì chỉ cần sửa JSON tương ứng, **không cần đụng tới code**.

Sau mỗi lần sửa, chạy kiểm tra:

```bash
node scripts/validate-data.mjs
```

Script kiểm tra JSON hợp lệ, id/đề bài trùng, đáp án hợp lệ, nhãn `lo` có trong blueprint, mỗi mục CĐR có đủ câu dự phòng, nguồn câu hợp lệ, bộ đề gốc (`presets.json`) trỏ tới câu có thật, cảnh báo chất lượng phương án (từ tuyệt đối, đáp án lộ liễu do độ dài) và in bảng độ phủ của ngân hàng.

---

## 1. Các file & vai trò

| File | Vai trò |
| --- | --- |
| `chapters.json` | Danh sách chương: tiêu đề, mô tả, trạng thái, đường dẫn file câu hỏi / sổ tay / PDF gốc. |
| `blueprint.json` | Ma trận đề thi cuối kỳ mô phỏng: tổng số câu, thời gian, ngưỡng đạt, các nhóm chương (`C1`–`C7`) và các mục tiêu chuẩn đầu ra (`C1.1`, `C2.1`, …). |
| `questions/chXX.json` | Ngân hàng câu hỏi của một chương (`01`–`07`). |
| `handbook/chXX.json` | Sổ tay ôn tập của chương: ý chính, quy tắc/mô hình, cạm bẫy, thuật ngữ. |
| `presets.json` | Các bộ đề gốc HK261 (3 đề 20 câu: Chương 1+2, 3+4+5, 6+7) để thi tính giờ hoặc luyện tập. |
| `mindmap.json` | Dữ liệu mindmap 7 chương: tâm, màu chương, các nhánh trọng tâm và ý chính. |
| `decision-trees.json` | Các cây quyết định chọn đáp án: câu hỏi, nhánh rẽ và kết luận (tiêu đề, tóm tắt, tips, mẹo nhớ). |

> `XX` trong tên file phải trùng với `id` chương trong `chapters.json`. Trong code, `id` chương dùng để nối câu hỏi với chương. Phần *Giới thiệu môn học* (đề HK261) không nằm trong đề thi cuối kỳ nên không đưa vào ngân hàng ôn tập.

---

## 2. `chapters.json`

```json
{
  "id": 2,
  "number": "2",
  "slug": "su-menh-lich-su-gccn",
  "title": "Sứ mệnh lịch sử của GCCN",
  "fullTitle": "Chương 2 — Sứ mệnh lịch sử của giai cấp công nhân",
  "description": "Mô tả ngắn hiển thị trên thẻ chương ở Trang chủ.",
  "status": "available",
  "questionsFile": "assets/data/questions/ch02.json",
  "handbookFile": "assets/data/handbook/ch02.json",
  "pdf": "materials/chuong-02-su-menh-lich-su-gccn.pdf",
  "pdfLabel": "Chương 2 — Slide bài giảng (PDF)"
}
```

- `status`: `"available"` — chương đã có dữ liệu; `"planned"` — chưa biên soạn (hiển thị mờ).
- `pdf`: đường dẫn tương đối từ thư mục gốc repo tới file PDF trong `materials/`.

---

## 3. `blueprint.json`

- `totalQuestions` (40), `durationMin` (50), `passThreshold` (50) — cấu hình đề thi cuối kỳ mô phỏng.
- `groups`: mỗi nhóm là một chương (`code`: `"C1"`…`"C7"`, `count`: số câu trên đề).
- `items`: mỗi mục tiêu CĐR có `code` (ví dụ `"C2.1"`), `short`, `title`, `count` (số câu rút trên đề), `sections`, `chapters`, `assessed`.

Tổng `count` các mục trong một nhóm phải bằng `group.count`; tổng các nhóm phải bằng `totalQuestions`. Ngân hàng câu cần có ít nhất `count` câu cho mỗi mục (khuyến nghị ≥ 3× để mỗi lần thi ra đề khác nhau).

---

## 4. `questions/chXX.json`

```json
{
  "chapter": 2,
  "title": "Chương 2 — Sứ mệnh lịch sử của giai cấp công nhân",
  "updated": "2026-12-29",
  "questions": [
    {
      "id": "c02-01",
      "topic": "2.1 Khái niệm và đặc điểm của giai cấp công nhân",
      "lo": "C2.1",
      "difficulty": "easy",
      "type": "single",
      "source": "HK261",
      "sourceRef": "HK261 · Trắc nghiệm Chương 1+2 · Câu 1",
      "prompt": "Sứ mệnh lịch sử của giai cấp công nhân trước hết được xác định bởi yếu tố nào?",
      "options": ["…", "…", "…", "…"],
      "answer": 0,
      "explanation": "Giải thích vì sao đáp án đúng và vì sao các phương án khác chưa đúng…"
    }
  ]
}
```

| Trường | Kiểu | Bắt buộc | Quy tắc |
| --- | --- | --- | --- |
| `id` | chuỗi | ✅ | Duy nhất toàn bộ ngân hàng; dạng `cXX-NN` (`c02-01`, `c08-13`…). Đánh số tăng dần, không tái sử dụng id cũ. |
| `topic` | chuỗi | ✅ | Mục/bài học tương ứng, hiển thị trên thẻ câu hỏi và khi xem lại. |
| `lo` | chuỗi | ✅ | Mã mục tiêu CĐR **có trong `blueprint.json`** (`C1.1`…`C7.4`). Quyết định câu thuộc ô nào của ma trận đề. |
| `difficulty` | chuỗi | ✅ | `"easy"`, `"medium"` hoặc `"hard"`. |
| `type` | chuỗi | ✅ | `"single"` (chọn 1 đáp án) hoặc `"multi"` (chọn nhiều). |
| `source` | chuỗi | ✅ | Nơi thu thập: `"HK261"`, `"HK221"`, `"HK211"`, `"Chuong"` (quiz chương), `"BienSoan"` (câu biên soạn). |
| `sourceRef` | chuỗi | khuyến nghị | Nguồn chi tiết, ví dụ `"HK261 · Trắc nghiệm Chương 3+4+5 · Câu 7"`, `"Biên soạn"`. |
| `prompt` | chuỗi | ✅ | Đề bài, không trùng lặp. |
| `options` | mảng chuỗi | ✅ | Từ 2–5 phương án (thường 4), không trùng nhau. |
| `answer` | số / mảng số | ✅ | `single`: chỉ số 0-based của đáp án đúng (`0` = A). `multi`: mảng các chỉ số đúng. |
| `explanation` | chuỗi | ✅ | Giải thích chi tiết: lý do đáp án đúng, vì sao phương án nhiễu sai/sai ở đâu, gợi ý mục lý thuyết liên quan. |

### Quy ước biên soạn

- Bám sát **Giáo trình Chủ nghĩa xã hội khoa học (2021)** và đề cương SP1035; không dùng số liệu không kiểm chứng được.
- Mỗi câu chỉ kiểm tra một ý; phương án nhiễu hợp lý, tránh từ tuyệt đối (`luôn`, `tất cả`, `chỉ`, `duy nhất`…) làm lộ đáp án; tránh “tất cả đáp án trên”.
- Phân bổ đáp án đúng tương đối đều A/B/C/D.

---

## 5. `handbook/chXX.json`

```json
{
  "chapter": 2,
  "title": "Sứ mệnh lịch sử của giai cấp công nhân",
  "summary": ["Ý chính cần nhớ (8–12 gạch đầu dòng)…"],
  "quickRules": [
    { "title": "Tên nhóm quy tắc / mnemonic", "items": ["…", "…"] }
  ],
  "traps": [
    { "wrong": "Hiểu nhầm thường gặp…", "right": "Cách hiểu đúng theo giáo trình…" }
  ],
  "glossary": [
    { "term": "Thuật ngữ", "definition": "Định nghĩa ngắn gọn…" }
  ]
}
```

- `summary`: ý chính bám theo các mục CĐR của chương.
- `quickRules`: 3–5 nhóm quy tắc/mô hình/bảng so sánh nhanh.
- `traps` (không bắt buộc nhưng nên có): 5–8 cặp “hiểu nhầm – đúng bản chất” để tránh bẫy thi.
- `glossary`: 10–16 thuật ngữ, hiển thị kèm ô tìm kiếm.

---

## 6. `presets.json`

```json
{
  "updated": "2026-12-29",
  "sets": [
    {
      "id": "hk261-c12",
      "badge": "HK261",
      "title": "HK261 · Chương 1 + 2",
      "description": "Đề trắc nghiệm 20 câu / 25 phút thu thập từ HK261.",
      "chapters": [1, 2],
      "durationMin": 25,
      "passThreshold": 50,
      "qids": ["c01-01", "c02-05", "…"]
    }
  ]
}
```

Mỗi phần tử `sets` là một bộ đề gốc: `qids` là danh sách id câu hỏi cố định (theo thứ tự đề gốc), `durationMin` là thời gian làm bài khi thi tính giờ. Validator kiểm tra mọi `qid` phải tồn tại trong ngân hàng. File này có thể sinh lại tự động từ các câu có `source: "HK261"` bằng lệnh `node scripts/build-presets.mjs`.

---


---

## 7. `mindmap.json`

```json
{
  "root": { "label": "CNXHKH · SP1035", "sub": "7 chương · 266 câu · 26 mục tiêu CĐR" },
  "chapters": [
    {
      "id": 4,
      "code": "C4",
      "title": "Dân chủ & Nhà nước XHCN",
      "short": "Dân chủ – Nhà nước",
      "color": "#f59e0b",
      "icon": "🏛️",
      "branches": [
        { "title": "Tên nhánh trọng tâm", "items": ["Ý chính 1…", "Ý chính 2…"] }
      ]
    }
  ]
}
```

- `id` phải khớp với `chapters.json`; validator kiểm tra đủ 7 chương.
- `color` dạng `#rrggbb` (dùng cho đường nối, badge và nền node trung tâm); `short` hiển thị trên node toàn cảnh; mỗi chương nên có 4–6 `branches`, mỗi nhánh 2–5 `items` ngắn gọn.

## 8. `decision-trees.json`

```json
{
  "trees": [
    {
      "id": "c3",
      "chapter": 3,
      "chapterLabel": "Chương 3",
      "icon": "🌅",
      "title": "CNXH – Thời kỳ quá độ – Việt Nam",
      "subtitle": "Chọn đúng khái niệm và giai đoạn trong Chương 3",
      "practiceChapters": [3],
      "start": "n_start",
      "nodes": {
        "n_start": {
          "type": "question",
          "text": "Câu hỏi tại nút hiện tại…",
          "hint": "Gợi ý suy luận (không bắt buộc).",
          "options": [
            { "label": "Nhánh trả lời 1", "next": "r_a" },
            { "label": "Nhánh trả lời 2", "next": "n_tiep" }
          ]
        },
        "r_a": {
          "type": "result",
          "title": "Kết luận: …",
          "summary": "Tóm tắt kiến thức chuẩn…",
          "tips": ["Điểm cần nhớ 1…", "Điểm cần nhớ 2…"],
          "memory": "Mẹo nhớ ngắn",
          "chapter": 3
        }
      }
    }
  ]
}
```

- `start`: node bắt đầu; mọi `options[].next` phải trỏ tới node tồn tại (validator kiểm tra + cảnh báo node mồ côi).
- Node `type: "question"` cần `text`, `options` (≥ 2 lựa chọn `label` + `next`), có thể thêm `hint`.
- Node `type: "result"` cần `title`, `summary`, `tips` (≥ 1); nên thêm `memory` và `chapter` để hiện nút **Luyện chương N →** + **Mở sổ tay**.
- Cây có `practiceChapters` sẽ hiện nút luyện nhiều chương (ví dụ `[1, 2]` cho Chương 1–2).

---

## 9. Dữ liệu học tập được lưu ở đâu?

Tất cả nằm trong **localStorage / sessionStorage** của trình duyệt (không có máy chủ, không thu thập dữ liệu cá nhân):

| Khóa | Nội dung |
| --- | --- |
| `cnxhkh:store:v1` | Tiến độ từng câu, câu đánh dấu ★, lịch sử làm bài, giao diện sáng/tối, hiệu ứng + nhạc nền và âm lượng |
| `cnxhkh:session:v1` | Bài đang làm dở (bài thi có đồng hồ vẫn tiếp tục tính giờ) |
| `cnxhkh:result:v1` | Kết quả lượt làm gần nhất để xem lại khi tải lại trang |

Muốn xóa: vào **Tiến độ → Xóa toàn bộ dữ liệu học tập**.
