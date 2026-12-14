# Thiết kế mục Từ vựng: "Thần dân và bờ cõi"

> Trạng thái: **bản nháp, chờ duyệt**. Các câu hỏi còn mở ở mục 15.

## 1. Ý tưởng

Mỗi từ vựng là một **thần dân**. Học một từ mới là **tiếp kiến** và thu nhận người đó vào vương quốc. Ôn tập là buổi **Triều kiến**: thần dân vào chầu, nhà vua phải gọi đúng tên và đúng việc của họ. Gọi đúng nhiều lần thì thần dân được thăng **phẩm hàm**, đến **Trung thần** thì không cần ôn nữa. Thái phó (nhân vật podcast) tiếp tục là người dẫn dắt.

Từ bậc **Tân vương** (lễ đăng quang), nhà vua có thêm **bản đồ Nhật Bản**. Mỗi buổi từ vựng là một vùng đất thật của Nhật. Học xong một buổi là chiếm được vùng đó; ôn vững thì sáp nhập hẳn. Từ quên lâu ngày bị **Vong quân** (忘軍, đạo quân của sự Lãng quên) đánh chiếm, phải Triều kiến để đẩy lui.

Bốn nguyên tắc:

1. **Giữ nguyên các nguyên tắc của hệ thống thành tựu:** chỉ thưởng việc học thật, không bao giờ trừ điểm, dữ liệu đồng bộ theo người học.
2. **Khai thác lợi thế của người Việt:** âm Hán Việt và những chữ kanji đã học là mẹo nhớ đầu tiên, trước mọi mẹo khác.
3. **Không để bài ôn dồn tới mức nản:** giới hạn từ mới mỗi ngày, giới hạn quy mô mỗi đợt giặc, có hưu chiến khi vắng lâu.
4. **Học đủ ba chiều:** nhìn chữ ra nghĩa, nghe ra nghĩa, và tự gõ cách đọc.

---

## 2. Dữ liệu

### 2.1 Danh sách từ

