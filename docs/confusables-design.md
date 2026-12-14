# Thiết kế: Ôn cặp dễ nhầm — trò "Phân biện" (辨)

> Trạng thái: **đã duyệt, đã làm**. Quyết định ở mục 8.

## 1. Ý tưởng

Trong triều có những thần dân **trông giống nhau, tên gần giống nhau, hoặc luôn đi thành đôi**. Nhà vua hay gọi nhầm họ. Trò **Phân biện** đặt các thần dân này đứng cạnh nhau để vua phân biệt từng người.

Tính năng có hai phần:

1. **Trò chơi nhỏ thứ tư** cạnh Sứ thần, Quốc khố, Ngự yến. Mỗi câu hỏi chỉ xoay quanh một nhóm từ dễ nhầm.
2. **Triều kiến dùng nhóm dễ nhầm làm đáp án nhiễu.** Khi hỏi nghĩa của 熱い, đáp án sai có thể là "dày" (厚い) chứ không chỉ là một từ ngẫu nhiên.

Nguyên tắc chung giữ như mục Từ vựng: **trò chơi không đổi lịch ôn**, chỉ được thưởng Uy vọng như các trò khác. Triều kiến vẫn tính phẩm hàm như cũ; chỉ có cách chọn đáp án nhiễu là thay đổi.

---

## 2. Bốn loại nhóm

| Loại | Thẻ trong dữ liệu | Ví dụ | Hiện trạng dữ liệu |
|---|---|---|---|
| ☯ **Trái nghĩa** | `am=<từ>` (đã có) | 大きい↔小さい, 貸す↔借りる | Đã gắn, khoảng 95 cặp |
| 🎐 **Đồng âm khác chữ** | `trung=<từ>` (đã có) | 熱い/厚い/暑い, 早い/速い, 引く/弾く | Đã gắn, khoảng 21 nhóm |
| ⇄ **Tự / tha động từ** | Dòng `@tt` trong `n5_confuse.txt` | 開く/開ける, 消える/消す | 6 cặp |
| 👂 **Âm gần giống** | Dòng `@gan` trong `n5_confuse.txt` | 返す/帰る/貸す/借りる | 9 nhóm |

Nhóm đồng âm được gộp từ thẻ `trung=` (熱い, 厚い, 暑い nối với nhau thành một nhóm ba từ). Mỗi thẻ `am=` là một cặp hai từ. Nhóm tự/tha và âm gần chỉ khai báo ở `tools/n5_confuse.txt`, không thêm thẻ vào file từ, để không phải ghi cùng một nhóm ở hai nơi.

### 2.1 Danh sách ban đầu cho hai loại mới (chỉ gồm từ N5 có trong dữ liệu)

**Tự / tha (6 cặp):** 開く/開ける, 閉まる/閉める, 消える/消す, 並ぶ/並べる, 入る/入れる, 出る/出す.
始まる và 止まる chưa có cặp tha động từ trong N5 (始める, 止める thuộc N4), nên để dành cho sau.

**Âm gần giống (nháp, sẽ chốt khi soạn):**

| Nhóm | Vì sao hay nhầm |
|---|---|
| 返す かえす / 帰る かえる / 貸す かす / 借りる かりる | Âm gần giống nhau, nghĩa đều liên quan tới "trả, về, mượn" |
| 話す はなす / 走る はしる / 入る はいる | Cùng mở đầu bằng は |
| 聞く きく / 切る きる / 着る きる / 消える きえる | Cùng mở đầu bằng き |
| 置く おく / 押す おす / 起きる おきる | Cùng mở đầu bằng お |
| 着く つく / 作る つくる / 使う つかう | Cùng mở đầu bằng つ |
| 取る とる / 飛ぶ とぶ / 止まる とまる | Cùng mở đầu bằng と |
| 多い おおい / 大きい おおきい | Âm gần giống, nghĩa đều là "nhiều, to" |
| 少ない すくない / 小さい ちいさい | Chữ 少 và 小 gần giống nhau, nghĩa đều là "ít, nhỏ" |
| 低い ひくい / 広い ひろい | Chỉ khác một âm |

Một từ được phép nằm trong nhiều nhóm (入る vừa thuộc nhóm tự/tha, vừa thuộc nhóm âm gần).

---

## 3. Dữ liệu

### 3.1 Khai báo nhóm

