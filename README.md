# Angular NgZone Demo: HttpClient vs Fetch

這是一個完整的全端範例專案，用於演示 Angular 中使用不同 HTTP 請求方式（HttpClient vs 原生 fetch）對 NgZone 與畫面更新的影響。

## 專案結構

```
.
├── backend/           # Spring Boot 後端 API
├── frontend/          # Angular 前端應用
└── README.md
```

## 技術棧

### 後端
- **Spring Boot 3.2.0**
- **Spring Data JPA**
- **H2 in-memory Database**
- **Java 17+**
- **Maven**

### 前端
- **Angular 17**
- **TypeScript**
- **RxJS**
- **HttpClient / Fetch API**

## 功能說明

這個專案展示了 Angular 中三種不同的 HTTP 請求方式：

1. **HttpClient** - Angular 內建的 HTTP 客戶端（在 NgZone 內執行）
2. **Fetch (RAW)** - 原生 fetch API（在 NgZone 外執行，會導致畫面不更新）
3. **Fetch (FIXED)** - 使用 `NgZone.run()` 修正的 fetch（正確觸發變更偵測）

## 快速開始

### 1. 啟動後端 (Spring Boot)

後端 API 會在 port **8080** 運行：

```bash
cd backend
mvn spring-boot:run
```

成功啟動後，你會看到：
```
===================================
Sample employee data loaded successfully!
Total employees: 5
===================================
```

**API endpoint:** `http://localhost:8080/api/employees`

### 2. 啟動前端 (Angular)

前端應用會在 port **5000** 運行：

```bash
cd frontend
npm install  # 第一次需要安裝依賴
npm start
```

成功啟動後，開啟瀏覽器訪問：`http://localhost:5000`

## Demo 操作步驟

### 重現 NgZone 問題

1. **開啟瀏覽器開發者工具（F12）** - 切換到 Console 頁面

2. **首次載入頁面**
   - 頁面會自動執行 `ngOnInit()`，使用 `Fetch (RAW)` 方法載入資料
   - 在 Console 中，你會看到資料已經成功取得：
     ```
     === ngOnInit called ===
     Initial page load will use Fetch RAW (NgZone issue demo)
     
     === Loading with Fetch RAW ===
     [FetchRaw] Data received, but callback is outside NgZone
     Fetch RAW data received: (5) [{...}, {...}, ...]
     employees array updated: 5 items
     ⚠️ BUT view will NOT update until you click a button (NgZone issue)!
     ```
   - **重點**：資料已經回來了，component 的 `employees` 陣列也被更新了
   - **但是畫面上的表格仍然是空的！** 會顯示「目前沒有資料」
   - 頁面上會顯示：`Current employees length: 0` （但實際上陣列已有 5 筆資料）

3. **觸發變更偵測**
   - 點擊頁面上的**任何一個按鈕**（例如 "Load with HttpClient" 或 "Test Button"）
   - 神奇的事情發生了：**表格突然出現並顯示所有 5 筆員工資料**！
   - 這就是 NgZone 問題的核心：fetch callback 在 Zone 外執行，沒有觸發 Angular 的變更偵測

### 測試三種不同的載入方式

#### 方式一：Load with HttpClient ✓

```typescript
// 使用 Angular HttpClient
this.http.get<Employee[]>('/api/employees')
```

- **現象**：點擊後資料立即顯示在表格中
- **原因**：HttpClient 自動在 NgZone 內執行，會正常觸發變更偵測
- **Console log**：
  ```
  === Loading with HttpClient ===
  HttpClient data received: [...]
  HttpClient runs inside NgZone, view will update automatically
  ```

#### 方式二：Load with Fetch (RAW) ⚠️

```typescript
// 原生 fetch，沒有處理 NgZone
fetch('/api/employees')
  .then(res => res.json())
  .then(data => {
    subscriber.next(data);  // 這裡在 NgZone 外！
  })
```

- **現象**：點擊後資料有載入（console 可見），但表格**不會更新**
- **原因**：fetch callback 在 NgZone 外執行，Angular 不知道需要更新畫面
- **解決**：點擊任何其他按鈕（觸發 Angular 事件）後，表格才會顯示資料
- **Console log**：
  ```
  === Loading with Fetch RAW ===
  [FetchRaw] Data received, but callback is outside NgZone
  Fetch RAW data received: [...]
  ⚠️ BUT view will NOT update until you click a button (NgZone issue)!
  ```

#### 方式三：Load with Fetch (FIXED) ✓

