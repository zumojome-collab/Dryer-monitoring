# DRYER MONITORING SYSTEM — Prototype v1.0

## สิ่งที่มีในต้นแบบ
- รองรับหน้าจอมือถือ iOS / Android / Tablet / PC (PWA)
- เครื่องอบเริ่มต้น 10 เครื่อง และเพิ่มเครื่องได้
- Resin เริ่มต้น 6 ชนิดจากแบบฟอร์ม และเพิ่มรายการได้
- กำหนด Target / Min / Max temperature แยกตาม Resin
- บันทึกวันที่, Dryer, Resin, Heat/Warm, เวลาเริ่ม, เวลาพร้อมใช้, อุณหภูมิ, ผู้บันทึก, หมายเหตุ
- ตรวจรายการที่ยังไม่บันทึกวันนี้, อุณหภูมินอกเกณฑ์ และไม่มีบันทึกเกิน 2 วัน
- ค้นประวัติ, แก้ไข/ลบ, ส่งออก CSV สำหรับ Excel, พิมพ์/Save as PDF
- สำรอง/กู้คืน JSON และใช้งาน offline หลังเปิดเว็บครั้งแรก
- SQL schema เริ่มต้นสำหรับ Supabase อยู่ใน `supabase-schema.sql`

## วิธีทดลอง
1. แตกไฟล์ ZIP
2. เปิด `index.html` ในเบราว์เซอร์เพื่อทดลองแบบ local ได้ (บางความสามารถ PWA ต้องเปิดผ่าน HTTPS หรือ localhost)
3. ข้อมูลทดลองจะอยู่ใน Local Storage ของเบราว์เซอร์/อุปกรณ์นั้นเท่านั้น

## วิธีเผยแพร่เป็น PWA
นำไฟล์ทั้งหมดขึ้นเว็บโฮสติ้งที่รองรับ HTTPS เช่น internal web server, Cloudflare Pages หรือ Netlify แล้วเปิด URL ด้วย Safari (iOS) หรือ Chrome (Android) จากนั้นเลือก Add to Home Screen / Install app.

## ข้อจำกัดสำคัญก่อนใช้งานจริง
ต้นแบบนี้ยัง **ไม่ได้เชื่อมฐานข้อมูลกลาง** และยังไม่มีระบบ Login / multi-user sync จริง แม้มีช่องเตรียมค่า Supabase และ SQL schema ให้แล้วก็ตาม การใช้งานหลายคนต้อง:
1. สร้าง Supabase project ขององค์กร
2. รัน `supabase-schema.sql`
3. ตั้งค่า Authentication (เชิญผู้ใช้งาน)
4. กำหนดสิทธิ์ RLS ตามบทบาท (Operator / Supervisor / Admin)
5. เชื่อม Supabase client และทดสอบการ sync, offline conflict, audit trail และ backup ก่อนใช้งาน production

อย่านำข้อมูลการผลิตจริงมาใช้ในต้นแบบ local และอย่าใส่ Supabase `service_role` key ใน browser.

## ประเด็นที่ต้องอนุมัติก่อน production
- ค่าอุณหภูมิ Target/Min/Max ต้องอ้างอิง WI หรือ Process Specification ที่อนุมัติแล้ว (ต้นแบบเว้นว่างไว้ ไม่มีการเดาค่า)
- ยืนยันความหมายและขั้นตอน Heat / Warm
- ยืนยันกติกาเมื่อเวลา ready ข้ามวัน
- กำหนดสิทธิ์แก้ไข/ลบข้อมูลย้อนหลังและผู้อนุมัติ
- ยืนยันการแจ้งเตือน: ในแอป, push, email หรือ LINE และผู้รับแจ้งเตือน
- กำหนดชื่อเครื่อง Dryer จริงทั้ง 10 เครื่อง
