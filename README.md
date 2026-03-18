# Transactions Demo

Ung dung full-stack de xac thuc voi BankHub va hien thi danh sach giao dich.

## Tong quan

Du an gom 2 phan:
- Backend: Express + MongoDB, quan ly session, exchange token, lay giao dich, logout.
- Frontend: React + Vite + Tailwind, giao dien dang nhap va xem giao dich.

## Kien truc

- Frontend chay tai cang 5173.
- Backend chay tai cang 3000.
- Frontend goi API qua duong dan /api.
- Vite proxy chuyen /api sang http://localhost:3000.
- Backend luu access token theo session trong MongoDB (collection access_tokens).

## Cau truc thu muc

- backend: API server va ket noi MongoDB.
- frontend: ung dung React.
- package.json (root): script chay dong thoi backend + frontend.

## Yeu cau moi truong

- Node.js 18+ (khuyen nghi Node.js 20+)
- npm
- MongoDB local hoac remote

## Cai dat

1. Cai dependencies cho root:

   npm install

2. Cai dependencies cho backend va frontend (neu can):

   npm install --prefix backend
   npm install --prefix frontend

## Cau hinh backend

1. Tao file backend/.env tu backend/.env.example
2. Dien gia tri cac bien:

- PORT=3000
- CLIENT_ID=... (BankHub client id)
- SECRET_KEY=... (BankHub secret key)
- MONGODB_URI=mongodb://127.0.0.1:27017
- MONGODB_DB_NAME=transactions_demo
- SESSION_MAX_AGE_MS=360000000

Luu y: ACCESS_TOKEN co trong .env.example nhung luong hien tai lay token dong qua exchange token, khong can khai bao co dinh de app hoat dong.

## Chay du an

### Cach 1: Chay ca backend va frontend

Tai thu muc goc:

npm run dev

### Cach 2: Chay rieng tung phan

Backend:

npm run dev:backend

Frontend:

npm run dev:frontend

## Build frontend

Tai thu muc goc:

npm run build

## API chinh

Base URL backend: http://localhost:3000/api

- POST /casso/session
  - Tao hoac tai su dung session, set cookie cassoSessionId.

- POST /casso/grant-token
  - Lay grant token tu BankHub.

- POST /casso/exchange-token
  - Body: { publicToken }
  - Exchange public token thanh access token va luu vao MongoDB.

- GET /casso?fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD
  - Lay giao dich bang access token dang active cua session.

- POST /casso/logout
  - Tim access token theo session.
  - Goi API remove token tren BankHub.
  - Xoa token record trong MongoDB theo session.
  - Clear cookie session.

## Luong hoat dong

1. Frontend goi /casso/session de tao session.
2. Frontend lay grant token va redirect sang BankHub.
3. Sau khi quay lai voi publicToken, frontend goi /casso/exchange-token.
4. Frontend goi /casso de lay va hien thi giao dich.
5. Logout goi /casso/logout de remove token va ket thuc session.

## Xu ly loi thuong gap

- Loi ket noi MongoDB:
  - Kiem tra MONGODB_URI va MongoDB service dang chay.

- Loi 401 khi lay giao dich:
  - Session het han hoac chua exchange token.
  - Dang nhap lai de cap token moi.

- Frontend khong goi duoc backend:
  - Kiem tra backend dang chay cang 3000.
  - Kiem tra proxy trong frontend/vite.config.js.

## Scripts nhanh

Root:
- npm run dev
- npm run dev:backend
- npm run dev:frontend
- npm run build

Backend:
- npm run dev
- npm run start

Frontend:
- npm run dev
- npm run build
- npm run preview
- npm run lint