Nhóm tự/tha (`@tt`), âm gần (`@gan`) và trái nghĩa (`@am`) khai báo bằng dòng đầu nhóm trong `tools/n5_confuse.txt`. `build_vocab.py` kiểm tra: từ có trong danh sách, nhóm `tt` chỉ gồm động từ, mỗi nhóm `am` đúng là một cặp `am=` trong dữ liệu từ, và **mọi cặp `am=` đều có câu điền**.

### 3.2 File câu điền mới: `tools/n5_confuse.txt`

Câu điền phải soạn tay, vì câu ví dụ có sẵn đã chia động từ (開けてください) nên không tự đổi sang từ còn lại được.

```
# @loại từ1 từ2 ...|quy tắc VI|quy tắc EN
# Dòng câu: câu có ＿|đáp án đúng|đáp án sai 1|đáp án sai 2...|dịch VI|dịch EN
@tt 開く 開ける|が + 開く: tự mở ra. を + 開ける: ai đó mở.|が + 開く: opens by itself. を + 開ける: someone opens it.
{窓|まど}が＿います。|開いて|開けて|Cửa sổ đang mở.|The window is open.
ドアを＿ください。|開けて|開いて|Hãy mở cửa ra.|Please open the door.
@gan 返す 帰る 貸す 借りる|返す trả lại · 帰る về nhà · 貸す cho mượn · 借りる mượn|...
{図書館|としょかん}に{本|ほん}を＿。|返します|帰ります|貸します|借ります|Tôi trả sách cho thư viện.|I return the book to the library.
```

Lựa chọn ghi theo đúng thứ tự từ trong dòng đầu nhóm. Script kiểm tra: mỗi từ trong nhóm phải làm đáp án đúng ít nhất một lần, và câu phải có đúng một dấu ＿.

**Đồng âm không cần soạn câu:** câu điền được sinh tự động từ câu ví dụ sẵn có bằng cách che chữ kanji và giữ furigana. Ví dụ このお茶はとても［あつ］いです, chọn 熱 / 厚 / 暑. Script báo lỗi nếu câu ví dụ không chứa chính từ đó.

**Trái nghĩa:** cả 97 cặp đều có câu điền.

**Quy tắc mặc định:** nhóm đồng âm tự ghép Hán Việt và nghĩa (熱 NHIỆT: nóng · 厚 HẬU: dày · 暑 THỬ: nóng (trời)). Nhóm trái nghĩa tự ghép "A ↔ B". Hai loại còn lại dùng quy tắc soạn tay.

### 3.3 Đầu ra trong `data/vocab-n5.js`

Thêm trường `confuse`, mỗi phần tử là một nhóm:

```
[loại, [id từ...], quy tắc VI, quy tắc EN, [[câu, vị trí từ đúng, [lựa chọn theo từ, null nếu không dùng], dịch VI, dịch EN, mã âm thanh], ...]]
```

Thứ tự lựa chọn được xáo lại khi hiện. Không cần thêm dữ liệu tiến độ, nên không phải sửa phần đồng bộ (`addMerger`).

### 3.4 Âm thanh

Câu điền soạn tay có file âm thanh `audio/cf/<mã>.mp3` (mã băm của câu đầy đủ), sinh bằng `tools/build_audio.py`, chỉ mục ở `data/audio-cf.js`. Câu đồng âm dùng lại âm thanh câu ví dụ. Nếu thiếu file thì dùng giọng đọc của trình duyệt như hiện tại.

---

## 4. Trò Phân biện

### 4.1 Mở khoá và thưởng

- **Mở khi** có ít nhất 3 nhóm mà mỗi nhóm đã tiếp kiến từ 2 từ trở lên.
- **Thưởng** như các trò khác: +5 Uy vọng mỗi lượt, dùng chung giới hạn 10 lượt mỗi ngày, phát sự kiện `game:end`.
- **Không đổi lịch ôn** và không đẩy từ lên Bảng truy nã.

### 4.2 Một lượt

- Mỗi lượt có **10 câu**. Chỉ dùng nhóm đã tiếp kiến ít nhất 2 từ, và đáp án chỉ lấy từ đã tiếp kiến.
- **Chọn nhóm:** nhóm có từ đang bị truy nã nặng ×3, nhóm có từ ở bậc Lưu dân hoặc Thứ dân nặng ×2, các nhóm còn lại ×1. Một nhóm xuất hiện tối đa 2 lần mỗi lượt và không ra liền nhau hai câu.

### 4.3 Ba dạng câu