```typescript
// 使用 NgZone.run() 修正的 fetch
fetch('/api/employees')
  .then(res => res.json())
  .then(data => {
    this.ngZone.run(() => {  // 手動進入 NgZone
      subscriber.next(data);
      subscriber.complete();
    });
  })
```

- **現象**：點擊後資料立即正確顯示
- **原因**：使用 `NgZone.run()` 確保 callback 在 NgZone 內執行
- **Console log**：
  ```
  === Loading with Fetch FIXED ===
  [FetchFixed] Data received and running inside NgZone
  Fetch FIXED data received: [...]
  NgZone.run() ensures change detection runs, view will update
  ```

## 核心概念說明

### 什麼是 NgZone？

NgZone 是 Angular 用來偵測應用程式狀態變化的機制。它基於 Zone.js 函式庫，可以攔截瀏覽器的非同步操作（例如：click 事件、setTimeout、Promise 等）。

### 為什麼需要 NgZone？

Angular 需要知道**何時**執行變更偵測（Change Detection），以更新 DOM。NgZone 就是用來追蹤非同步操作，並在適當時機觸發變更偵測。

### HttpClient vs Fetch 的差異

| 特性 | HttpClient | 原生 Fetch |
|------|-----------|-----------|
| NgZone 整合 | ✓ 自動在 NgZone 內 | ✗ 在 NgZone 外執行 |
| 變更偵測 | ✓ 自動觸發 | ✗ 需手動處理 |
| Angular 友善 | ✓ 是 | ✗ 否 |
| Observable | ✓ 原生支援 | ✗ 需手動包裝 |

### 解決方案

如果你必須使用原生 fetch（或其他不在 NgZone 內的操作），有兩種解決方式：

1. **使用 NgZone.run()**
   ```typescript
   this.ngZone.run(() => {
     // 你的更新邏輯
   });
   ```

2. **使用 ChangeDetectorRef.detectChanges()**
   ```typescript
   this.cdr.detectChanges();
   ```

## 專案檔案說明

### 後端檔案

- `NgZoneDemoApplication.java` - Spring Boot 主程式，包含資料初始化
- `Employee.java` - JPA Entity
- `EmployeeRepository.java` - JPA Repository
- `EmployeeController.java` - REST API Controller

### 前端檔案

- `employee.model.ts` - Employee 型別定義
- `employee.service.ts` - 包含三種不同的 HTTP 請求方法
- `employee-list.component.ts` - 主要 Component 邏輯
- `employee-list.component.html` - UI 模板
- `employee-list.component.css` - 樣式

## 測試資料

後端會自動載入 5 筆員工資料：

| ID | 姓名 | 薪資 | 生日 |
|----|------|------|------|
| 1 | Alice | 50000 | 1990-01-01 |
| 2 | Bob | 60000 | 1988-05-15 |
| 3 | Charlie | 55000 | 1992-09-30 |
| 4 | Diana | 52000 | 1995-03-20 |
| 5 | Eve | 58000 | 1991-11-08 |

## 常見問題

### Q: 為什麼第一次載入頁面看不到資料？

A: 這是刻意設計的！頁面初次載入使用 `Fetch (RAW)` 方法，用來示範 NgZone 問題。資料其實已經載入（可查看 console），但因為沒有觸發變更偵測，所以畫面不會更新。

### Q: 如何讓第一次載入就正常顯示資料？

A: 修改 `employee-list.component.ts` 中的 `ngOnInit()` 方法：

```typescript
ngOnInit(): void {
  // 改用 HttpClient 或 Fetch (FIXED) 版本
  this.loadDataWithHttpClient();
  // 或
  this.loadDataWithFetchFixed();
}
```

### Q: 實際專案中應該用哪個？

A: **強烈建議使用 Angular HttpClient**。它完全整合 Angular 生態系統，自動處理 NgZone、支援 Observable、提供攔截器等功能。只有在特殊情況下（例如需要使用 fetch 的特定功能）才考慮使用原生 fetch，並記得用 `NgZone.run()` 包裝。

## 學習重點

通過這個 Demo，你應該理解：

1. ✅ Angular 的 Zone.js 和變更偵測機制
2. ✅ HttpClient 和原生 fetch 的差異
3. ✅ 為什麼有時候資料載入了但畫面不更新
4. ✅ 如何使用 `NgZone.run()` 解決 NgZone 外的非同步操作
5. ✅ Console logging 對於除錯的重要性

## 授權

MIT License
