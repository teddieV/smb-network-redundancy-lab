# Đo khả năng dự phòng của mạng doanh nghiệp nhỏ: RSTP, HSRP, OSPF

Lab mô phỏng trên GNS3. Mình lần lượt làm hỏng dây, switch và đường ra ISP, rồi dùng Wireshark đo xem mạng mất kết nối bao lâu. Mỗi cấu hình có hồi phục được đo 5 lần, bản thu gói tin nằm trong thư mục `pcap/`.

*A GNS3 lab measuring how long a small office network stays down when a link, a switch or an uplink fails, using RSTP, HSRP and OSPF. Raw captures and device configs included.*

**[Xem kết quả trên trang web](https://teddiev.github.io/smb-network-redundancy-lab/)**

## Kết quả

T_out là khoảng cách lớn nhất giữa hai gói Echo Reply, tính trung bình 5 lần đo.

| Kịch bản | Sự cố | Cấu hình | T_out |
|---|---|---|---|
| K1 | Đứt dây SW-A1 - SW-D1 | STP | 30,26 s |
| K1 | như trên | RSTP, ping nhịp 0,138 s | 0,23 s |
| K1 | như trên | RSTP, ping nhịp 0,053 s | 0,11 s |
| K2a | Tắt SW-D1, cổng LAN của R1 vẫn up | mặc định | không hồi phục |
| K2b | Tắt SW-D1 và cổng LAN của R1 | mặc định | 8,90 s |
| K3 | như K2b | HSRP hello 1 s, hold 3 s | 7,85 s |
| K3e | như K2b | OSPF SPF 50 ms | 5,77 s |
| K3c | như K2b | HSRP 1/3 và SPF 50 ms | 4,88 s |
| K4a | R1 mất đường ra ISP | không tracking | không hồi phục |
| K4b | như K4a | có tracking | 41,55 s |
| K5 | như K4a | tracking, OSPF hello 1 s, dead 3 s, SPF 50 ms | 3,41 s |

Ba điều rút ra:

1. Khi đứt dây switch, RSTP hồi phục nhanh hơn STP hơn 200 lần.
2. Tracking giúp R2 lên thay khi R1 mất đường ra ISP. Nhưng R-ISP vẫn trả gói về R1 cho tới khi hết OSPF dead time, nên K4b vẫn mất hơn 40 giây.
3. Khâu chậm nhất quyết định thời gian gián đoạn. Trong lab này, chỉnh OSPF có tác dụng rõ hơn chỉnh timer HSRP.

## Mô hình

```mermaid
graph TD
  SRV["SRV 203.0.113.10"] --- RISP["R-ISP"]
  RISP ---|10.0.1.0/30| R1["R1<br/>HSRP Active VLAN 10"]
  RISP ---|10.0.2.0/30| R2["R2<br/>HSRP Active VLAN 20"]
  R1 --- D1["SW-D1<br/>root VLAN 10"]
  R2 --- D2["SW-D2<br/>root VLAN 20"]
  D1 --- D2
  D1 --- A1["SW-A1"]
  D2 --- A1
  A1 --- PC1["PC1 10.10.10.10<br/>VLAN 10"]
  A1 --- PC2["PC2 10.10.20.10<br/>VLAN 20"]
```

GNS3 2.2.54, router c7200 (Dynamips), switch IOU L2, PC và server là VPCS.

## Trong repo có gì

| Thư mục | Nội dung |
|---|---|
| `configs/` | running-config của 6 thiết bị, lưu ở trạng thái cuối (sau K5) |
| `pcap/` | 56 bản thu Wireshark, chia theo kịch bản |
| `docs/` | trang web xem kết quả, mô phỏng HSRP, cấu hình và ảnh bằng chứng |

## Tự kiểm tra một số đo

1. Mở một tệp trong `pcap/` bằng Wireshark.
2. Lọc `icmp.type == 0`.
3. Đổi cột Time sang *Seconds Since Previous Displayed Packet* rồi sắp xếp giảm dần.
4. Với các tệp đo trên dây PC1 (`..._runXX`) có hồi phục, dòng đầu tiên là T_out.

## Giới hạn

- Đây là số đo trong mô phỏng, chỉ nên dùng để so sánh các cấu hình với nhau. Thiết bị thật sẽ cho số khác.
- Sai số cỡ một nhịp ping. Kết quả RSTP đã sát mức nhỏ nhất đo được.
- Sự cố ở K2b và K3 gây bằng tay hai bước nên có độ trễ thao tác. K2b lần 4 (12,98 s) là lần bất thường, vẫn được giữ trong trung bình.
- Trong lab, R2 chuyển tiếp gói trước cả khi lên Active, nên chưa kết luận được timer HSRP có tác dụng thế nào trên thiết bị thật.
- Repo không kèm image Cisco vì lý do bản quyền.
