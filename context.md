
## CHƯƠNG 1: GIỚI THIỆU CHUNG VỀ ĐỀ TÀI

### 1.1. Mô tả vấn đề và bối cảnh hệ thống
Trong bối cảnh thị trường bán lẻ tại Việt Nam ngày càng phát triển, mô hình cửa hàng tiện lợi (convenience store) đang bùng nổ mạnh mẽ với sự xuất hiện của nhiều chuỗi lớn như VinMart+, Circle K, FamilyMart, GS25,... Các cửa hàng tiện lợi hiện đại cần xử lý khối lượng giao dịch lớn, quản lý hàng trăm đến hàng nghìn mã sản phẩm, đảm bảo tồn kho chính xác và đáp ứng nhu cầu báo cáo theo thời gian thực.

Hiện trạng tại nhiều cửa hàng tiện lợi quy mô vừa và nhỏ cho thấy việc quản lý vẫn còn thủ công hoặc dùng các phần mềm rời rạc, dẫn đến các vấn đề như:
* Không theo dõi được tồn kho theo thời gian thực, dẫn đến thiếu hàng hoặc tồn đọng hàng quá hạn.
* Doanh thu, chi phí nhập hàng và lợi nhuận khó tổng hợp chính xác.
* Quy trình nhập hàng, trả hàng cho nhà cung cấp thiếu minh bạch và không có lịch sử.
* Chương trình khuyến mãi và quản lý khách hàng thân thiết chưa được hỗ trợ tự động.
* Không có báo cáo phân tích để hỗ trợ ra quyết định kinh doanh.

Hệ thống Quản lý Cửa hàng Tiện lợi được xây dựng nhằm tin học hóa toàn bộ hoạt động vận hành của cửa hàng, từ bán hàng tại quầy (POS), quản lý tồn kho, nhập hàng, quản lý nhân sự đến báo cáo thống kê tổng hợp.

### 1.2. Mục tiêu đề tài
* Xây dựng hệ thống phần mềm quản lý cửa hàng tiện lợi tích hợp đầy đủ các nghiệp vụ cốt lõi.
* Hỗ trợ bán hàng nhanh chóng tại quầy thu ngân với giao diện trực quan.
* Quản lý hàng tồn kho chính xác, cảnh báo khi sắp hết hàng hoặc sắp hết hạn sử dụng.
* Quản lý nhập hàng từ nhà cung cấp, theo dõi công nợ và lịch sử giao dịch.
* Quản lý thông tin nhân viên, ca làm việc và chấm công.
* Tích hợp chương trình khách hàng thân thiết và khuyến mãi tự động.
* Cung cấp bộ báo cáo doanh thu, lợi nhuận, hàng tồn kho theo nhiều chiều phân tích.
* Đảm bảo bảo mật dữ liệu, phân quyền chặt chẽ theo vai trò người dùng.

### 1.3. Phạm vi hệ thống và đối tượng sử dụng
Hệ thống phục vụ cho một hoặc nhiều cửa hàng tiện lợi trong cùng một chuỗi, bao gồm các đối tượng người dùng sau:

| STT | Vai trò | Mô tả |
| :--- | :--- | :--- |
| 1 | Quản lý cửa hàng (Manager) | Quản lý toàn bộ hoạt động cửa hàng, xem báo cáo, cấu hình hệ thống, quản lý nhân sự và kho hàng |
| 2 | Thu ngân (Cashier) | Thực hiện giao dịch bán hàng tại quầy POS, xử lý đổi trả, áp dụng khuyến mãi |
| 3 | Nhân viên kho (Stock Keeper) | Nhập hàng từ NCC, kiểm kho, điều chỉnh tồn kho, quản lý vị trí hàng hóa |
| 4 | Kế toán (Accountant) | Theo dõi doanh thu, chi phí, công nợ nhà cung cấp, xuất báo cáo tài chính |
| 5 | Quản trị hệ thống (Admin) | Quản lý tài khoản người dùng, phân quyền, cấu hình hệ thống, sao lưu dữ liệu |
| 6 | Khách hàng (Customer) | Thực hiện mua hàng, tích điểm thành viên, nhận khuyến mãi (tương tác qua thu ngân) |