- **735 từ N5**, chia thành **16 buổi theo chủ đề**, mỗi buổi 31–60 từ.
- Danh sách gốc: 718 từ trong `tools/n5_vocab_list.csv`, lấy từ [open-anki-jlpt-decks](https://github.com/jamsinclair/open-anki-jlpt-decks) (giấy phép MIT, xem `tools/n5_vocab_list.LICENSE`), dựa trên danh sách N5 của Jonathan Waller. JLPT không còn công bố danh sách chính thức từ 2010.
- Thêm 17 câu chào hỏi cơ bản mà danh sách gốc không có (こんにちは, ありがとうございます, いただきます...).

### 2.2 Các buổi (vùng đất)

| Buổi | Chủ đề | Vùng đất |
|---|---|---|
| 1 | Chào hỏi, đại từ chỉ định (こ・そ・あ・ど) | 京都 Kinh Đô |
| 2 | Số đếm, đơn vị đếm | 九州 Cửu Châu |
| 3 | Thời gian, lịch | 奈良 Nại Lương |
| 4 | Gia đình, con người, đại từ nhân xưng, sở thích | 中国 Trung Quốc (vùng Chūgoku) |
| 5 | Cơ thể, sức khoẻ | 四国 Tứ Quốc |
| 6 | Ăn uống | 大阪 Đại Phản |
| 7 | Nhà cửa, đồ dùng | 岐阜 Kỳ Phụ |
| 8 | Phố xá, giao thông | 東京 Đông Kinh |
| 9 | Trường học, công việc | 愛知 Ái Tri |
| 10 | Mua sắm, tiền, quần áo, màu sắc | 北陸 Bắc Lục |
| 11 | Thiên nhiên, thời tiết, mùa, các thứ trong tuần | 北海道 Bắc Hải Đạo |
| 12 | Từ katakana | 長崎 Trường Kỳ |
| 13 | Động từ hằng ngày | 東北 Đông Bắc |
| 14 | Động từ di chuyển, cho nhận | 関東 Quan Đông |
| 15 | Tính từ | 東海 Đông Hải (vùng núi Phú Sĩ) |
| 16 | Phó từ, liên từ, từ để hỏi | 沖縄 Xung Thằng |

Lời giải thích từng vùng ở mục 7.3. Các tỉnh không thuộc vùng nào (ví dụ Niigata, Nagano) hiện là "đất chưa khai phá", để dành cho N4.

### 2.3 Trường dữ liệu của một từ

| Trường | Ví dụ | Ghi chú |
|---|---|---|
| Chữ | 勉強 | |
| Cách đọc | べんきょう | |
| Hán Việt | MIỄN CƯỠNG | Bỏ trống với từ kana, katakana |
| Nghĩa VI / EN | học / study | |
| Từ loại | danh từ, động từ nhóm 3 | Động từ ghi nhóm 1/2/3; tính từ ghi い/な |
| Câu ví dụ | 毎日日本語を勉強します。 | Kèm furigana, nghĩa VI/EN; ưu tiên nhân vật podcast |
| Loại mẹo | ghép quân / song sinh / giả mạo / sứ thần / âm na ná / âm dương / song trùng | Xem mục 3.2; một từ có thể có nhiều loại |
| Mẹo nhớ | "Miễn cưỡng mà vẫn phải học" | Chỉ viết cho từ khó nhớ |
| Tập podcast | n5-0012 @ 3:41 | Tự dò từ kịch bản podcast; có thể trống |
| Âm thanh | `audio/ja/<mã>.mp3` | Tạo bằng `tools/build_audio.py` như hiện tại |

Nguồn soạn là `tools/n5_words/01.txt` … `16.txt`, mỗi file một buổi; định dạng ghi ở đầu file `01.txt`. `tools/build_vocab.py n5` kiểm tra và sinh ra `data/vocab-n5.js`. Các thứ trong tuần nằm ở buổi 11 vì được đặt tên theo mặt trăng, lửa, nước, cây, vàng, đất, mặt trời.

---

## 3. Hồ sơ thần dân (thẻ từ)

### 3.1 Bố cục

- **Phần đầu:** chữ lớn (chữ kanji đã thuộc tô vàng, chạm vào để mở trang chữ đó), cách đọc, nút nghe, phẩm hàm hiện tại.
- **Phần giữa:** Hán Việt, nghĩa, từ loại, nhãn mẹo (ví dụ 🎭 Kẻ giả mạo).
- **Phần cuối:** câu ví dụ có nút nghe; nút "Nghe trong podcast" nếu từ có trong một tập; mẹo nhớ nếu có.

### 3.2 Bảy loại mẹo nhớ

| Loại | Khi nào gắn | Ví dụ |
|---|---|---|
| 🏯 **Ghép quân** | Từ chỉ gồm các chữ kanji N5 | 電 (điện) + 車 (xa) = xe điện |
| 👯 **Song sinh** | Hán Việt gần như trùng nghĩa tiếng Việt | 電話 điện thoại, 注意 chú ý, 可愛い khả ái |
| 🎭 **Kẻ giả mạo** | Hán Việt quen nhưng nghĩa khác | 勉強 miễn cưỡng = học; 大丈夫 đại trượng phu = không sao; 手紙 thủ chỉ = thư; 新聞 tân văn = báo; 結構 kết cấu = khá, đủ rồi |
| 🌍 **Sứ thần** | Từ katakana | テレビ ← TV. Kèm quy tắc: ー là nguyên âm dài, L và R đều thành hàng ら |
| 🔊 **Âm na ná** | **Chỉ từ khó nhớ** | 高い *takai*: "ta cay" vì đắt quá; 寒い *samui*: "sa mù", lạnh buốt |
| ☯ **Âm dương** | Cặp trái nghĩa | 大きい ↔ 小さい, 暑い ↔ 寒い |
| 🎐 **Song trùng** | Đồng âm khác nghĩa | はし: 橋 cầu / 箸 đũa; あめ: 雨 mưa / 飴 kẹo |

"Từ khó nhớ" gồm: từ kana không có Hán Việt, từ có Hán Việt không giúp được (giả mạo, đọc theo âm Kun), và từ người học sai nhiều (Bảng truy nã, mục 5.4). Với nhóm cuối, Thái phó gợi ý mẹo khi từ bị dán lên Bảng truy nã.

---

## 4. Phẩm hàm (ôn tập ngắt quãng)

### 4.1 Các bậc

| Bậc | Phẩm hàm | Ôn lại sau |
|---|---|---|
| 1 | Lưu dân I | 4 giờ |
| 2 | Lưu dân II | 8 giờ |
| 3 | Thứ dân I | 1 ngày |
| 4 | Thứ dân II | 2 ngày |
| 5 | Binh sĩ | 1 tuần |
| 6 | Võ tướng | 2 tuần |
| 7 | Đại thần | 1 tháng |
| 8 | Trung thần | 4 tháng, sau đó vào **Trung thần điện**, không ôn nữa |

### 4.2 Quy tắc

- **Đúng** (cả nghĩa lẫn cách đọc trong cùng lượt): lên một bậc.
- **Sai:** xuống một bậc; nếu đang từ Binh sĩ trở lên thì xuống hai bậc. Không bao giờ dưới Lưu dân I.
- **Một lượt Triều kiến** hỏi mỗi từ hai câu theo thứ tự ngẫu nhiên: nghĩa và cách đọc. Sai câu nào thì câu đó quay lại cuối lượt, nhưng kết quả của từ đã tính là sai.
- **Từ mới mỗi ngày:** cố định 10. Nếu tỉ lệ trả lời đúng trong ngày (mọi bài kiểm tra/ôn) ≥ 80% thì sau mỗi đợt mở thêm 5 từ, tối đa 20 từ/ngày; Thái phó báo khi được mở thêm.
- **Học từ mới (Tiếp kiến):** xem hồ sơ 5 từ một lần, rồi làm một bài kiểm tra ngắn trên chính 5 từ đó. Đúng hết thì cả 5 vào bậc Lưu dân I.
- Từ Trung thần vẫn xuất hiện trong trò chơi và Ngự yến, chỉ không vào hàng ôn.

Lịch ôn tự viết, không dùng thư viện FSRS, vì web vẫn viết ES5 cho trình duyệt Via.

---

## 5. Chế độ học

### 5.1 Danh sách

Danh sách từ của từng buổi, lọc theo phẩm hàm và loại mẹo. Có chế độ ẩn nghĩa (chạm để xem) giống mục Kanji.

### 5.2 Tiếp kiến (học mới)

Như mục 4.2. Thái phó giới thiệu từng nhóm 5 từ bằng một câu dẫn ngắn.

### 5.3 Triều kiến (ôn tập)

Ba dạng câu, trộn ngẫu nhiên và trộn các buổi:

| Dạng | Hỏi | Trả lời |
|---|---|---|
| Nhìn chữ | 勉強 | Chọn nghĩa trong 4 đáp án |
| Nghe | (phát âm) | Chọn nghĩa trong 4 đáp án |
| Gõ cách đọc | 勉強 · học | Gõ べんきょう |

**Gõ cách đọc:** có sẵn bộ chuyển romaji sang kana ngay trong ô nhập (gõ `benkyou` hiện べんきょう), nên không cần bàn phím tiếng Nhật; vẫn nhận kana gõ trực tiếp. Chấp nhận cả hiragana lẫn katakana cho từ katakana. Sai chính tả nhỏ (thiếu trường âm, っ) báo "gần đúng" và cho gõ lại một lần.

### 5.3b Trắc nghiệm vùng đất

Trang mỗi buổi có nút **Trắc nghiệm**: mỗi từ đã tiếp kiến của buổi một câu chọn 1 trong 4, dạng ngẫu nhiên trong: nhìn chữ chọn nghĩa, nghe chọn nghĩa, nhìn chữ chọn cách đọc (chỉ từ có kanji), nghĩa chọn chữ. Không đổi phẩm hàm, lịch ôn hay tỉ lệ đúng trong ngày. Xong lượt +5 Uy vọng, chung giới hạn 10 lượt/ngày với trò chơi nhỏ từ vựng.

### 5.4 Bảng truy nã

- Từ sai từ 4 lần trở lên bị dán lên **Bảng truy nã**, hình tấm lệnh truy nã có chữ và phẩm hàm.
- Đúng 3 lần liên tiếp thì **bắt được**: gỡ khỏi bảng. Mỗi từ mỗi ngày chỉ tính tối đa một lần đúng, nên cần 3 ngày; sai thì đếm lại từ đầu.
- Lần đúng được tính từ Triều kiến hoặc từ nút **Truy bắt** trên bảng: một lượt hỏi riêng các từ bị truy nã chưa được tính hôm nay, không đổi lịch ôn.
- Tấm lệnh truy nã hiện mẹo nhớ sẵn có của từ (nếu có). Mẹo "âm na ná" không tự sinh được nên chưa gắn thêm.

### 5.5 Trò chơi nhỏ

| Trò | Nội dung | Mở khi |
|---|---|---|
| **Sứ thần phương Tây** | Đọc từ katakana, chọn từ tiếng Anh gốc; hoặc ngược lại | Đã tiếp kiến 10 từ buổi 12 |
| **Quốc khố** | Chọn đơn vị đếm đúng cho đồ vật (つ, 人, 本, 枚, 匹, 台, 冊) và cách đọc biến âm (いっぽん, さんぼん) | Đã tiếp kiến buổi 2 |
| **Ngự yến** | 12 thẻ ngửa (6 từ, 6 nghĩa), chạm từ rồi chạm nghĩa để ghép, tính giờ. Thẻ ngửa để "không ghép sai" (V18) là nhờ nhớ từ, không phải may | Đã tiếp kiến 12 từ |
| **Phân biện** | Phân biệt từ dễ nhầm (tự/tha, âm gần, trái nghĩa, đồng âm). Xem `docs/confusables-design.md` | Đủ 2 từ trong 3 nhóm |

**Biên niên sử** (đoạn truyện chỉ dùng từ đã thuộc) để lại sau, chưa nằm trong bản này.

---

## 6. Bản đồ và chinh phạt

### 6.1 Khi nào mở

- **Trước bậc Tân vương:** mục Từ vựng dùng bình thường, các buổi hiện thành danh sách. Thẻ bản đồ hiện mờ với dòng "Đăng quang để mở bản đồ vương quốc".
- **Từ bậc Tân vương:** Lễ đăng quang có thêm dòng "Bản đồ vương quốc đã mở". Nếu đã ở bậc này từ trước, mở ngay khi cập nhật.

### 6.2 Trạng thái một vùng

| Trạng thái | Điều kiện | Hình ảnh trên bản đồ |
|---|---|---|
| Chưa khai phá | Chưa mở | Phủ sương (gạch xám) |
| Đang chinh phạt | Đã mở, chưa tiếp kiến hết từ | Màu ấn tín nhạt |
| Chiếm đóng | Đã tiếp kiến hết từ của buổi | Màu ấn tín vừa |
| Sáp nhập | 90% từ đạt Binh sĩ trở lên | Màu ấn tín đậm |
| Thái bình | 100% từ đạt Trung thần | Màu vàng, viền vàng |
| Bị vây | Có từ của vùng trong đợt Vong quân | Gạch chéo đỏ phủ lên màu trạng thái |

Bản đồ không có dấu phụ: trạng thái chỉ thể hiện bằng màu, chú giải màu nằm dưới bản đồ. Chữ tên vùng to dần khi phóng to đến khoảng 22px trên màn hình rồi giữ nguyên.

- **Bản đồ không khoá việc học:** mọi buổi vẫn học tự do theo thứ tự buổi. Vùng chưa học phủ sương; học từ đầu tiên của buổi thì vùng chuyển sang Đang chinh phạt. (Khoá theo vùng kề bị bỏ vì buổi 2 Cửu Châu không giáp buổi 1 Kinh Đô.)

### 6.3 Vong quân

- Mỗi ngày, các từ **đã quá hạn ôn** thành một **đợt giặc**, đổ bộ vào vùng chứa những từ đó.
- **Mỗi đợt tối đa 20 từ**, từ quá hạn lâu nhất vào trước. Từ quá hạn còn lại xếp hàng; đợt sau chỉ đến khi đợt trước đã bị đẩy lui. Số từ chờ ôn, dấu 敵 trên bản đồ và Triều kiến chỉ tính các từ trong đợt hiện tại.
- Triều kiến đúng các từ đó là **giải vây**. Giải vây hết đợt trong ngày được thưởng **Thủ thành** (Uy vọng, mục 9).
- **Không bao giờ trừ điểm:** vùng bị vây chỉ đổi hình ảnh, trạng thái Sáp nhập và danh xưng Quốc thế vẫn giữ. Chiếm lại vùng đã bị vây từ 3 ngày trở lên được thêm thưởng **Quang phục**.
- **Hưu chiến:** khi vua vắng từ 7 ngày trở lên rồi quay lại, ba ngày đầu mỗi đợt chỉ 10 từ, và Thái phó có lời chào "Bệ hạ hồi cung".

### 6.4 Vong tướng (trùm tuần)

- Mỗi tuần có một **Vong tướng** dẫn quân, máu bằng 50 câu Triều kiến đúng trong tuần.
- Từ trên Bảng truy nã là **gián điệp**: trả lời đúng gây gấp đôi sát thương.
- Hạ Vong tướng được thưởng và có thể là một Nghị sự tuần (mục 11).
- Không hạ được thì Vong tướng rút đi khi hết tuần, không có phạt.

### 6.5 Quốc thế (danh xưng lãnh thổ)

Trục tiến bộ thứ hai, song song với Uy vọng, tính theo số vùng **Sáp nhập**:

| Số vùng | Danh xưng |
|---|---|
| 0 | Kinh kỳ |
| 3 | Tiểu quốc |
| 6 | Vương quốc |
| 10 | Đại quốc |
| 16 | **Thiên hạ thống nhất** (天下統一) |

Hiện cạnh bậc đế vương trên Hồ sơ nhà vua. Khi có N4, các vùng chưa khai phá mở tiếp và thêm danh xưng mới.

---

## 7. Đồ hoạ bản đồ

### 7.1 Phong cách

Bản đồ cổ Nhật vẽ tay trên giấy washi, không phải đồ hoạ phẳng:

- **Nền giấy** màu ngà có vân sợi (SVG `feTurbulence`), mép giấy sẫm dần.
- **Địa hình thật:** lớp đổ bóng núi lấy từ ảnh địa hình công cộng, phủ lên đất liền với độ trong nhẹ, nên núi Phú Sĩ, dãy Alps Nhật hiện đúng chỗ.
- **Biển** hoạ tiết sóng 青海波 (seigaiha), màu chàm nhạt.
- **Đường bờ biển, sông, hồ** nét mực, dày mỏng không đều như bút lông.
- **Tên vùng** chữ Hán dọc kiểu thư pháp, kèm tên tiếng Việt nhỏ.
- **La bàn** kiểu phương Đông (十二支 hoặc 東西南北) và ô tiêu đề 大日本国全図.
- **Giao diện tối:** giấy chuyển màu mực tàu, nét vẽ vàng nhạt.

### 7.2 Nguồn dữ liệu và cách làm

- Ranh giới tỉnh, bờ biển, sông, hồ, ảnh đổ bóng địa hình: **Natural Earth** (miền công cộng, không cần ghi nguồn).
- Script mới `tools/build_map.py` (chạy một lần, không có bước build cho web): gộp tỉnh thành 16 vùng, đơn giản hoá đường nét, chiếu bản đồ, xuất `data/map-japan.js` (đường SVG) và một ảnh địa hình WebP khoảng 200 KB.
- Bản đồ hiện bằng SVG, phóng to bằng hai ngón và kéo được trên điện thoại. Chạm một vùng mở bảng thông tin vùng (mục 7.3) và nút vào buổi học.

### 7.3 Chú giải dưới bản đồ

Dưới bản đồ là danh sách 16 vùng. Mỗi vùng một thẻ: tên chữ Hán, cách đọc, **âm Hán Việt**, **ý nghĩa tên**, **một chuyện thú vị** gắn với chủ đề buổi, trạng thái và tiến độ.

| Vùng | Hán Việt | Ý nghĩa và chuyện thú vị |
|---|---|---|
| 京都 Kyōto | Kinh Đô | "Kinh đô". Là kinh đô của Nhật hơn một nghìn năm (794–1869). Nơi bắt đầu của mọi lễ nghi, nên học chào hỏi ở đây. |
| 九州 Kyūshū | Cửu Châu | "Chín châu", vì xưa gồm 9 tỉnh cổ. Vùng mang con số trong tên, học số đếm. |
| 奈良 Nara | Nại Lương | Kinh đô 710–784. Hai bộ sử cổ nhất của Nhật, Cổ sự ký (712) và Nhật Bản thư kỷ (720), ra đời thời này, nên học thời gian, lịch. Hươu ở Nara biết cúi chào. |
| 中国 Chūgoku | Trung Quốc | Không phải nước Trung Quốc: tên nghĩa là "vùng ở giữa", nằm giữa Kinh đô và Cửu Châu. Quê hương truyện Momotarō (Okayama), cậu bé được ông bà nhặt từ quả đào, nên học gia đình. |
| 四国 Shikoku | Tứ Quốc | "Bốn nước", xưa gồm 4 tỉnh. Có con đường hành hương 88 ngôi chùa dài khoảng 1.200 km đi bộ, nên học cơ thể, sức khoẻ. |
| 大阪 Ōsaka | Đại Phản | "Con dốc lớn". Thời Edo được gọi là "Bếp của thiên hạ" (天下の台所), người Osaka có câu "ăn đến sạt nghiệp" (食い倒れ), nên học ăn uống. |
| 岐阜 Gifu | Kỳ Phụ | Có làng Shirakawa-go với nhà mái tranh dốc "chắp tay" (合掌造り), di sản UNESCO, nên học nhà cửa, đồ dùng. |
| 東京 Tōkyō | Đông Kinh | "Kinh đô phía Đông", đổi tên từ Edo năm 1868. Có những nhà ga đông nhất thế giới, nên học phố xá, giao thông. |
| 愛知 Aichi | Ái Tri | "Yêu sự hiểu biết". Quê của Toyota và thành phố Nagoya công nghiệp, nên học trường học, công việc. |
| 北陸 Hokuriku | Bắc Lục | "Đất liền phía Bắc". Thành phố Kanazawa (金沢, "đầm vàng") làm ra gần như toàn bộ vàng lá của Nhật, nên học mua sắm, tiền. |
| 北海道 Hokkaidō | Bắc Hải Đạo | "Đạo biển phía Bắc". Tuyết dày, gấu nâu, lễ hội tuyết Sapporo, nên học thiên nhiên, thời tiết, động vật. |
| 長崎 Nagasaki | Trường Kỳ | "Mũi đất dài". Trong hơn 200 năm bế quan toả cảng, đảo Dejima ở đây là cửa ngõ duy nhất giao thương với phương Tây. Từ パン (bánh mì) đến từ tiếng Bồ Đào Nha qua ngả này, nên học từ katakana. |
| 東北 Tōhoku | Đông Bắc | "Phía Đông Bắc". Năm 1689 nhà thơ Bashō đi bộ khoảng 2.400 km qua vùng này, vừa đi vừa ngắm vừa viết (Áo chi tế đạo), nên học động từ hằng ngày. |
| 関東 Kantō | Quan Đông | "Phía Đông cửa ải", tức cửa ải Hakone. Muốn qua ải phải đi, đến, mang, gửi, nên học động từ di chuyển, cho nhận. |
| 東海 Tōkai | Đông Hải | "Biển phía Đông". Có núi Phú Sĩ (富士, "Phú Sĩ") cao 3.776 m, cao nhất, đẹp nhất Nhật Bản, nên học tính từ. |
| 沖縄 Okinawa | Xung Thằng | "Sợi dây ngoài khơi". Từng là **vương quốc Lưu Cầu** (琉球, 1429–1879), một vương quốc thật với nhà vua riêng. Vùng cuối cùng để thống nhất thiên hạ. |

Mọi thông tin trong bảng sẽ được kiểm tra lại với nguồn trước khi đưa lên web.

---

## 8. Vương miện phương Đông

> Trạng thái: **đã triển khai** (`crownSvg` trong `js/king.js`).

Thay vương miện kiểu châu Âu cũ bằng mũ triều phương Đông **tiến hoá theo bậc**. Giữ màu từng bậc như hiện tại để khớp màu ấn tín.

| Bậc | Danh xưng | Mũ |
|---|---|---|
| 1 | Hoàng tử nhỏ | Búi tóc cài trâm, dải lụa đỏ |
| 2 | Hoàng tử | Mũ quan nhỏ ôm búi tóc, có trâm ngang |
| 3 | Thái tử | Mũ thái tử, hai cánh ngắn ngang phía sau |
| 4 | Tân vương | **Mũ xung thiên** sơn đen: hai cánh dựng đứng phía sau, kiểu mũ vua Việt |
| 5 | Quốc vương | Xung thiên viền vàng, mặt trước **lưỡng long chầu nhật** (hai rồng chầu viên ngọc lửa) |
| 6 | Hiền vương | Xung thiên, thêm hoạ tiết mây và ngọc giữa trán |
| 7 | Đại vương | **Mũ miện** (冕) với tấm phẳng trên đỉnh, 5 chuỗi ngọc rủ trước sau |
| 8 | Thánh vương | Mũ miện 9 chuỗi ngọc |
| 9 | Thiên tử | Mũ miện **12 chuỗi ngọc**, đúng lễ chế của Thiên tử (天子十二旒) |
| 10 | Vạn thế chi vương | Mũ miện 12 chuỗi, màu mực đen viền vàng, có hào quang và rồng cuộn |

- Vẽ bằng SVG trong code, không dùng ảnh. Mỗi mũ phải nhận ra được ở cỡ nhỏ (thẻ trên trang chủ, khoảng 40 px).
- Chuỗi ngọc khẽ đung đưa trong Lễ đăng quang (CSS animation), đứng yên ở nơi khác.
- Phần này độc lập với mục Từ vựng, có thể làm trước.

---

## 9. Uy vọng

| Hành động | Uy vọng | Giới hạn |
|---|---|---|
| Tiếp kiến một từ **lần đầu** | +5 | Mỗi từ một lần trong đời |
| Trả lời đúng một câu Triều kiến | +2 | 200/ngày |
| Một từ lên Trung thần **lần đầu** | +5 | Mỗi từ một lần |
| Giải vây hết đợt giặc trong ngày (Thủ thành) | +20 | 1/ngày |
| Quang phục một vùng | +30 | 1/ngày |
| Hạ Vong tướng | +100 | 1/tuần |
| Chiếm đóng một vùng | +50 | Mỗi vùng một lần |
| Sáp nhập một vùng | +100 | Mỗi vùng một lần |
| Thiên hạ thống nhất | +500 | Một lần |
| Trò chơi nhỏ: hoàn thành một lượt | +5 | 10 lượt/ngày |

**Ước tính:** học hết N5 từ vựng trong vài tháng được thêm khoảng 15.000–20.000 Uy vọng. Cộng với N5 kanji thì vượt bậc 9 (Thiên tử, 25.000); bậc 10 vẫn cần thêm N4 hoặc các mục sau. Các mức sẽ tinh chỉnh khi chạy thử.

---

## 10. Thành tựu mới (37)

Hai điện mới: **民 Thần dân** và **疆 Bờ cõi**. Ký hiệu độ hiếm như tài liệu thành tựu: 🟤 Thường · ⚪ Hiếm · 🟡 Sử thi · 💎 Huyền thoại · 🔒 ẩn.

### 10.1 民 Thần dân (21)

| ID | Tên | Điều kiện | Độ hiếm |
|---|---|---|---|
| V1–V5 | Chiêu hiền đãi sĩ I–V | Tiếp kiến 10 / 100 / 300 / 500 / toàn bộ từ N5 | 🟤 🟤 ⚪ 🟡 🟡 Danh hiệu "Minh quân" ở V5 |
| V6–V8 | Trung thần điện I–III | 50 / 200 / toàn bộ từ N5 lên Trung thần | ⚪ 🟡 💎 |
| V9–V11 | Lâm triều I–III | Tổng 100 / 1.000 / 5.000 câu Triều kiến đúng | 🟤 ⚪ 🟡 |
| V12 | Thiên la địa võng | Dọn sạch Bảng truy nã khi bảng từng có ít nhất 10 từ | ⚪ |
| V13 | Vạch mặt kẻ giả mạo | Mọi từ "Kẻ giả mạo" đạt Binh sĩ | ⚪ |
| V14 | Cửa ngõ Dejima | 50 từ katakana đạt Binh sĩ | ⚪ |
| V15 | Quan coi kho | Một lượt Quốc khố đúng hết | 🟤 |
| V16 | Ngự bút như bay | 30 câu gõ cách đọc đúng liên tiếp | 🟡 |
| V17 | Tai rồng | Tổng 200 câu dạng Nghe đúng | ⚪ |
| V18 | Yến tiệc hoàn hảo | Một lượt Ngự yến không lật sai, dưới 60 giây | ⚪ |
| V19 🔒 | Đại trượng phu | Gợi ý "Không sao, không sao". Từ 大丈夫 đạt Binh sĩ | 🟤 |
| V20 🔒 | Lãng tử hồi đầu | Gợi ý "Lạc lối rồi quay về". Một từ từng lên Bảng truy nã đạt Trung thần | 🟡 |
| V21 | Minh quân phân xử | Một lượt Phân biện đúng hết | ⚪ |

### 10.2 疆 Bờ cõi (16)

| ID | Tên | Điều kiện | Độ hiếm |
|---|---|---|---|
| B1 | Đặt chân đất mới | Chiếm đóng vùng đầu tiên ngoài Kinh Đô | 🟤 |
| B2–B5 | Mở cõi I–IV | Sáp nhập 1 / 4 / 8 / 16 vùng | 🟤 ⚪ 🟡 💎 Danh hiệu "Thiên hạ nhân" ở B5 |
| B6–B8 | Thủ thành I–III | Thủ thành 10 / 100 / 365 ngày | 🟤 ⚪ 🟡 |
| B9–B11 | Phá Vong tướng I–III | Hạ 1 / 4 / 12 Vong tướng | 🟤 ⚪ 🟡 |
| B12 | Biên cương yên bình | 30 ngày liên tiếp có lúc không còn từ nào quá hạn (web không chạy lúc nửa đêm nên không đo được "cuối ngày") | 🟡 |
| B13 | Quang phục | Chiếm lại một vùng bị vây từ 3 ngày trở lên | 🟤 |
| B14 | Nam chí Bắc | Sáp nhập cả Cửu Châu và Bắc Hải Đạo | ⚪ |
| B15 🔒 | Vua của các vua | Gợi ý "Một vương quốc nằm ngoài khơi". Sáp nhập Xung Thằng | ⚪ |
| B16 🔒 | Theo chân Bashō | Gợi ý "Ngàn dặm đường thơ". Sáp nhập Đông Bắc trong 30 ngày kể từ khi mở | ⚪ |

**Tổng mới:** 36 (10 Thường, 14 Hiếm, 10 Sử thi, 2 Huyền thoại). Tổng toàn hệ thống: 158.

**Thành tựu H8** ("mở mọi thành tựu khác") tính theo danh sách hiện có tại thời điểm kiểm tra. Ai đã mở H8 trước khi có 36 thành tựu mới vẫn giữ (thành tựu đã mở không bao giờ mất).

---

## 11. Chiếu chỉ và Nghị sự mới

Thêm loại hoạt động **Từ vựng** vào kho, theo các quy tắc sẵn có (không trùng loại trong ngày, chỉ rút cái còn khả thi).

| ID | Độ khó | Nội dung | Chỉ rút khi |
|---|---|---|---|
| QE7 | Dễ | Trả lời đúng 20 câu Triều kiến | Có từ đến hạn hoặc từ đã tiếp kiến |
| QE8 | Dễ | Chơi 1 lượt trò chơi nhỏ | Đã mở ít nhất một trò |
| QM7 | Vừa | Tiếp kiến 5 thần dân mới | Còn từ mới và còn hạn mức trong ngày |
| QM8 | Vừa | Giải vây hôm nay | Bản đồ đã mở và đang có giặc |
| QH7 | Khó | 30 câu gõ cách đọc đúng | |
| QH8 | Khó | Bắt 3 tội phạm trên Bảng truy nã | Bảng có ít nhất 3 từ |

| ID | Nghị sự tuần | Chỉ rút khi |
|---|---|---|
| W13 | Hạ Vong tướng | Bản đồ đã mở |
| W14 | Chiếm đóng một vùng mới | Còn vùng đang chinh phạt |
| W15 | Trả lời đúng 300 câu Triều kiến | |

Mỗi tuần tối đa một Nghị sự loại Từ vựng, giống quy tắc với Trắc nghiệm.

---

## 12. Dữ liệu tiến độ và đồng bộ

Thêm khóa `vocab` vào đối tượng `progress` đang đồng bộ qua Firebase:

```text
vocab: {
  w: { "<mã từ>": [bậc, hạn ôn, số lần sai, chuỗi đúng, lần ôn cuối] },
  today: [đầu ngày, số câu đúng, tổng số câu],  // thống kê trả lời trong ngày
  wanted: { "<mã từ>": [lúc dán, số lần đúng, ngày đúng cuối, lúc bắt được] },
  wave: { d, t, k: [...] },       // đợt Vong quân hiện tại: ngày, lúc đến, mã từ
  truce: [hết hạn, lúc đặt],      // hưu chiến
  annex: { "3": thời điểm }       // vùng đã sáp nhập, giữ mãi
}
```

- **Vong tướng, Thủ thành, Quang phục, Biên cương** lưu trong `king`: sát thương là bộ đếm ngày `vdmg` (cộng theo tuần), các ngày/tuần đã đạt nằm ở `seen.boss`, `seen.repel`, `seen.restore`, `seen.calm`.

- **Gộp từng từ:** giữ bản có "lần ôn cuối" mới hơn.
- **Bộ đếm, Uy vọng, thành tựu:** dùng cơ chế nhánh thiết bị sẵn có trong `king`.
- **Dung lượng:** khoảng 800 từ × 30 byte ≈ 25 KB, còn xa giới hạn 1 MB của Firestore.

**Sự kiện mới** cho `App.emit`: `word:learn`, `word:review` (kèm dạng câu, đúng/sai), `word:rank`, `word:wanted`, `word:caught`, `map:region`, `map:repel`, `map:boss`, `game:end`. `king.js` chỉ lắng nghe, như các mục hiện có.

---

## 13. Liên kết với các mục hiện có

- **Mục Kanji:** giữ chế độ "Từ vựng đi kèm". Trang chi tiết chữ thêm dòng "Thần dân mang chữ này" dẫn sang mục Từ vựng.
- **Podcast:** nút "Nghe trong podcast" trên hồ sơ thần dân, nhảy tới đúng câu.
- **Trang chủ:** thẻ "Triều kiến" hiện số từ đến hạn và số vùng bị vây, nằm cạnh thẻ Chiếu chỉ.
- **Hồ sơ nhà vua:** thêm chỉ số "thần dân" và "Quốc thế"; hai tab điện mới 民 và 疆.

---

## 14. Các bước làm (sau khi duyệt)

| Bước | Nội dung | Kiểm tra |
|---|---|---|
| 1 | Vương miện phương Đông | Xem 10 bậc ở cỡ thẻ và cỡ lớn, sáng và tối |
| 2 | Dữ liệu: danh sách ~800 từ, 16 buổi, nghĩa, Hán Việt, câu ví dụ, mẹo, âm thanh | Script kiểm tra trường thiếu, từ trùng, file âm thanh thiếu |
| 3 | Mục Từ vựng: danh sách, hồ sơ thần dân, Tiếp kiến, Triều kiến, bộ chuyển romaji | Giả lập lịch ôn qua nhiều ngày; gõ đủ kiểu romaji |
| 4 | Thành tựu, Uy vọng, Chiếu chỉ, Nghị sự cho Từ vựng | Kịch bản tự động như lúc làm thành tựu |
| 5 | Bản đồ: `build_map.py`, vẽ bản đồ, trạng thái vùng, chú giải | Điện thoại 375 px, phóng to và kéo, sáng và tối |
| 6 | Vong quân, Vong tướng, Quốc thế, hưu chiến | Giả lập vắng 10 ngày, đợt giặc lớn |
| 7 | Trò chơi nhỏ: Sứ thần, Quốc khố, Ngự yến | |
| 8 | Deploy | Kiểm tra trên trang thật |

---

## 15. Câu hỏi còn mở

1. Bảng 16 vùng ở mục 2.2 và 7.3: giữ, hay đổi vùng hoặc chủ đề nào?
2. Mức Uy vọng ở mục 9 và danh sách thành tựu ở mục 10: giữ như đề xuất?
3. Danh xưng Quốc thế ở mục 6.5: giữ như đề xuất?
4. Thứ tự làm: vương miện trước (độc lập, nhanh), hay vào thẳng dữ liệu từ vựng?
