# Thiết kế mục Luyện đề: "Viễn chinh"

> Trạng thái: **đã triển khai bước 1–8** (`js/exam.js`, `js/escene.js`, `tools/build_exam.py`). Các quyết định ở mục 15.

## 1. Ý tưởng

Kanji là kho báu, Từ vựng là thần dân và bờ cõi, Ngữ pháp là kinh thành. Khi vương quốc đã đủ người, đủ thành, nhà vua **xuất quân viễn chinh** (遠征) sang các **nước lân bang bên kia biển**. Mỗi đề thi thử là **một trận công thành**. Hạ hết thành của một nước là **bình định** nước đó.

Tên mục dùng "Viễn chinh" vì "Đang chinh phạt" đã là một trạng thái vùng của bản đồ Từ vựng.

Năm nguyên tắc:

1. **Giữ nguyên nguyên tắc của hệ thống thành tựu:** chỉ thưởng việc học thật, không bao giờ trừ điểm, dữ liệu đồng bộ theo người học.
2. **Đề phải giống đề thật:** đúng cấu trúc, số câu, thời gian và cách chấm đỗ/trượt của JLPT. Làm quen với đề thật là mục đích chính của mục này.
3. **Màn làm bài tĩnh như phòng thi:** không hoạ ảnh, không hoạt ảnh, không thông báo. Mọi thứ "ngầu" dồn vào màn xuất quân, màn kết quả và bản đồ viễn chinh.
4. **Thua chỉ là rút quân:** không mất gì, thành vẫn đứng đó chờ đánh lại.
5. **Nội dung tự soạn hoàn toàn:** không chép đề hay đề mẫu chính thức của JLPT.

---

## 2. Cấu trúc đề N5

Theo đề JLPT N5 từ kỳ 12/2020. Số câu và thời gian sẽ được đối chiếu lại với tài liệu chính thức của JLPT trước khi soạn.

| Phần thi | Thời gian | Dạng (問題) | Số câu |
|---|---|---|---|
| 言語知識（文字・語彙） | 20 phút | 漢字読み · 表記 · 文脈規定 · 言い換え類義 | 7 · 5 · 6 · 3 |
| 言語知識（文法）・読解 | 40 phút | 文法形式の判断 · 文の組み立て · 文章の文法 · 内容理解（短文） · 内容理解（中文） · 情報検索 | 9 · 4 · 4 · 2 · 2 · 1 |
| 聴解 | 30 phút | 課題理解 · ポイント理解 · 発話表現 · 即時応答 | 7 · 6 · 5 · 6 |

**Chấm điểm** theo thang JLPT:

| Nhóm điểm | Thang | Điểm sàn |
|---|---|---|
| Kiến thức ngôn ngữ và đọc hiểu (hai phần đầu) | 0–120 | 38 |
| Nghe hiểu | 0–60 | 19 |
| **Tổng** | 0–180 | **80** để đỗ |

JLPT không công bố điểm từng câu (điểm được quy đổi theo thang chuẩn), nên web quy đổi theo tỉ lệ câu đúng trong nhóm và ghi rõ "điểm ước tính".

---

## 3. Bản đồ viễn chinh (海図)

**Bản đồ riêng**, không dùng chung bản đồ Nhật Bản: một hải đồ cổ vẽ các nước hư cấu bên kia biển, cùng phong cách giấy washi và nét mực với bản đồ vương quốc.

- Mỗi cấp JLPT là **một nước lân bang**. Bản đầu chỉ có nước của N5; các nước N4, N3 vẽ sẵn nhưng phủ sương, ghi "Chưa đủ thuyền để vượt biển".
- Mỗi nước có **5 thành trì** và **1 vương thành**, tức 6 đề thi thử.
- Hạm đội của vua neo ở cảng nhà; khi đánh thành nào thì thuyền vẽ đường nét đứt tới thành đó.

| Cấp | Nước | Hình ảnh |
|---|---|---|
| N5 | 蒼嶼国 Thương Dữ quốc ("quần đảo xanh") | Đảo nhỏ, rừng tre, thành gỗ |
| N4 | 赤砂国 Xích Sa quốc ("cát đỏ") | Sa mạc, thành đất nung |
| N3 | 黒嶺国 Hắc Lĩnh quốc ("núi đen") | Núi đá, thành đá trên vách |

**Trạng thái một thành trì:**

