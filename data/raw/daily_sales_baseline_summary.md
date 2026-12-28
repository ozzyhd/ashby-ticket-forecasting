# Daily and day-of-week ticket sales baseline (Eventbrite)

Generated 2026-12-28 13:13 AEDT for Analytics. Source: Eventbrite API, all orders (status=all) from the Ashby Projects (1109990390283), KINETIX GROUP PTY LTD (193932742550) and SANDBOX GROUP (1046024884263) orgs. All sale times are Melbourne local time. Revenue in AUD.

## How to read this

- **timezone**: All sale timestamps converted from UTC to Australia/Melbourne before deriving sale_date, day_of_week and hour.
- **paid_ticket**: Attendee on an order with status=placed, attendee not cancelled/refunded, attendee base_price > 0. Booth package/deposit ticket classes excluded.
- **free_ticket**: Same, but base_price == 0 (free entry, comps, industry, Degen Pass). Tracked separately, excluded from all day/hour/pacing shares.
- **days_out**: (event_local_date - sale_local_date).days. Sales after midnight during the event night (raw -1, all before event end) are treated as event-day sales (days_out 0) for the pre-event split and pacing.
- **pre_event**: days_out >= 1 (excludes event day and after-midnight event-night sales).
- **all_days**: includes event day.
- **active_selling_day**: A calendar date on which the group sold at least one paid ticket on that weekday.
- **index_vs_even_share**: Share divided by 14.29%. Above 1.00 = over-indexes.
- **pacing**: Completed events with >= 20 paid tickets. Cumulative % of the event's final paid tickets sold at days_out >= milestone.
- **categories**: Nerve/Stamina include their branded specials (afterparties, Halloween, Faster Horses, Nerve Dark etc.); 'weekly only' variants exclude specials. Standalone = non-club one-offs incl. Sandbox festival (partner org) and Sikoti NYE (in progress). Rhythm Thursdays (Circus Bar) kept separate and excluded from Overall.
- **Use the pre-event tables for ad-spend and EDM/SMS timing.** The all-days tables are dominated by same-day buying on the night itself (about 60% of club-night paid tickets sell on the event day or after midnight during the night), which ads placed that day can barely influence.
- Index vs even share: 1.00 = 14.3% of tickets. 1.50 = 50% more than an even spread.

## Coverage

| Group | Events with paid sales | Completed | Paid orders | Paid tickets | Free tickets | Face revenue (AUD) | Gross revenue (AUD) | Event dates | Sale dates | Event-day share of paid tickets |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|---:|
| Overall | 205 | 203 | 29,285 | 45,954 | 2,660 | 1,707,054.16 | 1,836,578.41 | 2022-10-07 to 2027-02-13 | 2022-08-30 to 2026-12-28 | 55.0% |
| Club Nights (Nerve + Stamina + Club Casa) | 194 | 193 | 25,033 | 39,048 | 2,511 | 1,060,565.05 | 1,145,777.30 | 2024-07-26 to 2027-02-13 | 2024-07-21 to 2026-12-27 | 61.1% |
| Nerve Melbourne | 123 | 123 | 14,063 | 21,640 | 2,461 | 572,551.08 | 618,872.35 | 2024-07-26 to 2026-12-18 | 2024-07-21 to 2026-12-19 | 62.7% |
| Stamina Club | 66 | 66 | 10,692 | 16,909 | 0 | 476,526.47 | 514,141.86 | 2025-09-13 to 2026-11-28 | 2025-08-21 to 2026-11-29 | 59.3% |
| Club Casa | 5 | 4 | 278 | 499 | 50 | 11,487.50 | 12,763.09 | 2026-12-05 to 2027-02-13 | 2026-11-11 to 2026-12-27 | 53.5% |
| Standalone Shows | 11 | 10 | 4,252 | 6,906 | 149 | 646,489.11 | 690,801.11 | 2022-10-07 to 2026-12-31 | 2022-08-30 to 2026-12-28 | 20.3% |
| Standalone Shows excl. Sandbox festival | 10 | 9 | 1,726 | 2,710 | 144 | 104,562.11 | 113,780.80 | 2022-10-07 to 2026-12-31 | 2022-08-30 to 2026-12-28 | 24.0% |
| Nerve Melbourne weekly only | 112 | 112 | 10,449 | 15,880 | 2,376 | 336,657.94 | 367,650.50 | 2024-07-26 to 2026-12-18 | 2024-07-21 to 2026-12-19 | 64.5% |
| Stamina Club weekly only | 59 | 59 | 8,533 | 13,394 | 0 | 336,114.29 | 363,969.96 | 2025-09-13 to 2026-11-28 | 2025-08-21 to 2026-11-29 | 61.6% |
| Rhythm Thursdays (excluded) | 7 | 7 | 34 | 46 | 287 | 500.00 | 589.72 | 2024-10-03 to 2024-12-05 | 2024-10-02 to 2024-12-04 | 84.8% |

Overall = the four main categories. Rhythm Thursdays (Circus Bar, Ashby org, 2024, mostly free entry) is kept separate and excluded from Overall.

## Headline: pre-event day-of-week share (days_out >= 1)

| Group | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|---|---:|---:|---:|---:|---:|---:|---:|
| Overall | 14.8% | 17.8% | 18.8% | 24.5% | 13.9% | 3.9% | 6.3% |
| Club Nights (Nerve + Stamina + Club Casa) | 14.8% | 17.3% | 19.2% | 25.9% | 14.3% | 2.9% | 5.6% |
| Nerve Melbourne | 16.0% | 19.4% | 22.4% | 27.9% | 4.4% | 3.1% | 6.7% |
| Stamina Club | 13.6% | 15.0% | 15.3% | 23.6% | 25.5% | 2.7% | 4.4% |
| Club Casa | 8.2% | 11.2% | 26.3% | 21.1% | 25.9% | 3.4% | 3.9% |
| Standalone Shows | 14.7% | 19.4% | 17.5% | 20.9% | 12.8% | 6.7% | 8.0% |
| Standalone Shows excl. Sandbox festival | 9.0% | 10.3% | 25.6% | 22.0% | 17.7% | 7.3% | 8.0% |

## Headline: all-days day-of-week share (includes event day)

