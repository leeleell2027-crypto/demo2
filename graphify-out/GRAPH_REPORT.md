# Graph Report - demo2  (2026-12-09)

## Corpus Check
- 122 files · ~691,362 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1106 nodes · 1944 edges · 65 communities (50 shown, 15 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 234 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `805de260`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- TradeHistoryService
- Menu
- Board
- CategoryItem
- compilerOptions
- dependencies
- TransactionService
- Schedule
- Notice
- NoticeMapper
- Holiday
- Member
- JwtTokenProvider
- NoticeComment
- ChangeLog
- Stock
- ProductUpsertRequest
- AuthController
- NoticeController
- AdminProductController
- NoticeAttachment
- SaleStatus
- UpbitService
- MemberController
- BulkJob
- BulkJobStatus
- useAuthStore
- ImageController
- ProductService
- MemberService
- Pagination.tsx
- ProductPageResponse
- LoginController
- AdminBulkJobController
- BulkJobItem
- .apply
- NoticePageResponse
- DashboardLayout.tsx
- BulkJobService
- transactions/page.tsx
- layout.tsx
- ImageExplorer.tsx
- notice/page.tsx
- MenuManagement.tsx
- trade-history/page.tsx
- gallery/page.tsx
- Demo2ApplicationTests.java
- README.md
- coin-status/page.tsx
- gradlew
- Demo2Application
- .deleteMember
- map/page.tsx
- calendar/page.tsx
- items/page.tsx
- LoginPage.tsx
- BCryptGenerator
- eslint.config.mjs
- next.config.ts

## God Nodes (most connected - your core abstractions)
1. `Notice` - 60 edges
2. `Menu` - 44 edges
3. `Member` - 39 edges
4. `Board` - 32 edges
5. `NoticeComment` - 32 edges
6. `CategoryItem` - 31 edges
7. `TradeHistoryService` - 29 edges
8. `NoticeMapper` - 26 edges
9. `NoticeAttachment` - 26 edges
10. `BulkJobService` - 23 edges

## Surprising Connections (you probably didn't know these)
- `NoticePage()` --calls--> `useAuthStore`  [EXTRACTED]
  frontend/src/app/notice/page.tsx → frontend/src/store/authStore.ts
- `AdminManagementPage()` --calls--> `useAuthStore`  [EXTRACTED]
  frontend/src/app/admin/page.tsx → frontend/src/store/authStore.ts
- `HolidayManagementPage()` --calls--> `useAuthStore`  [EXTRACTED]
  frontend/src/app/holidays/page.tsx → frontend/src/store/authStore.ts
- `Home()` --calls--> `useAuthStore`  [EXTRACTED]
  frontend/src/app/page.tsx → frontend/src/store/authStore.ts
- `ProfilePage()` --calls--> `useAuthStore`  [EXTRACTED]
  frontend/src/app/profile/page.tsx → frontend/src/store/authStore.ts

## Import Cycles
- None detected.

## Communities (65 total, 15 thin omitted)

### Community 0 - "TradeHistoryService"
Cohesion: 0.05
Nodes (27): RestTemplate, DeleteMapping, GetMapping, MultipartFile, PostMapping, PutMapping, RequestMapping, ResponseEntity (+19 more)

### Community 1 - "Menu"
Cohesion: 0.06
Nodes (14): DeleteMapping, GetMapping, PostMapping, PutMapping, RequestMapping, ResponseEntity, RestController, MenuController (+6 more)

### Community 2 - "Board"
Cohesion: 0.06
Nodes (16): BoardController, DeleteMapping, GetMapping, MultipartFile, PostMapping, PutMapping, RequestMapping, ResponseEntity (+8 more)

### Community 3 - "CategoryItem"
Cohesion: 0.07
Nodes (15): CategoryItemController, DeleteMapping, GetMapping, PatchMapping, PostMapping, PutMapping, RequestMapping, ResponseEntity (+7 more)

### Community 4 - "compilerOptions"
Cohesion: 0.05
Nodes (40): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+32 more)

### Community 5 - "dependencies"
Cohesion: 0.05
Nodes (38): eslint, eslint-config-next, framer-motion, dependencies, framer-motion, lucide-react, next, react (+30 more)