| Trạng thái | Điều kiện | Hình ảnh |
|---|---|---|
| Phủ sương | Chưa mở | Gạch xám |
| Thách chiến | Đã mở, chưa hạ | Cờ địch tung bay, tướng giữ thành đứng trên cổng |
| Đã hạ | Đỗ đề này ít nhất một lần | Cờ của vua, màu ấn tín của vua |
| Toàn thắng | Đạt 3 sao (mục 5.2) | Cờ vàng, tường thành sơn lại |

Hạ đủ 5 thành và vương thành là **bình định** nước đó: cả nước đổi màu ấn tín của vua, có Lễ khải hoàn (mục 5.3).

---

## 4. Một trận công thành

### 4.1 Xuất quân (màn chuẩn bị)

Màn đầy đủ hoạ ảnh:

- **Tướng giữ thành:** chân dung, tên, một câu thách chiến. Mỗi thành một tướng, vương thành là quốc vương địch.
- **Quân số của vua:** hiển thị từ tiến độ học thật, chỉ để ngắm, không ảnh hưởng điểm:
  - **Bộ binh** = số từ vựng đạt Binh sĩ trở lên;
  - **Công thành khí** (thang mây, máy bắn đá) = số mẫu ngữ pháp đã học;
  - **Quân sư** = số kanji đã thuộc.
- **Chiến lược:** ba giai đoạn tương ứng ba phần thi, kèm thời gian từng phần.
- Nút **Xuất quân**. Có thể chọn **đề trọn** hoặc **đánh từng giai đoạn**.

### 4.2 Ba giai đoạn

| Giai đoạn | Phần thi | Trên màn kết quả |
|---|---|---|
| 1. Phá cổng | 文字・語彙 | Xe phá thành húc cổng |
| 2. Công thành | 文法・読解 | Thang mây dựng lên tường, quân leo thành |
| 3. Quyết chiến | 聴解 | Giao chiến với tướng giữ thành trong nội thành |

- Giữa hai giai đoạn có màn nghỉ ngắn (như giờ nghỉ của kỳ thi thật), không tính giờ, có thể đóng web và quay lại sau.
- Đang làm dở một giai đoạn mà thoát thì giai đoạn đó tính là **rút quân**: làm lại giai đoạn đó, các giai đoạn đã xong được giữ.
- **Đánh từng giai đoạn** vẫn được tính hạ thành khi đủ cả ba giai đoạn trong vòng 7 ngày.

### 4.3 Màn làm bài

- Giống phòng thi: câu hỏi, 4 đáp án, đồng hồ đếm ngược, bảng số câu để nhảy qua lại và đánh dấu xem lại.
- Hết giờ thì tự nộp.
- Phần nghe: mỗi đoạn chỉ phát **một lần** như thi thật; ở chế độ luyện (mục 6) mới được nghe lại.
- Không đổi màu đúng/sai trong lúc làm.
- Tận dụng phím tắt đã có ở các bài trắc nghiệm (chọn đáp án bằng 1–4).

---

## 5. Kết quả và chiến lợi phẩm

### 5.1 Màn kết quả

Chiếu lần lượt ba giai đoạn, mỗi giai đoạn khoảng 2 giây:

- Thanh "độ bền" của cổng, tường, tướng địch tụt theo điểm của phần đó.
- Nhóm điểm nào dưới điểm sàn: hoạt ảnh **mặt trận vỡ** (quân lùi lại, khói), kèm một dòng giải thích "Thiếu điểm sàn nghe hiểu: 17/19". Người học hiểu luật điểm liệt qua hình ảnh.
- **Hạ thành:** cờ địch hạ, cờ của vua kéo lên, tướng địch quỳ hàng.
- **Rút quân:** thuyền quay về cảng, Thái phó an ủi và chỉ ra phần yếu nhất.

Sau đó là bảng điểm theo thang JLPT và nút **Xem lại đáp án** (mục 7).

### 5.2 Sao chiến công

| Sao | Điều kiện |
|---|---|
| ★ | Đỗ (tổng ≥ 80, đủ cả hai điểm sàn) |
| ★★ | Tổng ≥ 120 |
| ★★★ | Tổng ≥ 150 và không phần nào bị tự nộp vì hết giờ |

Đánh lại được để lấy thêm sao. Sao không bao giờ mất.

### 5.3 Chiến lợi phẩm