| Dạng | Hỏi | Trả lời | Dùng cho |
|---|---|---|---|
| **Điền vào câu** | Câu có ＿ kèm bản dịch | Chọn từ đúng trong nhóm | Tự/tha, âm gần, đồng âm (chọn chữ kanji), trái nghĩa nếu có câu |
| **Chọn nghĩa** | Một từ trong nhóm | Chọn nghĩa; đáp án sai lấy trước từ cùng nhóm, đủ 3 đáp án thì thôi, thiếu thì bù bằng từ cùng từ loại | Mọi loại |
| **Nghe rồi chọn** | Nghe câu (đồng âm) hoặc nghe từ (âm gần) | Đồng âm: chọn chữ kanji. Âm gần: chọn nghĩa | Đồng âm, âm gần |

Câu điền **luôn kèm bản dịch**. Như vậy câu hỏi kiểm tra đúng chỗ người học hay nhầm: biết nghĩa rồi nhưng chọn nhầm chữ, nhầm が/を, hoặc nhầm từ nghe na ná.

### 4.4 Sau mỗi câu: thẻ so sánh

Đây là phần giúp nhớ chính. Dù trả lời đúng hay sai, app đều hiện **thẻ so sánh** của nhóm:

```
 開く あく      ⇄      開ける あける
 (tự) mở, được mở      mở (cái gì)
 窓が開いています       ドアを開けてください
 ─────────────────────────────────
 が + 開く: tự mở ra. を + 開ける: ai đó mở.
```

Mỗi cột gồm chữ, cách đọc, nút nghe, nghĩa và câu ngắn; cuối thẻ là quy tắc của nhóm. Chạm vào một cột sẽ mở hồ sơ thần dân của từ đó.

### 4.5 Màn kết thúc

Ngoài điểm số, màn kết thúc liệt kê **các nhóm trả lời sai trong lượt này** bằng thẻ so sánh rút gọn, kèm nút "Chơi lại các nhóm này" để mở một lượt chỉ gồm những nhóm đó.

---

## 5. Thay đổi trong Triều kiến

Sửa `meaningOptions` trong `js/vocab.js`:

1. Lấy các từ dễ nhầm với từ đang hỏi (thuộc bất kỳ loại nhóm nào) và có nghĩa khác từ đó.
2. Với xác suất 60%, đưa tối đa 2 từ trong số đó vào đáp án nhiễu. Không đưa luôn luôn, để người học không đoán được rằng "đáp án nằm trong cặp này".
3. Phần còn thiếu bù như hiện tại (ưu tiên cùng từ loại).
4. **Với câu dạng Nghe, không dùng từ đồng âm và từ có cùng cách đọc làm đáp án nhiễu.** Nghe あつい thì không thể biết là "nóng" hay "dày", nên câu đó sẽ không có đáp án đúng duy nhất.

Câu gõ cách đọc giữ nguyên.

---

## 6. Hồ sơ thần dân

Hồ sơ có dòng **"Dễ nhầm với:"** liệt kê các từ cùng nhóm (mọi loại), chạm vào để mở hồ sơ từ đó.

---

## 7. Các bước làm (sau khi duyệt)

| Bước | Nội dung | Kiểm tra |
|---|---|---|
| 1 | Gắn thẻ `tt`, `gan`; viết `n5_confuse.txt`; `build_vocab.py` sinh trường `confuse` | Script báo lỗi thẻ một chiều, nhóm thiếu câu, câu không có ＿ |
| 2 | Đáp án nhiễu mới trong Triều kiến | Câu Nghe của 熱い không bao giờ có "dày"; tỉ lệ đáp án lấy từ nhóm khoảng 60% |
| 3 | Trò Phân biện: mở khoá, chọn nhóm, ba dạng câu, thẻ so sánh, màn kết thúc | Điện thoại 375 px, sáng và tối; chơi với tài khoản mới học ít từ |
| 4 | Dòng "Dễ nhầm với" trong hồ sơ, nhãn mới | |
| 5 | Âm thanh `audio/cf/` | Mọi câu điền soạn tay đều có file âm thanh |

Code web vẫn viết ES5 như các phần khác.

---

## 8. Quyết định

1. Tên trò: **Phân biện** (辨).
2. Thêm thành tựu **V21 Minh quân phân xử**: một lượt Phân biện đúng hết.
3. Đồng âm là danh từ cũng đưa vào trò.
4. Soạn câu điền cho **tất cả** cặp trái nghĩa.