| Group | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|---|---:|---:|---:|---:|---:|---:|---:|
| Overall | 6.7% | 8.0% | 8.5% | 13.4% | 31.0% | 25.8% | 6.6% |
| Club Nights (Nerve + Stamina + Club Casa) | 5.8% | 6.7% | 7.5% | 12.4% | 32.4% | 28.6% | 6.7% |
| Nerve Melbourne | 6.0% | 7.2% | 8.4% | 14.3% | 49.7% | 11.9% | 2.5% |
| Stamina Club | 5.5% | 6.1% | 6.2% | 10.1% | 10.9% | 49.5% | 11.7% |
| Club Casa | 3.8% | 5.2% | 12.2% | 9.8% | 12.0% | 40.9% | 16.0% |
| Standalone Shows | 11.8% | 15.5% | 14.0% | 19.1% | 23.3% | 10.1% | 6.4% |
| Standalone Shows excl. Sandbox festival | 6.9% | 7.9% | 19.4% | 22.9% | 19.2% | 17.7% | 6.1% |

## Overall: day of week

### Pre-event only (days_out >= 1)

Paid tickets: 20,695 | face revenue: AUD 910,332.93 | gross: AUD 977,809.42

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 3,062 | 14.8% | 1.04 | 141,448.72 | 15.5% | 129 | 23.7 | 14 |
| Tuesday | 3,687 | 17.8% | 1.25 | 175,580.40 | 19.3% | 136 | 27.1 | 15.0 |
| Wednesday | 3,887 | 18.8% | 1.31 | 155,512.63 | 17.1% | 136 | 28.6 | 19.0 |
| **Thursday** | 5,079 | 24.5% | 1.72 | 213,236.99 | 23.4% | 141 | 36.0 | 22 |
| Friday | 2,879 | 13.9% | 0.97 | 120,807.56 | 13.3% | 116 | 24.8 | 17.0 |
| Saturday | 806 | 3.9% | 0.27 | 44,397.45 | 4.9% | 97 | 8.3 | 4 |
| Sunday | 1,295 | 6.3% | 0.44 | 59,349.18 | 6.5% | 114 | 11.4 | 7.0 |

### All days (includes event day)

Paid tickets: 45,954 | face revenue: AUD 1,707,054.16 | gross: AUD 1,836,578.41

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 3,062 | 6.7% | 0.47 | 141,448.72 | 8.3% | 129 | 23.7 | 14 |
| Tuesday | 3,687 | 8.0% | 0.56 | 175,580.40 | 10.3% | 136 | 27.1 | 15.0 |
| Wednesday | 3,887 | 8.5% | 0.59 | 155,512.63 | 9.1% | 136 | 28.6 | 19.0 |
| Thursday | 6,166 | 13.4% | 0.94 | 255,523.73 | 15.0% | 141 | 43.7 | 23 |
| **Friday** | 14,252 | 31.0% | 2.17 | 502,281.92 | 29.4% | 136 | 104.8 | 93.5 |
| Saturday | 11,849 | 25.8% | 1.80 | 365,854.79 | 21.4% | 135 | 87.8 | 57 |
| Sunday | 3,051 | 6.6% | 0.46 | 110,851.97 | 6.5% | 116 | 26.3 | 13.5 |

## Club Nights (Nerve + Stamina + Club Casa): day of week

### Pre-event only (days_out >= 1)

Paid tickets: 15,188 | face revenue: AUD 389,457.18 | gross: AUD 421,391.74

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 2,250 | 14.8% | 1.04 | 55,400.72 | 14.2% | 117 | 19.2 | 12 |
| Tuesday | 2,620 | 17.3% | 1.21 | 63,272.40 | 16.2% | 121 | 21.7 | 17 |
| Wednesday | 2,921 | 19.2% | 1.35 | 80,440.64 | 20.7% | 121 | 24.1 | 17 |
| **Thursday** | 3,929 | 25.9% | 1.81 | 103,172.05 | 26.5% | 124 | 31.7 | 22.0 |
| Friday | 2,174 | 14.3% | 1.00 | 61,843.24 | 15.9% | 104 | 20.9 | 13.0 |
| Saturday | 439 | 2.9% | 0.20 | 9,311.45 | 2.4% | 75 | 5.9 | 4 |
| Sunday | 855 | 5.6% | 0.39 | 16,016.68 | 4.1% | 103 | 8.3 | 6 |

### All days (includes event day)

Paid tickets: 39,048 | face revenue: AUD 1,060,565.05 | gross: AUD 1,145,777.30

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 2,250 | 5.8% | 0.40 | 55,400.72 | 5.2% | 117 | 19.2 | 12 |
| Tuesday | 2,620 | 6.7% | 0.47 | 63,272.40 | 6.0% | 121 | 21.7 | 17 |
| Wednesday | 2,921 | 7.5% | 0.52 | 80,440.64 | 7.6% | 121 | 24.1 | 17 |
| Thursday | 4,848 | 12.4% | 0.87 | 137,838.79 | 13.0% | 124 | 39.1 | 22.0 |
| **Friday** | 12,644 | 32.4% | 2.27 | 337,091.62 | 31.8% | 125 | 101.2 | 93 |
| Saturday | 11,154 | 28.6% | 2.00 | 319,001.41 | 30.1% | 121 | 92.2 | 78 |
| Sunday | 2,611 | 6.7% | 0.47 | 67,519.47 | 6.4% | 108 | 24.2 | 14.5 |

## Nerve Melbourne: day of week

### Pre-event only (days_out >= 1)

Paid tickets: 8,078 | face revenue: AUD 194,980.94 | gross: AUD 211,371.40

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 1,296 | 16.0% | 1.12 | 29,393.74 | 15.1% | 107 | 12.1 | 7 |
| Tuesday | 1,564 | 19.4% | 1.36 | 34,395.75 | 17.6% | 119 | 13.1 | 10 |
| Wednesday | 1,811 | 22.4% | 1.57 | 49,077.78 | 25.2% | 117 | 15.5 | 9 |
| **Thursday** | 2,256 | 27.9% | 1.95 | 57,096.66 | 29.3% | 122 | 18.5 | 15.0 |
| Friday | 358 | 4.4% | 0.31 | 9,513.99 | 4.9% | 63 | 5.7 | 3 |
| Saturday | 248 | 3.1% | 0.21 | 5,425.63 | 2.8% | 56 | 4.4 | 2.5 |
| Sunday | 545 | 6.7% | 0.47 | 10,077.39 | 5.2% | 84 | 6.5 | 4.0 |

### All days (includes event day)

Paid tickets: 21,640 | face revenue: AUD 572,551.08 | gross: AUD 618,872.35

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 1,296 | 6.0% | 0.42 | 29,393.74 | 5.1% | 107 | 12.1 | 7 |
| Tuesday | 1,564 | 7.2% | 0.51 | 34,395.75 | 6.0% | 119 | 13.1 | 10 |
| Wednesday | 1,811 | 8.4% | 0.59 | 49,077.78 | 8.6% | 117 | 15.5 | 9 |
| Thursday | 3,097 | 14.3% | 1.00 | 88,940.55 | 15.5% | 123 | 25.2 | 16 |
| **Friday** | 10,748 | 49.7% | 3.48 | 281,562.63 | 49.2% | 124 | 86.7 | 79.0 |
| Saturday | 2,579 | 11.9% | 0.83 | 79,103.24 | 13.8% | 113 | 22.8 | 15 |
| Sunday | 545 | 2.5% | 0.18 | 10,077.39 | 1.8% | 84 | 6.5 | 4.0 |

