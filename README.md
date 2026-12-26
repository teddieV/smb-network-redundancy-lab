<p align="center">
  <img src="docs/images/readme/bia.jpg" width="100%" alt="Mô hình 3D của lab. Dây từ SW-A1 đến SW-D1 bị đứt, gói tin đi vòng từ PC1 qua SW-A1, SW-D2, SW-D1, R1, R-ISP rồi tới SRV">
</p>

# Đo khả năng dự phòng của mạng doanh nghiệp nhỏ

Trần Văn Việt Anh, sinh viên Công nghệ thông tin, Trường Đại học Nha Trang. Đề tài thực tập chuyên ngành, 2026.

Mạng văn phòng dù có dây, switch và router dự phòng vẫn gián đoạn khi một phần tử hỏng; lab này dựng mạng đó trên GNS3 và đo xem sau bao lâu kết nối trở lại.

*A GNS3 lab measuring how long a small office network stays down when a link, a switch or an uplink fails, using RSTP, HSRP and OSPF. Raw captures and device configs included.*

**[Xem kết quả trên web](https://teddiev.github.io/smb-network-redundancy-lab/)** · [Mô phỏng HSRP](https://teddiev.github.io/smb-network-redundancy-lab/mo-phong-hsrp.html) · [Cấu hình thiết bị](https://teddiev.github.io/smb-network-redundancy-lab/cau-hinh.html)

## Ba sự cố đã thử

<table>
  <tr>
    <td width="58%" colspan="2" valign="middle"><img src="docs/images/readme/su-co-1.jpg" alt="Dây SW-A1 đến SW-D1 đứt, gói tin đi vòng qua SW-D2 rồi tới SW-D1 và R1"></td>
    <td width="42%" valign="middle"><b>Đứt dây SW-A1 - SW-D1</b><br><br><b>30,26&nbsp;s → 0,23&nbsp;s</b> (trung bình 5 lần đo)<br><br>Đổi STP sang RSTP thì cổng dự phòng mở gần như ngay.</td>
  </tr>
  <tr>
    <td width="42%" valign="middle"><b>Mất SW-D1 và cổng LAN của R1</b><br><br><b>8,90&nbsp;s → 4,88&nbsp;s</b> (trung bình 5 lần đo)<br><br>Rút ngắn timer HSRP và OSPF. Nếu chỉ tắt SW-D1 mà cổng LAN của R1 vẫn up thì mạng không hồi phục (K2a).</td>
    <td width="58%" colspan="2" valign="middle"><img src="docs/images/readme/su-co-2.jpg" alt="SW-D1 tắt, gói tin đi từ SW-A1 qua SW-D2 sang R2"></td>
  </tr>
  <tr>
    <td width="58%" colspan="2" valign="middle"><img src="docs/images/readme/su-co-3.jpg" alt="Dây R1 đến R-ISP đứt, gói tin đi qua SW-D2 và R2 để tới R-ISP"></td>
    <td width="42%" valign="middle"><b>R1 mất đường ra ISP</b><br><br><b>41,55&nbsp;s → 3,41&nbsp;s</b> (trung bình 5 lần đo)<br><br>Đã có sẵn tracking, rút ngắn thêm timer OSPF.</td>
  </tr>
</table>

## Xem trên web

<table>
  <tr>
    <td width="33%" valign="top"><a href="https://teddiev.github.io/smb-network-redundancy-lab/#tat-ca"><img src="docs/images/readme/web-so-sanh.webp" alt="Trang So sánh: biểu đồ thời gian mất kết nối của 10 kịch bản"></a></td>
    <td width="33%" valign="top"><a href="https://teddiev.github.io/smb-network-redundancy-lab/"><img src="docs/images/readme/web-ket-qua.webp" alt="Trang Kết quả, kịch bản K5: đường đi của gói tin sau khi R1 mất đường ra ISP"></a></td>
    <td width="33%" valign="top"><a href="https://teddiev.github.io/smb-network-redundancy-lab/cau-hinh.html"><img src="docs/images/readme/web-cau-hinh.webp" alt="Trang Cấu hình: cấu hình R1, tô màu theo HSRP và OSPF"></a></td>
  </tr>
  <tr>
    <td align="center">So sánh 10 kịch bản</td>
    <td align="center">Đường đi trước và sau lỗi</td>
    <td align="center">Cấu hình từng thiết bị</td>
  </tr>
</table>

## Mạng này dự phòng thế nào

Ảnh dựng 3D ở đầu trang mô tả lúc dây SW-A1 đến SW-D1 vừa đứt: gói tin đi vòng qua SW-D2 để tới R1. Đường xanh đang mang gói tin, đường tối đang chờ sẵn.

| Giao thức | Nhiệm vụ trong mạng này |
|---|---|
| STP, RSTP | Mở đường dự phòng giữa các switch khi một dây bị đứt |
| HSRP | Đưa R2 lên làm gateway khi R1 không còn đảm nhận được |
| OSPF | Cập nhật đường đi giữa các router, gồm cả chiều gói tin quay về |

Phép đo lấy theo đường từ PC1 (VLAN 10) đến SRV. Môi trường gồm GNS3 2.2.54, router c7200 (Dynamips), switch IOU L2, PC và server là VPCS.

<details>
<summary><b>Sơ đồ địa chỉ IP và VLAN</b></summary>

<br>

![Sơ đồ mạng: PC1 và PC2 nối SW-A1, hai switch SW-D1 và SW-D2, hai router R1 và R2 cùng lên R-ISP](docs/images/so-do-mang.svg)

</details>

## Cách đo

PC1 ping liên tục tới SRV trong lúc gây sự cố, Wireshark thu gói trên đường đi. Khoảng cách lớn nhất giữa hai gói Echo Reply là thời gian mất kết nối, gọi là T_out.

![Wireshark lọc icmp.type == 0 và xếp cột Time giảm dần, dòng đầu là 30,267179 giây](docs/images/K1_STP/K1_STP_run03_wireshark_icmp_reply.png)

*K1 dùng STP, lần đo 3. Dòng đầu tiên cho thấy mạng im lặng 30,27 giây, các gói còn lại chỉ cách nhau khoảng 0,15 giây.*

## Ba điều rút ra

**1. RSTP gần như xóa được thời gian chờ của STP.** Khi đứt dây, STP mất khoảng 30 giây, RSTP trung bình chưa tới 0,3 giây. Ở cùng nhịp ping 0,138&nbsp;s, RSTP nhanh hơn khoảng 130 lần. Với nhịp ping 0,053&nbsp;s, chênh lệch là hơn 200 lần, nhưng STP không được đo ở nhịp này.

**2. Có router dự phòng vẫn chưa đủ.** Tracking giúp R2 lên thay khi R1 mất đường ra ISP. Tuy vậy, R-ISP vẫn gửi gói trả về cho R1 đến khi hết OSPF dead time, nên K4b vẫn gián đoạn hơn 40 giây. Rút ngắn các timer OSPF đưa con số này xuống 3,41 giây ở K5.

**3. Rút ngắn timer HSRP giúp rất ít trong lab này.** Chỉ chỉnh HSRP thì T_out từ 8,90 giây còn 7,85 giây. Nếu bỏ lần đo bất thường của K2b, trung bình ban đầu là 7,88 giây, tức gần như không đổi. Chỉ chỉnh OSPF thì còn 5,77 giây. Tuy vậy, R2 trong lab chuyển tiếp gói trước cả khi lên Active, nên chưa thể kết luận như vậy cho thiết bị thật.

<p align="center">
  <a href="https://teddiev.github.io/smb-network-redundancy-lab/mo-phong-hsrp.html"><img src="docs/images/readme/mo-phong-hsrp.webp" width="560" alt="Ảnh động trang Mô phỏng HSRP: tắt R1, R2 chờ 9 giây với timer 3/10 và 2 giây với timer 1/3 rồi lên Active"></a>
</p>

*Mô phỏng theo lý thuyết, đã tua nhanh, không phải số đo: tắt R1 thì R2 chờ 9 giây (hello 3, hold 10) hoặc 2 giây (hello 1, hold 3) mới lên Active. Bấm vào ảnh để tự thử.*

<details>
<summary><b>Bảng số liệu và cấu hình từng kịch bản</b></summary>

<br>

T_out là khoảng cách lớn nhất giữa hai gói Echo Reply. Mỗi cấu hình có hồi phục được đo 5 lần, số trong bảng là trung bình.

| Kịch bản | Sự cố | Cấu hình | T_out |
|---|---|---|---:|
| K1 | Đứt dây SW-A1 đến SW-D1 | STP | 30,26&nbsp;s |
| K1 | như trên | RSTP, ping nhịp 0,138&nbsp;s | 0,23&nbsp;s |
| K1 | như trên | RSTP, ping nhịp 0,053&nbsp;s | 0,11&nbsp;s |
| K2a | Tắt SW-D1, cổng LAN của R1 vẫn up | mặc định | không hồi phục |
| K2b | Tắt SW-D1 và cổng LAN của R1 | mặc định | 8,90&nbsp;s |
| K3 | như K2b | HSRP hello 1&nbsp;s, hold 3&nbsp;s | 7,85&nbsp;s |
| K3e | như K2b | OSPF SPF 50&nbsp;ms | 5,77&nbsp;s |
| K3c | như K2b | HSRP 1/3 và SPF 50&nbsp;ms | 4,88&nbsp;s |
| K4a | R1 mất đường ra ISP | không tracking | không hồi phục |
| K4b | như K4a | có tracking | 41,55&nbsp;s |
| K5 | như K4a | tracking, OSPF hello 1&nbsp;s, dead 3&nbsp;s, SPF 50&nbsp;ms | 3,41&nbsp;s |

</details>

## Những dòng cấu hình tạo ra khác biệt

```text
! Switch: chuyển từ STP sang RSTP (K1)
spanning-tree mode rapid-pvst

! R1: hạ priority khi mất đường ra ISP (K4b, K5)
track 1 interface GigabitEthernet1/0 line-protocol
interface GigabitEthernet2/0.10
 standby 10 priority 110
 standby 10 track 1 decrement 20

! Các cổng nối R1, R2 với R-ISP: phát hiện mất hàng xóm sau 3 giây,
! rồi tính lại đường nhanh hơn (K5)
interface GigabitEthernet1/0
 ip ospf hello-interval 1
 ip ospf dead-interval 3
router ospf 1
 timers throttle spf 50 100 1000
```

## Tự kiểm tra số đo

Toàn bộ gói tin gốc nằm trong `pcap/`, nên có thể đo lại từng con số:

1. Mở một tệp trong `pcap/` bằng Wireshark.
2. Lọc `icmp.type == 0`.
3. Đổi cột Time sang *Seconds Since Previous Displayed Packet* rồi sắp xếp giảm dần.
4. Với các tệp đo trên dây PC1 (`..._runXX`) có hồi phục, dòng đầu tiên là T_out.

## Trong repo có gì

| Thư mục | Nội dung |
|---|---|
| [`configs/`](configs) | running-config của 6 thiết bị, lưu ở trạng thái cuối (sau K5) |
| [`pcap/`](pcap) | 56 bản thu Wireshark, chia theo kịch bản |
| [`docs/`](docs) | trang web xem kết quả, mô phỏng HSRP, cấu hình và ảnh bằng chứng |

Lab, cấu hình và số đo do mình thực hiện

## Giới hạn

- Đây là số đo trong mô phỏng, chỉ nên dùng để so sánh các cấu hình với nhau. Thiết bị thật sẽ cho số khác.
- Sai số cỡ một nhịp ping. Kết quả RSTP đã sát mức nhỏ nhất đo được.
- Sự cố ở K2b và nhóm K3 được gây bằng tay qua hai bước nên có độ trễ thao tác. K2b lần 4 (12,98&nbsp;s) là lần bất thường, vẫn được giữ trong trung bình.
- Trong lab, R2 chuyển tiếp gói trước cả khi lên Active, nên chưa kết luận được timer HSRP có tác dụng thế nào trên thiết bị thật.
- Repo không kèm image Cisco vì lý do bản quyền.
