# Decisions needed from the shop

The prototype makes a safe assumption wherever the shop has not decided yet. Please confirm or change each one before the real system is built.

| # | Question | What the prototype does now |
|---|---|---|
| 1 | Is the shop registered for GST? | Bills show **no GST or tax wording at all** and no GSTIN. |
| 2 | Bills only, or also quotations/estimates? | Only a "Sales Invoice". |
| 3 | If GST applies: rates per product, inclusive or extra, HSN codes, mixed rates on one bill? | Not built. Totals are subtotal and grand total only. |
| 4 | Discounts on bills (amount or percentage)? | Not available. Rates can be changed per bill. |
| 5 | Transport, loading or other charges on a bill? | Not available. |
| 6 | Track stock (how many bags are left), or only sales? | No stock tracking or stock column. |
| 7 | Do customers buy on credit, and do you need a full running ledger per customer? | Each bill tracks what is paid and what is due; customer pages show totals and history. |
| 8 | Payment methods you take (cash, UPI, bank transfer, cheque, card)? | Off by default. Tick them in Settings and a method appears on payments. |
| 9 | Can a customer pay more than the bill (advance payment)? | No. Payments above the balance are refused. |
| 10 | Can a payment be dated earlier than today? | The date can be the bill date up to today. |
| 11 | Bill number format and starting number? | `ST-0001` style. The prefix can be changed in Settings. |
| 12 | Can an issued bill be edited, cancelled or returned (credit note)? | Not built. Issued bills cannot be changed; only payments are added. |
| 13 | Shop address, phone, GSTIN (if any), logo, terms, bank details? | Address and phone show as placeholders; logo, address, phone and terms can be entered in Settings. |
| 14 | Do you want a signature area and a stamp on invoices? | A signature line is shown. |
| 15 | Bill language: English, Marathi, Hindi? | English only. |
| 16 | Paper size and printing: A4 only? Thermal receipt printer? | A4. |
| 17 | Mobile number: required for every customer? | Optional (but needed later for WhatsApp). |
| 18 | WhatsApp: share a PDF by hand, or send automatically? | Not built. Print or save as PDF, then share by hand. |
| 19 | Who uses the system: only the owner, or staff with their own logins and limits? | No login yet. |
| 20 | Due dates and "overdue" reminders on unpaid bills? | Not built. Payments page lists oldest bills first. |
| 21 | Which reports does the owner actually look at? Does the week start on Monday? | Five reports, weeks start on Monday. |
| 22 | Where should data live, who owns the backups, and how long is it kept? | Nothing is stored yet. |