### 1.4. Bảng phân quyền chức năng
Bảng dưới đây mô tả phân quyền chi tiết theo từng vai trò trong hệ thống (✓ = Có quyền, ✗ = Không có quyền, R = Chỉ đọc):

| Chức năng | Admin | Manager | Cashier | Stock Keeper | Accountant |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Quản lý tài khoản NV | ✓ | R | ✗ | ✗ | ✗ |
| Phân quyền hệ thống | ✓ | ✗ | ✗ | ✗ | ✗ |
| Bán hàng (POS) | R | R | ✓ | ✗ | ✗ |
| Đổi / Trả hàng | ✗ | ✓ | ✓ | ✗ | ✗ |
| Quản lý sản phẩm | ✓ | ✓ | R | R | R |
| Nhập hàng từ NCC | ✗ | ✓ | ✗ | ✓ | R |
| Kiểm kho / Điều chỉnh | ✗ | ✓ | ✗ | ✓ | ✗ |
| Quản lý NCC | ✗ | ✓ | ✗ | ✓ | R |
| Quản lý khuyến mãi | ✗ | ✓ | R | R | ✗ |
| Quản lý KH thân thiết | ✗ | ✓ | ✓ | R | R |
| Tự chấm công (Check-in/out)| ✓ | ✓ | ✓ | ✓ | ✓ |
| Quản lý nhân viên/ca | ✗ | ✓ | ✗ | R | ✗ |
| Xem báo cáo doanh thu | ✓ | ✓ | ✗ | ✗ | ✓ |
| Báo cáo tồn kho | ✓ | ✓ | ✗ | R | ✓ |
| Báo cáo công nợ NCC | ✗ | ✓ | ✗ | ✗ | ✓ |
| Cấu hình hệ thống | ✓ | R | ✗ | ✗ | ✗ |
| Sao lưu & phục hồi DL | ✓ | ✗ | ✗ | ✗ | ✗ |

---

## CHƯƠNG 2: XÁC ĐỊNH YÊU CẦU VÀ PHÂN TÍCH NGHIỆP VỤ

### 2.1. Khảo sát hiện trạng

#### 2.1.1. Kế hoạch khảo sát
Kế hoạch khảo sát được thực hiện trong 2 tuần với các hoạt động sau:

| Hoạt động | Đối tượng | Thời gian | Phương pháp |
| :--- | :--- | :--- | :--- |
| Quan sát quy trình bán hàng | Thu ngân, KH tại quầy | Tuần 1 | Quan sát trực tiếp |
| Phỏng vấn quản lý cửa hàng | Quản lý cửa hàng | Tuần 1 | Phỏng vấn bán cấu trúc |
| Phỏng vấn nhân viên kho | Nhân viên kho | Tuần 1 | Phỏng vấn + khảo sát form |
| Thu thập tài liệu quy trình | Kế toán, quản lý | Tuần 2 | Thu thập và phân tích tài liệu |
| Khảo sát qua bảng hỏi | Toàn bộ nhân viên | Tuần 2 | Google Form online |

#### 2.1.2. Kịch bản phỏng vấn
**Kịch bản phỏng vấn Quản lý cửa hàng:**
* Hiện tại cửa hàng đang sử dụng phần mềm/hệ thống nào để quản lý? Khó khăn gặp phải?
* Quy trình nhập hàng từ nhà cung cấp như thế nào? Có bao nhiêu nhà cung cấp thường xuyên?
* Tần suất kiểm kê hàng tồn kho? Cách xử lý hàng hết hạn, hàng lỗi?
* Hệ thống báo cáo doanh thu hiện tại? Báo cáo nào cần nhất?
* Kỳ vọng gì đối với hệ thống mới?