### Nerve Melbourne: pre-event weekday share by how far out the sale was

| Days out | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Tickets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 day before | 0.0% | 0.0% | 9.0% | 89.9% | 1.1% | 0.0% | 0.0% | 2,177 |
| 2-3 days before | 2.4% | 47.5% | 48.8% | 1.2% | 0.0% | 0.0% | 0.0% | 2,897 |
| 4-7 days before | 55.5% | 0.6% | 0.0% | 0.0% | 10.3% | 8.8% | 24.7% | 2,006 |
| 8+ days before | 11.2% | 17.4% | 20.2% | 26.4% | 12.6% | 7.1% | 5.0% | 998 |

### Nerve Melbourne: pre-event weekday share by event year (stability check)

| Event year | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Pre-event tickets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 2024 | 26.4% | 19.8% | 20.8% | 26.7% | 1.5% | 1.0% | 3.8% | 1,411 |
| 2025 | 14.4% | 18.6% | 21.9% | 25.5% | 7.3% | 4.3% | 8.0% | 3,983 |
| 2026 | 13.1% | 20.3% | 24.1% | 32.2% | 1.7% | 2.3% | 6.4% | 2,684 |

## Stamina Club: day of week

### Pre-event only (days_out >= 1)

Paid tickets: 6,878 | face revenue: AUD 189,236.24 | gross: AUD 204,168.40

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 935 | 13.6% | 0.95 | 25,561.98 | 13.5% | 64 | 14.6 | 8.0 |
| Tuesday | 1,030 | 15.0% | 1.05 | 28,306.65 | 15.0% | 63 | 16.3 | 12 |
| Wednesday | 1,049 | 15.3% | 1.07 | 29,897.86 | 15.8% | 65 | 16.1 | 10 |
| Thursday | 1,624 | 23.6% | 1.65 | 44,945.39 | 23.8% | 67 | 24.2 | 12 |
| **Friday** | 1,756 | 25.5% | 1.79 | 51,124.25 | 27.0% | 66 | 26.6 | 17.0 |
| Saturday | 183 | 2.7% | 0.19 | 3,685.82 | 1.9% | 36 | 5.1 | 3.0 |
| Sunday | 301 | 4.4% | 0.31 | 5,714.29 | 3.0% | 52 | 5.8 | 4.0 |

### All days (includes event day)

Paid tickets: 16,909 | face revenue: AUD 476,526.47 | gross: AUD 514,141.86

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 935 | 5.5% | 0.39 | 25,561.98 | 5.4% | 64 | 14.6 | 8.0 |
| Tuesday | 1,030 | 6.1% | 0.43 | 28,306.65 | 5.9% | 63 | 16.3 | 12 |
| Wednesday | 1,049 | 6.2% | 0.43 | 29,897.86 | 6.3% | 65 | 16.1 | 10 |
| Thursday | 1,702 | 10.1% | 0.70 | 47,768.24 | 10.0% | 67 | 25.4 | 12 |
| Friday | 1,836 | 10.9% | 0.76 | 54,323.99 | 11.4% | 66 | 27.8 | 17.0 |
| **Saturday** | 8,371 | 49.5% | 3.47 | 235,178.17 | 49.4% | 67 | 124.9 | 114 |
| Sunday | 1,986 | 11.7% | 0.82 | 55,489.58 | 11.6% | 64 | 31.0 | 23.0 |

### Stamina Club: pre-event weekday share by how far out the sale was

| Days out | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Tickets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 day before | 0.0% | 0.0% | 2.0% | 0.0% | 98.0% | 0.0% | 0.0% | 1,586 |
| 2-3 days before | 0.0% | 0.8% | 44.9% | 54.4% | 0.0% | 0.0% | 0.0% | 1,962 |
| 4-7 days before | 40.3% | 44.2% | 0.0% | 0.0% | 0.0% | 5.5% | 10.0% | 2,005 |
| 8+ days before | 9.6% | 9.7% | 10.4% | 42.0% | 15.2% | 5.5% | 7.5% | 1,325 |

### Stamina Club: pre-event weekday share by event year (stability check)

| Event year | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Pre-event tickets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 2025 | 13.5% | 15.1% | 13.5% | 26.9% | 21.2% | 4.2% | 5.5% | 2,795 |
| 2026 | 13.7% | 14.9% | 16.4% | 21.3% | 28.5% | 1.6% | 3.6% | 4,083 |

## Club Casa: day of week

### Pre-event only (days_out >= 1)

Paid tickets: 232 | face revenue: AUD 5,240.00 | gross: AUD 5,851.94

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 19 | 8.2% | 0.57 | 445.00 | 8.5% | 4 | 4.8 | 3.5 |
| Tuesday | 26 | 11.2% | 0.78 | 570.00 | 10.9% | 5 | 5.2 | 6 |
| **Wednesday** | 61 | 26.3% | 1.84 | 1,465.00 | 28.0% | 5 | 12.2 | 6 |
| Thursday | 49 | 21.1% | 1.48 | 1,130.00 | 21.6% | 7 | 7 | 6 |
| Friday | 60 | 25.9% | 1.81 | 1,205.00 | 23.0% | 7 | 8.6 | 7 |
| Saturday | 8 | 3.4% | 0.24 | 200.00 | 3.8% | 2 | 4 | 4.0 |
| Sunday | 9 | 3.9% | 0.27 | 225.00 | 4.3% | 3 | 3 | 3 |

### All days (includes event day)

Paid tickets: 499 | face revenue: AUD 11,487.50 | gross: AUD 12,763.09

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 19 | 3.8% | 0.27 | 445.00 | 3.9% | 4 | 4.8 | 3.5 |
| Tuesday | 26 | 5.2% | 0.36 | 570.00 | 5.0% | 5 | 5.2 | 6 |
| Wednesday | 61 | 12.2% | 0.86 | 1,465.00 | 12.8% | 5 | 12.2 | 6 |
| Thursday | 49 | 9.8% | 0.69 | 1,130.00 | 9.8% | 7 | 7 | 6 |
| Friday | 60 | 12.0% | 0.84 | 1,205.00 | 10.5% | 7 | 8.6 | 7 |
| **Saturday** | 204 | 40.9% | 2.86 | 4,720.00 | 41.1% | 6 | 34 | 15.0 |
| Sunday | 80 | 16.0% | 1.12 | 1,952.50 | 17.0% | 6 | 13.3 | 3.5 |