### Community 6 - "TransactionService"
Cohesion: 0.11
Nodes (17): GetMapping, MultipartFile, PostMapping, RequestMapping, ResponseEntity, RestController, TransactionController, Mapper (+9 more)

### Community 7 - "Schedule"
Cohesion: 0.09
Nodes (13): Principal, DeleteMapping, GetMapping, PostMapping, RequestMapping, ResponseEntity, RestController, ScheduleController (+5 more)

### Community 9 - "NoticeMapper"
Cohesion: 0.12
Nodes (6): Mapper, NoticeMapper, MultipartFile, Service, Transactional, NoticeService

### Community 10 - "Holiday"
Cohesion: 0.12
Nodes (13): HolidayController, DeleteMapping, GetMapping, PostMapping, PutMapping, RequestMapping, RestController, HolidayMapper (+5 more)

### Community 11 - "Member"
Cohesion: 0.09
Nodes (4): PutMapping, Mapper, MemberMapper, Member

### Community 12 - "JwtTokenProvider"
Cohesion: 0.12
Nodes (17): Bean, Configuration, EnableWebSecurity, FilterChain, HttpSecurity, OncePerRequestFilter, SecretKey, SecurityFilterChain (+9 more)

### Community 14 - "ChangeLog"
Cohesion: 0.10
Nodes (23): ChangeLogMapper, Mapper, ChangeLog, AllArgsConstructor, Builder, Getter, NoArgsConstructor, Setter (+15 more)

### Community 15 - "Stock"
Cohesion: 0.12
Nodes (16): Mapper, ProductOptionMapper, Mapper, StockMapper, AllArgsConstructor, Builder, Getter, NoArgsConstructor (+8 more)

### Community 16 - "ProductUpsertRequest"
Cohesion: 0.13
Nodes (17): AssertTrue, GetMapping, Enums, OptionSaleStatus, ON_SALE, SOLD_OUT, STOP, TaxType (+9 more)

### Community 17 - "AuthController"
Cohesion: 0.15
Nodes (11): AuthController, GetMapping, HttpServletRequest, HttpServletResponse, MultipartFile, PasswordEncoder, PostMapping, RequestMapping (+3 more)

### Community 18 - "NoticeController"
Cohesion: 0.21
Nodes (11): Authentication, DeleteMapping, GetMapping, HttpServletRequest, MultipartFile, PostMapping, PutMapping, RequestMapping (+3 more)

### Community 19 - "AdminProductController"
Cohesion: 0.16
Nodes (12): ActorResolver, Component, HttpServletRequest, AdminProductController, HttpServletRequest, PatchMapping, PostMapping, PutMapping (+4 more)

### Community 21 - "SaleStatus"
Cohesion: 0.15
Nodes (13): Mapper, ProductMapper, SaleStatus, ON_SALE, PENDING, SOLD_OUT, STOP, AllArgsConstructor (+5 more)

### Community 22 - "UpbitService"
Cohesion: 0.21
Nodes (13): JsonIgnoreProperties, ObjectMapper, Slf4j, CoinStatusController, GetMapping, RequestMapping, RequiredArgsConstructor, RestController (+5 more)

### Community 23 - "MemberController"
Cohesion: 0.16
Nodes (6): GetMapping, PasswordEncoder, PostMapping, RequestMapping, RestController, MemberController

### Community 24 - "BulkJob"
Cohesion: 0.19
Nodes (9): BulkJobMapper, Mapper, BulkJob, AllArgsConstructor, Builder, Getter, NoArgsConstructor, Setter (+1 more)

### Community 25 - "BulkJobStatus"
Cohesion: 0.16
Nodes (13): GetMapping, BulkDtos, BulkJobItemResponse, BulkJobResponse, BulkJobItemStatus, ERROR, OK, PENDING (+5 more)

### Community 26 - "useAuthStore"
Cohesion: 0.24
Nodes (9): Holiday, HolidayManagementPage(), Home(), ProfilePage(), ProfilePage(), ProfilePageProps, AuthState, useAuthStore (+1 more)