**Kịch bản phỏng vấn Thu ngân:**
* Quy trình bán hàng hiện tại gồm các bước nào?
* Những tình huống nào thường gây khó khăn (hoàn trả, áp dụng khuyến mãi...)?
* Thời gian trung bình xử lý một giao dịch? Thời gian chờ đợi của khách?
* Yêu cầu về giao diện thu ngân: đơn giản, tốc độ, hỗ trợ thanh toán?

#### 2.1.3. Tổng hợp kết quả khảo sát

| Vấn đề phát hiện | Mức độ ưu tiên | Giải pháp đề xuất |
| :--- | :---: | :--- |
| Tồn kho không cập nhật real-time | Cao | Module quản lý tồn kho tự động cập nhật sau mỗi giao dịch |
| Không cảnh báo hàng gần hết / hết hạn | Cao | Hệ thống cảnh báo tự động khi tồn kho < ngưỡng tối thiểu |
| Báo cáo doanh thu làm thủ công Excel | Cao | Module báo cáo tự động theo ngày/tháng/quý |
| Quản lý ca làm việc theo sổ tay | Trung bình | Module quản lý ca làm việc và chấm công |
| Không theo dõi công nợ NCC | Trung bình | Module quản lý công nợ nhà cung cấp |
| Chương trình KH thân thiết rời rạc | Trung bình | Tích hợp tích điểm và đổi điểm tại POS |
| Không hỗ trợ thanh toán điện tử | Thấp | Tích hợp cổng thanh toán (giai đoạn 2) |

### 2.2. Phân tích quy trình nghiệp vụ

#### 2.2.1. Quy trình bán hàng (POS)
Quy trình bán hàng tại quầy thu ngân diễn ra theo các bước sau:
1. Thu ngân chào khách và bắt đầu phiên giao dịch mới.
2. Thu ngân tìm kiếm sản phẩm theo tên hoặc mã SKU. Hệ thống hiển thị tên, đơn giá, số lượng tồn kho.
3. Kiểm tra thẻ thành viên khách hàng (quét thẻ hoặc nhập số điện thoại).
4. Hệ thống tự động áp dụng khuyến mãi (nếu có) và tính tổng tiền.
5. Khách chọn hình thức thanh toán (tiền mặt / thẻ / ví điện tử).
6. Hệ thống ghi nhận thanh toán, cập nhật tồn kho, cộng điểm thành viên, in hóa đơn.

#### 2.2.2. Quy trình nhập hàng
1. Nhân viên kho lập phiếu đề xuất nhập hàng khi tồn kho đạt ngưỡng tối thiểu.
2. Quản lý phê duyệt đơn nhập hàng và gửi đơn đặt hàng cho nhà cung cấp.
3. Nhà cung cấp giao hàng kèm phiếu giao hàng/hóa đơn.
4. Nhân viên kho kiểm tra số lượng, chất lượng, hạn sử dụng và đối chiếu với đơn đặt hàng.
5. Nhập liệu phiếu nhập kho vào hệ thống, cập nhật tồn kho và công nợ nhà cung cấp.
6. Nếu phát hiện hàng lỗi, sai số lượng: lập phiếu trả hàng và thông báo nhà cung cấp.

#### 2.2.3. Quy trình kiểm kho
1. Quản lý lập kế hoạch kiểm kho (theo định kỳ: tuần/tháng hoặc đột xuất).
2. Hệ thống xuất phiếu kiểm kho với số lượng tồn kho theo sổ sách.
3. Nhân viên kho đếm thực tế và nhập số liệu vào hệ thống.
4. Hệ thống tự động so sánh số liệu thực tế vs. sổ sách, đánh dấu chênh lệch.
5. Quản lý xem xét và phê duyệt điều chỉnh tồn kho, ghi nhận lý do chênh lệch.

### 2.3. Xác định yêu cầu phần mềm

#### 2.3.1. Yêu cầu chức năng