### Club Casa: pre-event weekday share by how far out the sale was

| Days out | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Tickets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 day before | 0.0% | 0.0% | 0.0% | 0.0% | 100.0% | 0.0% | 0.0% | 34 |
| 2-3 days before | 0.0% | 0.0% | 45.5% | 54.5% | 0.0% | 0.0% | 0.0% | 33 |
| 4-7 days before | 30.8% | 43.6% | 0.0% | 0.0% | 0.0% | 15.4% | 10.3% | 39 |
| 8+ days before | 5.6% | 7.1% | 36.5% | 24.6% | 20.6% | 1.6% | 4.0% | 126 |

### Club Casa: pre-event weekday share by event year (stability check)

| Event year | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Pre-event tickets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026 | 8.3% | 11.3% | 25.7% | 21.3% | 26.1% | 3.5% | 3.9% | 230 |

## Standalone Shows: day of week

### Pre-event only (days_out >= 1)

Paid tickets: 5,507 | face revenue: AUD 520,875.75 | gross: AUD 556,417.68

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 812 | 14.7% | 1.03 | 86,048.00 | 16.5% | 31 | 26.2 | 11 |
| Tuesday | 1,067 | 19.4% | 1.36 | 112,308.00 | 21.6% | 37 | 28.8 | 9 |
| Wednesday | 966 | 17.5% | 1.23 | 75,071.99 | 14.4% | 39 | 24.8 | 10 |
| **Thursday** | 1,150 | 20.9% | 1.46 | 110,064.94 | 21.1% | 43 | 26.7 | 10 |
| Friday | 705 | 12.8% | 0.90 | 58,964.32 | 11.3% | 34 | 20.7 | 16.5 |
| Saturday | 367 | 6.7% | 0.47 | 35,086.00 | 6.7% | 33 | 11.1 | 6 |
| Sunday | 440 | 8.0% | 0.56 | 43,332.50 | 8.3% | 30 | 14.7 | 9.0 |

### All days (includes event day)

Paid tickets: 6,906 | face revenue: AUD 646,489.11 | gross: AUD 690,801.11

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 812 | 11.8% | 0.82 | 86,048.00 | 13.3% | 31 | 26.2 | 11 |
| Tuesday | 1,067 | 15.5% | 1.08 | 112,308.00 | 17.4% | 37 | 28.8 | 9 |
| Wednesday | 966 | 14.0% | 0.98 | 75,071.99 | 11.6% | 39 | 24.8 | 10 |
| Thursday | 1,318 | 19.1% | 1.34 | 117,684.94 | 18.2% | 43 | 30.7 | 10 |
| **Friday** | 1,608 | 23.3% | 1.63 | 165,190.30 | 25.6% | 36 | 44.7 | 18.0 |
| Saturday | 695 | 10.1% | 0.70 | 46,853.38 | 7.2% | 40 | 17.4 | 8.5 |
| Sunday | 440 | 6.4% | 0.45 | 43,332.50 | 6.7% | 30 | 14.7 | 9.0 |

### Standalone Shows: pre-event weekday share by how far out the sale was

| Days out | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Tickets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 day before | 0.0% | 0.0% | 2.4% | 60.4% | 37.3% | 0.0% | 0.0% | 507 |
| 2-3 days before | 4.3% | 21.8% | 56.6% | 17.3% | 0.0% | 0.0% | 0.0% | 717 |
| 4-7 days before | 27.6% | 5.4% | 0.0% | 11.0% | 14.7% | 16.5% | 24.8% | 662 |
| 8+ days before | 16.5% | 24.2% | 15.1% | 17.9% | 11.6% | 7.1% | 7.6% | 3,621 |

### Standalone Shows: pre-event weekday share by event year (stability check)

| Event year | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Pre-event tickets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 2022 | 16.2% | 32.5% | 26.4% | 14.2% | 1.5% | 6.1% | 3.0% | 197 |
| 2023 | 10.2% | 9.0% | 24.1% | 23.3% | 26.1% | 4.5% | 2.9% | 245 |
| 2025 | 11.6% | 9.0% | 14.8% | 23.2% | 22.6% | 7.1% | 11.6% | 155 |
| 2026 | 15.0% | 19.7% | 16.9% | 21.0% | 12.3% | 6.8% | 8.3% | 4,910 |

## Standalone Shows excl. Sandbox festival: day of week

### Pre-event only (days_out >= 1)

Paid tickets: 2,060 | face revenue: AUD 79,792.25 | gross: AUD 86,743.50

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 186 | 9.0% | 0.63 | 7,340.00 | 9.2% | 24 | 7.8 | 6.0 |
| Tuesday | 213 | 10.3% | 0.72 | 7,574.00 | 9.5% | 29 | 7.3 | 4 |
| **Wednesday** | 527 | 25.6% | 1.79 | 17,627.49 | 22.1% | 31 | 17 | 7 |
| Thursday | 453 | 22.0% | 1.54 | 18,610.44 | 23.3% | 39 | 11.6 | 6 |
| Friday | 365 | 17.7% | 1.24 | 14,605.32 | 18.3% | 26 | 14.0 | 7.0 |
| Saturday | 151 | 7.3% | 0.51 | 6,755.00 | 8.5% | 27 | 5.6 | 3 |
| Sunday | 165 | 8.0% | 0.56 | 7,280.00 | 9.1% | 20 | 8.2 | 3.5 |

### All days (includes event day)

Paid tickets: 2,710 | face revenue: AUD 104,562.11 | gross: AUD 113,780.80

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 186 | 6.9% | 0.48 | 7,340.00 | 7.0% | 24 | 7.8 | 6.0 |
| Tuesday | 213 | 7.9% | 0.55 | 7,574.00 | 7.2% | 29 | 7.3 | 4 |
| Wednesday | 527 | 19.4% | 1.36 | 17,627.49 | 16.9% | 31 | 17 | 7 |
| **Thursday** | 621 | 22.9% | 1.60 | 26,230.44 | 25.1% | 39 | 15.9 | 6 |
| Friday | 519 | 19.2% | 1.34 | 19,987.80 | 19.1% | 28 | 18.5 | 7.0 |
| Saturday | 479 | 17.7% | 1.24 | 18,522.38 | 17.7% | 35 | 13.7 | 4 |
| Sunday | 165 | 6.1% | 0.43 | 7,280.00 | 7.0% | 20 | 8.2 | 3.5 |

## Nerve Melbourne weekly only: day of week

### Pre-event only (days_out >= 1)