- **Hàng tướng:** mỗi tướng bị hạ vào **Điện hàng tướng** trên Hồ sơ nhà vua, có chân dung và một câu tiểu sử. Quốc vương địch bị hạ có khung riêng.
- **Chiến kỳ:** cờ của mỗi thành được treo trong **Sảnh chiến kỳ**; thành Toàn thắng có cờ viền vàng.
- **Bảo vật:** mỗi vương thành có một bảo vật (ví dụ ngọc tỷ của Thương Dữ quốc), trưng bày cạnh Kỳ quan tuần.
- **Lễ khải hoàn:** bình định một nước thì có màn diễu binh, hoa giấy, tiếng trống (tắt theo `prefers-reduced-motion`), và danh xưng Võ công mới (mục 8).

Mọi hoạ ảnh vẽ bằng SVG trong code, ghép từ bộ phận dùng chung như công trình của mục Ngữ pháp: tướng ghép từ mặt, mũ giáp, giáp trụ, vũ khí; thành ghép từ tường, cổng, tháp, mái.

---

## 6. Đột kích (luyện theo dạng)

Để luyện hằng ngày giữa các trận lớn:

- Chọn một dạng (問題), làm **một lượt ngắn 5–10 câu**, không tính giờ.
- Có giải thích **ngay sau mỗi câu**, được nghe lại phần nghe.
- Câu lấy từ kho riêng của chế độ này. Không dùng câu của các đề thành trì chưa hạ, để đề thành trì vẫn "mới" khi đánh.
- Kết quả: tỉ lệ đúng theo dạng, lưu lịch sử để vẽ biểu đồ dạng yếu ở trang chủ mục.

---

## 7. Xem lại đáp án

- Từng câu: đáp án của vua, đáp án đúng, **giải thích bằng tư duy người Việt** (như mục Ngữ pháp).
- Câu liên quan từ vựng hoặc mẫu ngữ pháp đã có trong web thì kèm nút mở hồ sơ thần dân hoặc hồ sơ công trình.
- **Câu sai đẩy vào lịch ôn:** từ sai vào đợt Vong quân kế tiếp, mẫu sai đến hạn Tu bổ ngay. Không đổi cấp, chỉ đổi hạn ôn.
- Phần nghe có lời thoại (furigana, bản dịch) và nghe lại được.

---

## 8. Võ công (danh xưng viễn chinh)

Trục tiến bộ thứ tư, song song với Uy vọng, Quốc thế, Văn trị, tính theo số thành đã hạ:

| Số thành | Danh xưng |
|---|---|
| 0 | Thủ thổ (守土) |
| 1 | Xuất chinh (出征) |
| 3 | Khai cương (開疆) |
| 6 | Bình định Thương Dữ (平定) |

Khi có N4, N3 thì thêm bậc, cao nhất là **Uy chấn tứ phương** (威震四方). Danh xưng không bao giờ tụt.

---

## 9. Điều kiện mở

Mục Luyện đề hiện trên thanh điều hướng từ đầu, nhưng hải đồ còn phủ sương và ghi rõ các điều kiện còn thiếu.

- **Mở mục (đóng hạm đội):** đạt bậc **Tân vương**, **và** đã học ít nhất 8 bài ngữ pháp, **và** có ít nhất 300 từ đạt Binh sĩ trở lên.
- **Thành trì kế tiếp:** mở khi đã hạ thành trước đó, **hoặc** đã đánh thành trước ít nhất 3 lần để không bị kẹt mãi.
- **Vương thành:** phải hạ đủ 5 thành.
- **Đột kích:** mở cùng lúc với mục.

---

## 10. Uy vọng

| Hành động | Uy vọng | Giới hạn |
|---|---|---|
| Hoàn thành một trận (đủ ba giai đoạn) | +30 | 2/ngày |
| Hạ một thành **lần đầu** | +200 | Mỗi thành một lần |
| Hạ vương thành **lần đầu** | +500 (thay cho +200 của thành thường) | Mỗi nước một lần |
| Mỗi sao **mới** | +50 | Mỗi sao một lần |
| Một lượt Đột kích | +5 | 10 lượt/ngày |
| Bình định một nước | +500 | Mỗi nước một lần |

Uy vọng chỉ thưởng lần đầu đạt được, vì đánh lại cùng một đề thì có thể nhớ đáp án. Với N5, tối đa khoảng 3.000 Uy vọng.

---

## 11. Thành tựu mới (16)