| Mã YC | Nhóm | Mô tả yêu cầu chức năng |
| :--- | :--- | :--- |
| F-01 | Bán hàng | Tìm kiếm sản phẩm theo tên hoặc mã SKU tại POS, hiển thị thông tin sản phẩm *(Quét mã vạch: chưa triển khai)* |
| F-02 | Bán hàng | Tính tổng tiền, áp dụng khuyến mãi, giảm giá tự động |
| F-03 | Bán hàng | Thanh toán tiền mặt, thẻ, ví điện tử; tính tiền thừa |
| F-04 | Bán hàng | In hóa đơn (bill) cho khách hàng |
| F-05 | Bán hàng | Xử lý đổi/trả hàng và hoàn tiền |
| F-06 | Kho | Quản lý thông tin sản phẩm (tên, mã, giá, đơn vị, hạn SD, vị trí kho) |
| F-07 | Kho | Theo dõi tồn kho real-time, cảnh báo hết hàng/sắp hết hạn |
| F-08 | Kho | Lập và quản lý phiếu nhập kho từ nhà cung cấp |
| F-09 | Kho | Lập phiếu xuất kho, điều chỉnh tồn kho |
| F-10 | Kho | Kiểm kho định kỳ, đối chiếu thực tế vs. sổ sách |
| F-11 | NCC | Quản lý thông tin nhà cung cấp (tên, địa chỉ, liên hệ, sản phẩm cung cấp) |
| F-12 | NCC | Theo dõi công nợ, lịch sử giao dịch với nhà cung cấp |
| F-13 | KH | Quản lý thẻ/tài khoản khách hàng thành viên |
| F-14 | KH | Tích điểm khi mua hàng, đổi điểm lấy quà/giảm giá |
| F-15 | Khuyến mãi | Tạo và quản lý chương trình khuyến mãi (% giảm, mua X tặng Y) |
| F-16 | Nhân sự | Quản lý thông tin nhân viên, hợp đồng lao động |
| F-17 | Nhân sự | Lập lịch ca làm việc, chấm công |
| F-18 | Báo cáo | Báo cáo doanh thu theo ngày/tuần/tháng/quý/năm |
| F-19 | Báo cáo | Báo cáo hàng bán chạy/chậm, phân tích theo danh mục |
| F-20 | Báo cáo | Báo cáo tồn kho, nhập xuất tồn theo kỳ |
| F-21 | Hệ thống | Phân quyền người dùng theo vai trò |
| F-22 | Hệ thống | Ghi log hoạt động người dùng |
| F-23 | Hệ thống | Sao lưu và khôi phục dữ liệu |

#### 2.3.2. Yêu cầu phi chức năng

| Nhóm | Yêu cầu |
| :--- | :--- |
| Hiệu suất | Thời gian phản hồi giao dịch POS ≤ 2 giây; báo cáo xuất ≤ 10 giây; hệ thống đáp ứng ≥ 10 người dùng đồng thời |
| Bảo mật | Mã hóa mật khẩu bằng bcrypt; JWT/session cho xác thực; HTTPS; ghi log mọi thao tác nhạy cảm |
| Giao diện | Giao diện POS tối ưu cho màn hình cảm ứng; hỗ trợ tiếng Việt Unicode; responsive trên tablet |
| Độ tin cậy | Uptime ≥ 99.5%; tự động sao lưu dữ liệu mỗi ngày; có thể khôi phục dữ liệu trong vòng 1 giờ |
| Khả năng mở rộng | Hỗ trợ quản lý nhiều chi nhánh; dễ dàng mở rộng module mới; kiến trúc microservice hoặc monolithic có thể chia tách |
| Tương thích | Hoạt động trên Windows 10+, Linux Ubuntu 20+; tương thích trình duyệt Chrome/Firefox/Edge; hỗ trợ máy in bill nhiệt |

---

## CHƯƠNG 3: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

### 3.1. Thiết kế chức năng hệ thống

#### 3.1.1. Biểu đồ Use-case tổng quan
Hệ thống bao gồm các nhóm use-case chính theo từng actor:

**Actor và Use-case chính:**

