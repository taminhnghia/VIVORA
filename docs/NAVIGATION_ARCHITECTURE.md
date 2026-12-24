# VIVORA Unified Navigation Architecture

Single centralized configuration: `src/shared/navigation.ts`.

- **Desktop Consumer Top Bar (5 links)**: `Explore · Shop · Academy · My Life · Bookings`.
- **Mobile Bottom Navigation (5 tabs)**: `Home · Explore · Bookings · My Life · Account`.
- **Business OS (5 groups)**: Overview, Operations, Customers, Business, Administration.
- **Training OS (5 groups)**: Overview, Admissions, Training, Academic Operations, Administration.
- **Admin Center (7 groups)**: Overview, Ecosystem, Verification, Master Data, Transactions, Content, System.
- **Universal Search & Command Palette (`Cmd/Ctrl+K`)**: Combines `/api/search` public catalog results with RBAC-filtered `MODULE_DIRECTORY` entries, recent searches, and recent modules.
- **Deep Links & Browser History**: `AppContext` syncs `?view=`, `?ws=`, `?lang=`, and `?verify=<credentialCode>` with `history.pushState` / `popstate`.