Điện mới **征 Viễn chinh**, mã `E`.

| ID | Tên | Điều kiện | Độ hiếm |
|---|---|---|---|
| E1 | Giương buồm | Hoàn thành trận đầu tiên | 🟤 |
| E2–E4 | Hạ thành I–III | Hạ 1 / 3 / 5 thành | 🟤 ⚪ 🟡 |
| E5 | Chinh Đông tướng quân | Hạ vương thành N5 | 🟡 Tên dùng luôn làm danh hiệu |
| E6 | Toàn thắng | Một thành 3 sao | ⚪ |
| E7 | Vô địch hải ngoại | Cả 6 thành N5 đạt 3 sao | 💎 Danh hiệu "Uy chấn tứ phương" |
| E8 | Không mặt trận nào vỡ | Đỗ một trận mà mọi nhóm đều trên 2/3 điểm tối đa | ⚪ |
| E9 | Tai thính | Phần nghe đúng toàn bộ trong một trận | 🟡 |
| E10 | Thần tốc | Hoàn thành một trận mà mỗi phần còn dư ít nhất 1/3 thời gian, và đỗ | ⚪ |
| E11 | Bất khuất | Hạ một thành sau ít nhất 3 lần rút quân | ⚪ |
| E12–E13 | Đột kích I–II | 50 / 300 lượt Đột kích | 🟤 ⚪ |
| E14 | Tra xét kỹ càng | Xem lại toàn bộ câu sai của 5 trận | 🟤 |
| E15 🔒 | Trước giờ định mệnh | Gợi ý "Trận đánh thật". Hoàn thành một trận trong 7 ngày trước kỳ thi JLPT | ⚪ |
| E16 🔒 | Lật ngược thế cờ | Gợi ý "Từ bờ vực". Đỗ một trận khi phần đầu dưới 1/3 điểm tối đa | 🟡 |

Thay cho dòng "Luyện đề" ở mục 4.14 của tài liệu thành tựu. E15 đổi tên để không trùng thành tựu T4 "Ngày định mệnh". Tổng toàn hệ thống: 198.

---

## 12. Chiếu chỉ và Nghị sự mới

| ID | Độ khó | Nội dung | Chỉ rút khi |
|---|---|---|---|
| QE11 | Dễ | Một lượt Đột kích | Đã mở mục |
| QM11 | Vừa | Ba lượt Đột kích ở ba dạng khác nhau | Đã mở mục |
| QH11 | Khó | Hoàn thành một giai đoạn công thành | Còn thành chưa đạt 3 sao |

| ID | Nghị sự tuần | Chỉ rút khi |
|---|---|---|
| W19 | Hoàn thành một trận đủ ba giai đoạn | Đã mở mục |

---

## 13. Dữ liệu

### 13.1 Dữ liệu đề

- `data/exam-n5.js`: 6 đề thành trì và kho câu Đột kích. Mỗi câu có dạng, đề bài (furigana), 4 đáp án, đáp án đúng, giải thích VI/EN, liên kết từ/mẫu (nếu có).
- Phần nghe: lời thoại theo vai, âm thanh tạo trước bằng pipeline TTS của podcast, lưu trong `audio/`.
- Kho câu Đột kích dựng một phần từ kho câu ngữ pháp và từ vựng sẵn có; đọc hiểu và nghe hiểu soạn mới.
- Script kiểm tra: đủ số câu từng dạng, không trùng câu giữa các đề, đủ file âm thanh, đáp án đúng nằm trong 4 lựa chọn.

### 13.2 Tiến độ và đồng bộ

Thêm khoá `exam` vào `progress`:

```text
exam: {
  f: { "<mã thành>": [số sao, điểm cao nhất, số lần đánh, lúc hạ lần đầu] },
  run: { id, giai đoạn đã xong: [[điểm, số giây]...], lúc bắt đầu },
  raid: { "<dạng>": [số câu đúng, tổng số câu] }
}
```

- **Gộp từng thành:** lấy giá trị lớn hơn của từng trường; "lúc hạ lần đầu" lấy giá trị sớm hơn.
- **Trận đang dở** chỉ lưu trên thiết bị, không đồng bộ.

**Sự kiện mới** cho `App.emit`: `exam:start`, `exam:phase` (kèm phần, điểm, thời gian), `exam:end` (kèm đỗ/trượt, sao), `exam:raid`, `exam:review`. `king.js` chỉ lắng nghe.