| Actor | Use-case chính |
| :--- | :--- |
| Thu ngân (Cashier) | Đăng nhập; Tạo đơn hàng mới; Tìm kiếm sản phẩm theo tên/SKU; Áp dụng KM; Thanh toán; Đổi/trả hàng; Tra cứu KH thành viên; Tích điểm; In hóa đơn |
| Nhân viên kho (Stock Keeper) | Đăng nhập; Tạo phiếu nhập kho; Kiểm kho; Điều chỉnh tồn kho; Tìm kiếm sản phẩm; Xem cảnh báo tồn kho |
| Quản lý (Manager) | Đăng nhập; Quản lý sản phẩm; Quản lý NCC; Quản lý KM; Quản lý KH thân thiết; Quản lý nhân viên & ca; Phê duyệt phiếu nhập; Xem tất cả báo cáo; Xuất báo cáo |
| Kế toán (Accountant) | Đăng nhập; Xem báo cáo doanh thu; Xem báo cáo công nợ NCC; Xem báo cáo tồn kho; Xuất báo cáo tài chính |
| Admin | Đăng nhập; Quản lý tài khoản người dùng; Phân quyền; Cấu hình hệ thống; Sao lưu & phục hồi dữ liệu; Xem log hệ thống |

**Các include/extend relationship quan trọng:**
* UC: Thanh toán «include» UC: Tính tổng tiền và khuyến mãi
* UC: Thanh toán «include» UC: Cập nhật tồn kho
* UC: Thanh toán «extend» UC: Tích điểm thành viên (nếu có thẻ)
* UC: Nhập kho «include» UC: Cập nhật công nợ NCC
* UC: Kiểm kho «include» UC: So sánh thực tế vs. sổ sách
* UC: Đặt hàng NCC «extend» UC: Cảnh báo hết hàng

#### 3.1.2. Biểu đồ Activity – Quy trình bán hàng POS
Luồng xử lý chính của quy trình bán hàng tại quầy thu ngân:

| Bước | Người thực hiện | Hành động / Quyết định | Ghi chú |
| :--- | :--- | :--- | :--- |
| 1 | Thu ngân | Đăng nhập hệ thống, mở ca làm việc | Xác thực tài khoản + mở phiên |
| 2 | Thu ngân | Tạo đơn hàng mới | Hệ thống tạo mã đơn hàng tự động |
| 3 | Thu ngân | Tìm kiếm sản phẩm theo tên hoặc mã SKU | *(Quét barcode chưa triển khai)* |
| 4 | Hệ thống | Kiểm tra sản phẩm tồn tại và tồn kho > 0? | [Không] → Thông báo lỗi và quay lại B3 |
| 5 | Hệ thống | Thêm sản phẩm vào giỏ hàng, tính tạm tính | Cập nhật danh sách items |
| 6 | Thu ngân | Tiếp tục quét sản phẩm khác hoặc kết thúc? | [Tiếp tục] → B3; [Kết thúc] → B7 |
| 7 | Thu ngân | Kiểm tra thẻ thành viên khách hàng | [Có thẻ] → Áp dụng ưu đãi thành viên |
| 8 | Hệ thống | Tự động áp dụng khuyến mãi đang hoạt động | Kiểm tra điều kiện KM |
| 9 | Hệ thống | Tính tổng tiền sau giảm giá | Hiển thị trên màn hình khách |
| 10 | Thu ngân | Chọn hình thức thanh toán | Tiền mặt / Thẻ / Ví điện tử |
| 11 | Hệ thống | Xử lý thanh toán | [Tiền mặt] → Tính tiền thừa |
| 12 | Hệ thống | Cập nhật tồn kho, cộng điểm thành viên, lưu đơn hàng | Transaction DB |
| 13 | Hệ thống / Thu ngân | In hóa đơn, kết thúc giao dịch | Xuất bill nhiệt hoặc email |

#### 3.1.3. Biểu đồ Activity – Quy trình nhập hàng