### Community 27 - "ImageController"
Cohesion: 0.35
Nodes (7): CrossOrigin, ImageController, GetMapping, RequestMapping, Resource, ResponseEntity, RestController

### Community 28 - "ProductService"
Cohesion: 0.29
Nodes (5): Actor, RequiredArgsConstructor, Service, Transactional, ProductService

### Community 29 - "MemberService"
Cohesion: 0.27
Nodes (8): DefaultOAuth2UserService, OAuth2User, OAuth2UserRequest, CustomOAuth2UserService, Override, Service, Service, MemberService

### Community 30 - "Pagination.tsx"
Cohesion: 0.18
Nodes (6): AdminManagementPage(), Member, ROLES, GroupedTrade, TradeHistoryItem, PaginationProps

### Community 32 - "LoginController"
Cohesion: 0.31
Nodes (5): Controller, ResponseBody, GetMapping, PasswordEncoder, LoginController

### Community 33 - "AdminBulkJobController"
Cohesion: 0.25
Nodes (6): AdminBulkJobController, HttpServletRequest, MultipartFile, PostMapping, RequestMapping, RestController

### Community 34 - "BulkJobItem"
Cohesion: 0.24
Nodes (8): BulkJobItemMapper, Mapper, BulkJobItem, AllArgsConstructor, Builder, Getter, NoArgsConstructor, Setter

### Community 35 - ".apply"
Cohesion: 0.25
Nodes (5): BulkJobType, DISPLAY, PRICE, STATUS, STOCK

### Community 37 - "DashboardLayout.tsx"
Cohesion: 0.29
Nodes (8): Category, DashboardLayout(), getIcon(), MenuData, NavItem, Tab, TabState, useTabStore

### Community 38 - "BulkJobService"
Cohesion: 0.42
Nodes (4): BulkJobService, Cell, RequiredArgsConstructor, Service

### Community 39 - "transactions/page.tsx"
Cohesion: 0.29
Nodes (4): apiCache, fetchWithCache(), Transaction, TransactionsContent()

### Community 40 - "layout.tsx"
Cohesion: 0.38
Nodes (3): metadata, AuthInitializer(), Providers()

### Community 41 - "ImageExplorer.tsx"
Cohesion: 0.33
Nodes (3): FolderItem, ImageFile, TreeItem

### Community 42 - "notice/page.tsx"
Cohesion: 0.33
Nodes (4): Attachment, Comment, Notice, NoticePage()

### Community 43 - "MenuManagement.tsx"
Cohesion: 0.40
Nodes (3): getIcon(), MenuData, MenuManagement()

### Community 45 - "gallery/page.tsx"
Cohesion: 0.50
Nodes (4): apiCache, Board, fetchWithCache(), GalleryPage()

### Community 46 - "Demo2ApplicationTests.java"
Cohesion: 0.60
Nodes (3): SpringBootTest, Demo2ApplicationTests, Test

### Community 48 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 49 - "coin-status/page.tsx"
Cohesion: 0.67
Nodes (3): CoinStatusPage(), fetchTop5(), TickerData

### Community 50 - "gradlew"
Cohesion: 0.83
Nodes (3): gradlew script, die(), warn()

## Knowledge Gaps
- **108 isolated node(s):** `eslintConfig`, `nextConfig`, `name`, `version`, `private` (+103 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Notice` connect `Notice` to `NoticePageResponse`, `NoticeMapper`, `NoticeComment`, `NoticeController`, `NoticeAttachment`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Why does `paths` connect `compilerOptions` to `AuthController`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Why does `MemberService` connect `MemberService` to `LoginController`, `Member`, `AuthController`, `.deleteMember`, `MemberController`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Member` (e.g. with `.initData()` and `.loadUser()`) actually correct?**
  _`Member` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `Board` (e.g. with `.addBoard()` and `.updateBoard()`) actually correct?**
  _`Board` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `eslintConfig`, `nextConfig`, `name` to the rest of the system?**
  _108 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `TradeHistoryService` be split into smaller, more focused modules?**
  _Cohesion score 0.053613053613053616 - nodes in this community are weakly interconnected._