Paid tickets: 5,634 | face revenue: AUD 96,089.50 | gross: AUD 106,063.06

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 871 | 15.5% | 1.08 | 11,931.55 | 12.4% | 103 | 8.5 | 6 |
| Tuesday | 1,128 | 20.0% | 1.40 | 16,800.42 | 17.5% | 115 | 9.8 | 9 |
| Wednesday | 1,074 | 19.1% | 1.33 | 20,979.80 | 21.8% | 112 | 9.6 | 8.0 |
| **Thursday** | 1,720 | 30.5% | 2.14 | 34,743.63 | 36.2% | 121 | 14.2 | 13 |
| Friday | 204 | 3.6% | 0.25 | 2,541.78 | 2.6% | 60 | 3.4 | 2.0 |
| Saturday | 174 | 3.1% | 0.22 | 2,308.51 | 2.4% | 53 | 3.3 | 2 |
| Sunday | 463 | 8.2% | 0.58 | 6,783.81 | 7.1% | 82 | 5.6 | 4.0 |

### All days (includes event day)

Paid tickets: 15,880 | face revenue: AUD 336,657.94 | gross: AUD 367,650.50

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 871 | 5.5% | 0.38 | 11,931.55 | 3.5% | 103 | 8.5 | 6 |
| Tuesday | 1,128 | 7.1% | 0.50 | 16,800.42 | 5.0% | 115 | 9.8 | 9 |
| Wednesday | 1,074 | 6.8% | 0.47 | 20,979.80 | 6.2% | 112 | 9.6 | 8.0 |
| Thursday | 1,783 | 11.2% | 0.79 | 35,983.95 | 10.7% | 121 | 14.7 | 13 |
| **Friday** | 8,823 | 55.6% | 3.89 | 203,967.28 | 60.6% | 120 | 73.5 | 72.0 |
| Saturday | 1,738 | 10.9% | 0.77 | 40,211.13 | 11.9% | 108 | 16.1 | 14.0 |
| Sunday | 463 | 2.9% | 0.20 | 6,783.81 | 2.0% | 82 | 5.6 | 4.0 |

## Stamina Club weekly only: day of week

### Pre-event only (days_out >= 1)

Paid tickets: 5,143 | face revenue: AUD 117,718.30 | gross: AUD 127,908.55

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 573 | 11.1% | 0.78 | 10,926.78 | 9.3% | 62 | 9.2 | 6.5 |
| Tuesday | 713 | 13.9% | 0.97 | 14,287.05 | 12.1% | 59 | 12.1 | 11 |
| Wednesday | 737 | 14.3% | 1.00 | 16,901.15 | 14.4% | 62 | 11.9 | 8.5 |
| Thursday | 1,311 | 25.5% | 1.78 | 32,093.91 | 27.3% | 65 | 20.2 | 11 |
| **Friday** | 1,343 | 26.1% | 1.83 | 34,484.90 | 29.3% | 61 | 22.0 | 15 |
| Saturday | 175 | 3.4% | 0.24 | 3,515.82 | 3.0% | 35 | 5 | 3 |
| Sunday | 291 | 5.7% | 0.40 | 5,508.69 | 4.7% | 52 | 5.6 | 4.0 |

### All days (includes event day)

Paid tickets: 13,394 | face revenue: AUD 336,114.29 | gross: AUD 363,969.96

| Day | Paid tickets | Ticket share | Index vs even | Face revenue (AUD) | Revenue share | Active days | Avg / active day | Median / active day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Monday | 573 | 4.3% | 0.30 | 10,926.78 | 3.3% | 62 | 9.2 | 6.5 |
| Tuesday | 713 | 5.3% | 0.37 | 14,287.05 | 4.3% | 59 | 12.1 | 11 |
| Wednesday | 737 | 5.5% | 0.39 | 16,901.15 | 5.0% | 62 | 11.9 | 8.5 |
| Thursday | 1,311 | 9.8% | 0.69 | 32,093.91 | 9.5% | 65 | 20.2 | 11 |
| Friday | 1,343 | 10.0% | 0.70 | 34,484.90 | 10.3% | 61 | 22.0 | 15 |
| **Saturday** | 7,164 | 53.5% | 3.74 | 187,892.63 | 55.9% | 63 | 113.7 | 112 |
| Sunday | 1,553 | 11.6% | 0.81 | 39,527.87 | 11.8% | 62 | 25.0 | 22.5 |

## Hour of day (Melbourne time)

### Pre-event only (days_out >= 1)