| Bước | Người thực hiện | Hành động / Quyết định | Ghi chú |
| :--- | :--- | :--- | :--- |
| 1 | NV Kho | Kiểm tra tồn kho, xác định sản phẩm cần nhập | Dựa trên cảnh báo hệ thống |
| 2 | NV Kho | Tạo phiếu đề xuất nhập hàng | Nhập SP, số lượng, NCC đề xuất |
| 3 | Quản lý | Xem xét và phê duyệt / từ chối phiếu đề xuất | [Từ chối] → Thông báo lý do cho NV Kho |
| 4 | Quản lý | Tạo đơn đặt hàng gửi NCC | Có thể chỉnh sửa số lượng |
| 5 | NCC | Giao hàng kèm phiếu giao hàng / hóa đơn | Bên ngoài hệ thống |
| 6 | NV Kho | Kiểm tra hàng nhận: SL, CL, HSD, đối chiếu đơn đặt hàng | Ghi nhận thực tế |
| 7 | NV Kho | Hàng có đúng đơn đặt hàng không? | [Không] → Lập phiếu trả hàng (B9) |
| 8 | NV Kho | Tạo phiếu nhập kho, cập nhật tồn kho | HSD được ghi nhận từng lô |
| 9 | NV Kho / QM | Lập phiếu trả hàng (nếu có) | Ghi lý do: sai SL, lỗi CL, sai SP... |
| 10 | Kế toán | Đối chiếu hóa đơn NCC với phiếu nhập kho, ghi nhận công nợ | Cập nhật công nợ NCC |

#### 3.1.4. Biểu đồ Sequence – Bán hàng
Mô tả tương tác giữa các đối tượng trong use-case Bán hàng:
**Các đối tượng tham gia:**
* :Cashier (Actor) → POSController → OrderService → ProductService → InventoryService → PromotionService → CustomerService → PaymentService → PrintService → Database

**Luồng thông điệp chính:**

| STT | Từ | Đến | Thông điệp / Phương thức | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Cashier | POSController | scanBarcode(barcodeValue) | Thu ngân quét mã |
| 2 | POSController | ProductService | getProductByBarcode(barcode) | Tìm SP trong DB |
| 3 | ProductService | Database | SELECT * FROM products WHERE barcode=? | |
| 4 | Database | ProductService | return Product | |
| 5 | ProductService | POSController | return ProductDTO | |
| 6 | POSController | InventoryService | checkStock(productId) | Kiểm tra tồn kho |
| 7 | POSController | Cashier | displayProduct(name, price, stock) | Hiển thị thông tin |
| 8 | Cashier | POSController | checkout(orderId, customerId?) | Thanh toán |
| 9 | POSController | PromotionService | applyPromotions(orderItems) | Áp dụng KM |
| 10 | POSController | CustomerService | getCustomerPoints(customerId) | Điểm thành viên |
| 11 | Cashier | POSController | processPayment(amount, method) | Xác nhận thanh toán |
| 12 | POSController | PaymentService | processPayment(amount, method) | Xử lý thanh toán |
| 13 | POSController | InventoryService | decreaseStock(items) | Trừ tồn kho |
| 14 | POSController | CustomerService | addPoints(customerId, points) | Cộng điểm |
| 15 | POSController | PrintService | printReceipt(order) | In hóa đơn |

#### 3.1.5. Biểu đồ Sequence – Nhập kho

| STT | Từ | Đến | Thông điệp / Phương thức | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| 1 | StockKeeper | InventoryController | createImportRequest(items[], supplierId) | Tạo phiếu đề xuất |
| 2 | InventoryController | ImportRequestService | save(importRequest) | Lưu phiếu đề xuất |
| 3 | Manager | InventoryController | approveImportRequest(requestId) | Phê duyệt |
| 4 | InventoryController | PurchaseOrderService | createPO(supplierId, items[]) | Tạo đơn đặt hàng |
| 5 | StockKeeper | InventoryController | receiveGoods(poId, actualItems[]) | Nhận hàng thực tế |
| 6 | InventoryController | InventoryService | updateStock(items[], increase) | Cập nhật tồn kho |
| 7 | InventoryController | SupplierDebtService | recordDebt(supplierId, invoice) | Ghi công nợ NCC |