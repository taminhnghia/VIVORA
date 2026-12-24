# VIVORA Demo & Role Experience Guide

Access the **Role Experience Center** from the workspace switcher or Demo Center view (available only when `APP_MODE !== 'official'`).

## Persona Groups
- **Consumer**: Standard member exploring bookings, shop, My Life 360, rewards, and Academy.
- **Business**: Salon/wellness owner and staff scoped strictly to their assigned tenant (`org_anvy` / related branches).
- **Education**: Academy director, instructor, and student testing LMS, attendance, grading, and ISO QR verification.
- **Platform Admin**: Verification queue, master registries (`R01–R36`, `E01–E16`, `MD01–MD30`), Feature Control Matrix (`FC01–FC16`), audit logs, and Test Data Control Center (`build` mode only).

## Test Data Control Center (`build` mode + Admin)
1. Choose a preset (`small`, `standard`, `large`), seed number, history months, and cities.
2. Run **Dry-Run Preview** to inspect expected record counts without mutating memory.
3. Click **Generate Dataset** to produce a reconciled dataset and inspect rows via paginated tabs (`<= 50/page`).
4. Use the confirmed **Reset** action (`RESET_ISOLATED_TEST_DATA`) to return to the baseline seed.