---

## 14. Kiến trúc và các bước làm

### 14.1 File

- `tools/build_exam.py` (mới): đọc nguồn đề trong `tools/n5_exam/`, kiểm tra (mục 13.1), xuất `data/exam-n5.js` và `data/audio-exam.js`, tạo âm thanh phần nghe bằng pipeline TTS sẵn có.
- `js/exam.js` (mới): trang chủ mục, hải đồ, xuất quân, màn làm bài và đồng hồ, chấm điểm theo thang JLPT, kết quả, xem lại đáp án, Đột kích, tiến độ `exam`.
- `js/escene.js` (mới): vẽ SVG hải đồ, thành trì theo trạng thái, tướng ghép bộ phận, hoạt ảnh ba giai đoạn, Lễ khải hoàn.
- `js/king.js`: điện 征, thành tựu, Uy vọng, Chiếu chỉ, Nghị sự, Võ công, Điện hàng tướng, Sảnh chiến kỳ, bảo vật.
- `js/vocab.js`, `js/grammar.js`: hàm nhận câu sai từ Luyện đề để dời hạn ôn (mục 7).
- `js/sections.js`: bỏ mục Luyện đề khỏi danh sách "chưa làm".
- `index.html`: thêm các file mới vào danh sách script.

### 14.2 Các bước

| Bước | Nội dung | Kiểm tra |
|---|---|---|
| 1 | Định dạng nguồn đề, `build_exam.py`, soạn đề thành trì 1 làm mẫu (cả phần nghe) | Script bắt được thiếu câu, sai số câu từng dạng, câu trùng, thiếu âm thanh |
| 2 | Màn làm bài: ba phần, đồng hồ, bảng số câu, phát nghe một lần, tự nộp khi hết giờ, nghỉ giữa phần, rút quân | Hết giờ giữa chừng; thoát giữa phần; phím tắt 1–4; khổ 375 px |
| 3 | Chấm điểm, điểm sàn, sao, màn kết quả dạng bảng, xem lại đáp án, đẩy câu sai vào lịch ôn | Các ca đỗ/trượt biên: tổng 80, thiếu sàn từng nhóm; hạn ôn đổi đúng |
| 4 | Đồ hoạ: hải đồ, thành trì, tướng, hoạt ảnh ba giai đoạn và mặt trận vỡ, Lễ khải hoàn | Sáng/tối, `prefers-reduced-motion`, khổ 375 px |
| 5 | Điều kiện mở, trạng thái thành, luật đánh 3 lần, vương thành, đánh từng giai đoạn trong 7 ngày | Giả lập tiến độ trước/sau ngưỡng; gộp đồng bộ hai thiết bị |
| 6 | Đột kích và kho câu Đột kích | Không lẫn câu của thành chưa hạ |
| 7 | Soạn đề 2–6 và kho Đột kích, âm thanh | Script kiểm tra; làm thử trọn từng đề, đọc lại toàn bộ giải thích |
| 8 | Thành tựu, Uy vọng, Chiếu chỉ, Nghị sự, Võ công, chiến lợi phẩm trên Hồ sơ nhà vua | Kịch bản tự động như lúc làm thành tựu |
| 9 | Deploy | Kiểm tra trên trang thật |

---

## 15. Quyết định đã chốt

| # | Câu hỏi | Quyết định |
|---|---|---|
| 1 | Concept | Viễn chinh: đánh các nước lân bang hư cấu, mỗi đề một thành |
| 2 | Bản đồ | Hải đồ riêng, không dùng chung bản đồ Nhật Bản |
| 3 | Phần thưởng | Kiểu game: sao, hàng tướng, chiến kỳ, bảo vật, Lễ khải hoàn, Võ công (mục 5, 8) |
| 4 | Điều kiện mở | Giữ như mục 9: Tân vương, 8 bài ngữ pháp, 300 từ từ Binh sĩ; thành kế mở khi hạ thành trước hoặc đánh 3 lần |
| 5 | Số đề N5 bản đầu | 6 (5 thành và vương thành) |
| 6 | Phần nghe | Làm ngay từ bản đầu |
| 7 | Đánh lại cùng một đề | Giữ đề cố định; Uy vọng chỉ thưởng lần đầu |
| 8 | Tên nước, tướng, Võ công, Uy vọng, thành tựu | Giữ như đề xuất |