| Hour (Melbourne) | Overall | Club Nights (Nerve + Stamina + Club Casa) | Nerve Melbourne | Stamina Club | Club Casa | Standalone Shows |
|---|---:|---:|---:|---:|---:|---:|
| 00:00-01:00 | 476 (2.3%) | 376 (2.5%) | 197 (2.4%) | 172 (2.5%) | 7 (3.0%) | 100 (1.8%) |
| 01:00-02:00 | 199 (1.0%) | 146 (1.0%) | 72 (0.9%) | 72 (1.0%) | 2 (0.9%) | 53 (1.0%) |
| 02:00-03:00 | 118 (0.6%) | 82 (0.5%) | 46 (0.6%) | 35 (0.5%) | 1 (0.4%) | 36 (0.7%) |
| 03:00-04:00 | 115 (0.6%) | 73 (0.5%) | 42 (0.5%) | 30 (0.4%) | 1 (0.4%) | 42 (0.8%) |
| 04:00-05:00 | 53 (0.3%) | 33 (0.2%) | 14 (0.2%) | 15 (0.2%) | 4 (1.7%) | 20 (0.4%) |
| 05:00-06:00 | 74 (0.4%) | 50 (0.3%) | 22 (0.3%) | 24 (0.3%) | 4 (1.7%) | 24 (0.4%) |
| 06:00-07:00 | 152 (0.7%) | 108 (0.7%) | 56 (0.7%) | 52 (0.8%) | 0 (0.0%) | 44 (0.8%) |
| 07:00-08:00 | 230 (1.1%) | 154 (1.0%) | 63 (0.8%) | 90 (1.3%) | 1 (0.4%) | 76 (1.4%) |
| 08:00-09:00 | 348 (1.7%) | 226 (1.5%) | 124 (1.5%) | 99 (1.4%) | 3 (1.3%) | 122 (2.2%) |
| 09:00-10:00 | 544 (2.6%) | 357 (2.4%) | 204 (2.5%) | 148 (2.2%) | 5 (2.2%) | 187 (3.4%) |
| 10:00-11:00 | 728 (3.5%) | 427 (2.8%) | 231 (2.9%) | 196 (2.8%) | 0 (0.0%) | 301 (5.5%) |
| 11:00-12:00 | 1,085 (5.2%) | 772 (5.1%) | 306 (3.8%) | 436 (6.3%) | 30 (12.9%) | 313 (5.7%) |
| 12:00-13:00 | 1,090 (5.3%) | 677 (4.5%) | 372 (4.6%) | 294 (4.3%) | 11 (4.7%) | 413 (7.5%) |
| 13:00-14:00 | 879 (4.2%) | 644 (4.2%) | 359 (4.4%) | 270 (3.9%) | 15 (6.5%) | 235 (4.3%) |
| 14:00-15:00 | 825 (4.0%) | 613 (4.0%) | 324 (4.0%) | 281 (4.1%) | 8 (3.4%) | 212 (3.8%) |
| 15:00-16:00 | 956 (4.6%) | 710 (4.7%) | 396 (4.9%) | 297 (4.3%) | 17 (7.3%) | 246 (4.5%) |
| 16:00-17:00 | 1,224 (5.9%) | 944 (6.2%) | 521 (6.4%) | 414 (6.0%) | 9 (3.9%) | 280 (5.1%) |
| 17:00-18:00 | 1,404 (6.8%) | 1,121 (7.4%) | 624 (7.7%) | 474 (6.9%) | 23 (9.9%) | 283 (5.1%) |
| 18:00-19:00 | 1,734 (8.4%) | 1,330 (8.8%) | 751 (9.3%) | 561 (8.2%) | 18 (7.8%) | 404 (7.3%) |
| 19:00-20:00 | 2,142 (10.4%) | 1,409 (9.3%) | 725 (9.0%) | 672 (9.8%) | 12 (5.2%) | 733 (13.3%) |
| 20:00-21:00 | 1,847 (8.9%) | 1,434 (9.4%) | 718 (8.9%) | 696 (10.1%) | 20 (8.6%) | 413 (7.5%) |
| 21:00-22:00 | 1,887 (9.1%) | 1,475 (9.7%) | 812 (10.1%) | 653 (9.5%) | 10 (4.3%) | 412 (7.5%) |
| 22:00-23:00 | 1,569 (7.6%) | 1,198 (7.9%) | 662 (8.2%) | 510 (7.4%) | 26 (11.2%) | 371 (6.7%) |
| 23:00-00:00 | 1,016 (4.9%) | 829 (5.5%) | 437 (5.4%) | 387 (5.6%) | 5 (2.2%) | 187 (3.4%) |

### All days (includes event day)

| Hour (Melbourne) | Overall | Club Nights (Nerve + Stamina + Club Casa) | Nerve Melbourne | Stamina Club | Club Casa | Standalone Shows |
|---|---:|---:|---:|---:|---:|---:|
| 00:00-01:00 | 2,949 (6.4%) | 2,802 (7.2%) | 1,570 (7.3%) | 1,185 (7.0%) | 47 (9.4%) | 147 (2.1%) |
| 01:00-02:00 | 2,000 (4.4%) | 1,899 (4.9%) | 1,080 (5.0%) | 787 (4.7%) | 32 (6.4%) | 101 (1.5%) |
| 02:00-03:00 | 564 (1.2%) | 503 (1.3%) | 314 (1.5%) | 187 (1.1%) | 2 (0.4%) | 61 (0.9%) |
| 03:00-04:00 | 214 (0.5%) | 160 (0.4%) | 86 (0.4%) | 73 (0.4%) | 1 (0.2%) | 54 (0.8%) |
| 04:00-05:00 | 81 (0.2%) | 50 (0.1%) | 18 (0.1%) | 28 (0.2%) | 4 (0.8%) | 31 (0.4%) |
| 05:00-06:00 | 94 (0.2%) | 68 (0.2%) | 32 (0.1%) | 32 (0.2%) | 4 (0.8%) | 26 (0.4%) |
| 06:00-07:00 | 186 (0.4%) | 136 (0.3%) | 77 (0.4%) | 59 (0.3%) | 0 (0.0%) | 50 (0.7%) |
| 07:00-08:00 | 308 (0.7%) | 219 (0.6%) | 111 (0.5%) | 106 (0.6%) | 2 (0.4%) | 89 (1.3%) |
| 08:00-09:00 | 473 (1.0%) | 326 (0.8%) | 190 (0.9%) | 133 (0.8%) | 3 (0.6%) | 147 (2.1%) |
| 09:00-10:00 | 769 (1.7%) | 540 (1.4%) | 331 (1.5%) | 204 (1.2%) | 5 (1.0%) | 229 (3.3%) |
| 10:00-11:00 | 1,036 (2.3%) | 695 (1.8%) | 399 (1.8%) | 293 (1.7%) | 3 (0.6%) | 341 (4.9%) |
| 11:00-12:00 | 1,477 (3.2%) | 1,105 (2.8%) | 508 (2.3%) | 567 (3.4%) | 30 (6.0%) | 372 (5.4%) |
| 12:00-13:00 | 1,666 (3.6%) | 1,153 (3.0%) | 636 (2.9%) | 503 (3.0%) | 14 (2.8%) | 513 (7.4%) |
| 13:00-14:00 | 1,523 (3.3%) | 1,181 (3.0%) | 628 (2.9%) | 529 (3.1%) | 24 (4.8%) | 342 (5.0%) |
| 14:00-15:00 | 1,581 (3.4%) | 1,235 (3.2%) | 649 (3.0%) | 571 (3.4%) | 15 (3.0%) | 346 (5.0%) |
| 15:00-16:00 | 1,847 (4.0%) | 1,497 (3.8%) | 801 (3.7%) | 672 (4.0%) | 24 (4.8%) | 350 (5.1%) |
| 16:00-17:00 | 2,313 (5.0%) | 1,886 (4.8%) | 1,015 (4.7%) | 854 (5.1%) | 17 (3.4%) | 427 (6.2%) |
| 17:00-18:00 | 2,641 (5.7%) | 2,246 (5.8%) | 1,294 (6.0%) | 914 (5.4%) | 38 (7.6%) | 395 (5.7%) |
| 18:00-19:00 | 3,211 (7.0%) | 2,715 (7.0%) | 1,530 (7.1%) | 1,142 (6.8%) | 43 (8.6%) | 496 (7.2%) |
| 19:00-20:00 | 3,776 (8.2%) | 2,950 (7.6%) | 1,625 (7.5%) | 1,299 (7.7%) | 26 (5.2%) | 826 (12.0%) |
| 20:00-21:00 | 3,836 (8.3%) | 3,360 (8.6%) | 1,856 (8.6%) | 1,450 (8.6%) | 54 (10.8%) | 476 (6.9%) |
| 21:00-22:00 | 4,254 (9.3%) | 3,794 (9.7%) | 2,139 (9.9%) | 1,616 (9.6%) | 39 (7.8%) | 460 (6.7%) |
| 22:00-23:00 | 4,476 (9.7%) | 4,086 (10.5%) | 2,291 (10.6%) | 1,748 (10.3%) | 47 (9.4%) | 390 (5.6%) |
| 23:00-00:00 | 4,679 (10.2%) | 4,442 (11.4%) | 2,460 (11.4%) | 1,957 (11.6%) | 25 (5.0%) | 237 (3.4%) |

## Days-out pacing curve (completed events with 20+ paid tickets)

Cumulative % of final paid tickets sold at or before each milestone. Pooled across events, with the median event in brackets.

| Days out | Overall | Club Nights (Nerve + Stamina + Club Casa) | Nerve Melbourne | Stamina Club | Club Casa | Standalone Shows | Standalone Shows excl. Sandbox festival |
|---|---:|---:|---:|---:|---:|---:|---:|
| 60+ days before | 3.1% (median event 0.0%) | 0.0% (median event 0.0%) | 0.0% (median event 0.0%) | 0.0% (median event 0.0%) | 0.0% (median event 0.0%) | 21.9% (median event 0.0%) | 0.0% (median event 0.0%) |
| 45+ days before | 3.8% (median event 0.0%) | 0.1% (median event 0.0%) | 0.1% (median event 0.0%) | 0.1% (median event 0.0%) | 0.0% (median event 0.0%) | 26.8% (median event 0.0%) | 0.0% (median event 0.0%) |
| 30+ days before | 5.4% (median event 0.0%) | 0.6% (median event 0.0%) | 0.9% (median event 0.0%) | 0.2% (median event 0.0%) | 0.4% (median event 0.0%) | 35.2% (median event 2.2%) | 9.1% (median event 0.0%) |
| 21+ days before | 7.7% (median event 0.0%) | 2.5% (median event 0.0%) | 1.5% (median event 0.0%) | 3.5% (median event 0.0%) | 11.9% (median event 1.4%) | 40.1% (median event 12.9%) | 15.2% (median event 11.7%) |
| 14+ days before | 9.7% (median event 0.6%) | 3.9% (median event 0.5%) | 2.4% (median event 0.0%) | 5.5% (median event 0.9%) | 16.1% (median event 4.3%) | 45.3% (median event 22.1%) | 22.5% (median event 20.8%) |
| 7+ days before | 13.3% (median event 3.0%) | 6.9% (median event 2.9%) | 5.3% (median event 2.7%) | 8.4% (median event 3.5%) | 26.2% (median event 21.2%) | 53.1% (median event 42.2%) | 31.8% (median event 38.6%) |
| 5+ days before | 17.5% (median event 7.3%) | 11.3% (median event 7.1%) | 8.5% (median event 6.0%) | 14.4% (median event 8.8%) | 29.4% (median event 23.0%) | 55.6% (median event 49.4%) | 35.1% (median event 46.7%) |
| 3+ days before | 28.2% (median event 18.9%) | 22.3% (median event 18.8%) | 20.0% (median event 18.4%) | 24.8% (median event 18.9%) | 35.8% (median event 32.8%) | 64.9% (median event 59.1%) | 50.5% (median event 54.8%) |
| 2+ days before | 34.7% (median event 25.1%) | 29.1% (median event 24.5%) | 27.2% (median event 24.5%) | 31.2% (median event 24.5%) | 39.4% (median event 38.4%) | 69.6% (median event 68.3%) | 58.0% (median event 66.0%) |
| 1+ days before | 44.2% (median event 35.1%) | 38.8% (median event 33.9%) | 37.3% (median event 35.8%) | 40.6% (median event 31.3%) | 46.3% (median event 48.8%) | 77.7% (median event 79.8%) | 68.8% (median event 78.7%) |
| 0 (final, incl. event night) | 100.0% (median event 100.0%) | 100.0% (median event 100.0%) | 100.0% (median event 100.0%) | 100.0% (median event 100.0%) | 100.0% (median event 100.0%) | 100.0% (median event 100.0%) | 100.0% (median event 100.0%) |

Share of final paid tickets sold in each window (pooled):

| Window | Overall | Club Nights (Nerve + Stamina + Club Casa) | Nerve Melbourne | Stamina Club | Club Casa | Standalone Shows | Standalone Shows excl. Sandbox festival |
|---|---:|---:|---:|---:|---:|---:|---:|
| 31+ days | 5.2% | 0.5% | 0.8% | 0.2% | 0.4% | 34.5% | 8.2% |
| 15-30 days | 4.2% | 3.2% | 1.5% | 5.1% | 15.7% | 10.2% | 13.3% |
| 8-14 days | 3.1% | 2.5% | 2.3% | 2.5% | 8.9% | 7.3% | 9.0% |
| 4-7 days | 9.8% | 10.3% | 9.2% | 11.8% | 7.8% | 6.5% | 7.5% |
| 2-3 days | 12.3% | 12.5% | 13.4% | 11.6% | 6.6% | 11.1% | 20.0% |
| 1 day | 9.5% | 9.7% | 10.1% | 9.4% | 6.8% | 8.1% | 10.7% |
| event day | 55.8% | 61.2% | 62.7% | 59.4% | 53.7% | 22.3% | 31.2% |
| Events included | 198 | 188 | 120 | 64 | 4 | 10 | 9 |
| Median first paid sale (days out) | 15.0 | 14.0 | 11.5 | 16.0 | 17.0 | 27.0 | 24 |

## Takeaways and ad-spend rules

### The big pattern
- **Club nights sell on the night.** 62.7% of Nerve, 59.3% of Stamina and 53.5% of Club Casa paid tickets are bought on the event day (including after midnight during the night). Only about 37-46% is bought before the day.
- **Standalone shows sell earlier.** Only 20.3% of standalone paid tickets sell on the event day (24.0% excluding the Sandbox festival). 45.3% are already sold 14 days out, versus 3.9% for club nights.
- **For weekly clubs the weekday pattern is really a days-out pattern.** The event night is fixed (Nerve Friday, Stamina and Club Casa Saturday), so "the day before" always lands on the same weekday.

### Nerve Melbourne (Friday nights)
- Pre-event, **Thursday is the best day (27.9%)**, then Wednesday (22.4%), Tuesday (19.4%) and Monday (16.0%). Friday before the night is weak (4.4%), and Saturday (3.1%) and Sunday (6.7%) are the weakest.
- The day before the event (Thursday) accounts for 89.9% of tickets sold exactly 1 day out. Tuesday and Wednesday split the 2-3 day window (47.5% and 48.8%).
- Stable across years: Thursday was the top pre-event day in 2024 (26.7%, tied with Monday), 2025 (25.5%) and 2026 (32.2%).
- Including event day, Friday holds 49.7% of all Nerve paid tickets, mostly same-day and door-time online buying.
- **Rule:** weight Nerve spend and sends toward Monday to Thursday of event week, with the biggest push on Wednesday and Thursday. Don't expect much from the weekend before.

### Stamina Club (Saturday nights)
- Pre-event, **Friday (25.5%) and Thursday (23.6%) lead**, then Wednesday (15.3%), Tuesday (15.0%) and Monday (13.6%). Saturday (2.7%) and Sunday (4.4%) are weakest.
- Friday is 98.0% of tickets sold exactly 1 day out. In 2026 Friday overtook Thursday (28.5% vs 21.3%).
- Including event day, Saturday holds 49.5% of Stamina paid tickets, and Sunday 11.7% (mostly after-midnight sales during Saturday night).
- **Rule:** build Stamina spend from Monday, peaking Thursday and Friday of event week.

### Club Casa (Saturday nights, opened 5 Dec 2026)
- Small sample: 4 completed nights, 232 pre-event paid tickets. Treat as indicative only.
- Pre-event leaders are Wednesday (26.3%), Friday (25.9%) and Thursday (21.1%). Saturday (3.4%) and Sunday (3.9%) are weakest.
- Casa sells earlier than Nerve or Stamina: 26.2% sold by 7 days out (Nerve 5.3%, Stamina 8.4%), helped by launch and presale activity.
- **Rule:** don't lock Casa day-of-week rules until there are more nights. For now, favour Wednesday to Friday.

### Standalone Shows
- Pre-event, **Thursday (20.9%) and Tuesday (19.4%) lead**, then Wednesday (17.5%), Monday (14.7%) and Friday (12.8%). Saturday (6.7%) and Sunday (8.0%) are weakest.
- The Sandbox festival (4,196 paid tickets, partner org) dominates this bucket. Excluding it, the picture shifts to **Wednesday (25.6%), Thursday (22.0%) and Friday (17.7%)**, with Monday (9.0%) and Tuesday (10.3%) weaker.
- Launch days drive standalone spikes regardless of weekday: OGUZ sold 194 on its Wednesday launch, Sandbox 421 on its Tuesday launch, Four To Eight 60 on its Wednesday launch, Sikoti 90 on its Thursday launch.
- **Rule:** schedule standalone onsales and price-rise announcements for Tuesday to Thursday, and put spend behind launch day and the final 3 days (38% of standalone tickets sell in the last 3 days including event day).

### Hours (Melbourne time, pre-event)
- Buying peaks in the evening: **18:00-23:00 holds about half of pre-event club-night tickets** (18:00-21:00 27.5%, 21:00-24:00 23.1%). Top single hours are 19:00-21:00.
- Standalone pre-event buying also peaks 18:00-21:00 (28.1%), with a secondary midday bump around 12:00 (7.5%), stronger when Sandbox is excluded (12:00 is the top hour at 12.8%, likely onsale times).
- Overnight 00:00-06:00 is only about 5% pre-event. 06:00-09:00 is the dead zone (about 3%).
- On event day, club buying runs late: 21:00-23:59 is the peak, and sales continue 00:00-02:00 during the night.
- **Rule:** schedule EDM/SMS drops and ad dayparting for 17:00-22:00 Melbourne time, or around 12:00 for standalone onsales.

### Pacing milestones (pooled cumulative % of final paid tickets)
- Club nights: 7 days out Nerve 5.3%, Stamina 8.4%, Casa 26.2%. 3 days out Nerve 20.0%, Stamina 24.8%, Casa 35.8%. 1 day out Nerve 37.3%, Stamina 40.6%, Casa 46.3%.
- Standalone: 30 days out 35.2% (9.1% excl. Sandbox), 14 days out 45.3% (22.5%), 7 days out 53.1% (31.8%), 1 day out 77.7% (68.8%).
- **Rule:** for club nights, a slow pre-sale is normal. Judge pace on Thursday and Friday of event week, not two weeks out. For standalone shows, the 14-day and 7-day marks are meaningful checkpoints.

## Data gaps and caveats
- **Eventflo is not included.** No Eventflo order-level export with timestamps exists on the box. Eventflo files found are contact/presale sign-up imports and weekly sync sign-up lists, not sales. Missing from this baseline: Yasmin Gardezi at The Timber Yard (Eventflo, plus a Moshtix allocation via the venue), Justin Jay at Howler, SHUFFA, and Stamina weekly nights from 5 Dec 2026 (Stamina moved to Eventflo; the Eventbrite events were deleted with 0 sales). Live totals known from earlier today: Yasmin 812, Justin Jay 95, SHUFFA 51, Stamina 2026 608 across weekly dates. These need an Eventflo order export before they can join the day-of-week baseline.
- **Square door sales are not included.** Only Eventbrite online orders are counted.
- **Non-Eventbrite shows** such as Dourksen, Datsko and live-music shows at PICA, Timberyard and the Thorn are not in Eventbrite and are not included.
- **Sandbox Music Festival** sits in the SANDBOX GROUP partner org. It is included in Standalone Shows, and a version excluding it is provided.
- **Sikoti NYE** (31 Dec 2026) is still on sale, so its sales are in the daily and day-of-week tables but excluded from the pacing curve, which uses completed events only.
- Refunded and transferred orders are excluded (71 refunded, 471 transferred, mostly Sandbox transfers). 51 cancelled or refunded attendees inside placed orders are excluded. 22 booth package/deposit items (AUD 5,607.25 face) are excluded from ticket counts and revenue.
- Double passes and group offers issue one attendee per admission, so ticket counts match Eventbrite tickets sold.
- Club Casa figures cover only December 2026.


## Files

- /workspace/analytics/eventbrite_daily_ticket_sales.csv: one row per event and sale date (includes Rhythm Thursdays, category labelled excluded). days_out is the raw calendar difference, so -1 means after midnight during the event night.
- /workspace/analytics/eventbrite_paid_tickets_by_order_line.csv: one row per admission ticket (paid and free, no personal data) with hour, days_out and days_out_raw, for re-cuts.
- /workspace/analytics/event_catalogue.csv: every event with orders, category and subtype.
- /workspace/analytics/daily_sales_baseline_summary.json: all tables above in structured form.
- /workspace/analytics/raw_orders/: stripped Eventbrite order pulls (no buyer names or emails).
- Rebuild: python3 /workspace/analytics/pull_org_orders.py 1109990390283 193932742550 1046024884263 && python3 /workspace/analytics/build_baseline.py && python3 /workspace/analytics/write_md.py
