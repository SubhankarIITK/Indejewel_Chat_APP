# Simple Chat Application

## Backend

- Prerequisites: Node.js, PostgreSQL
- Create a database, for example `chat_app`
- In `backend/.env` set:

  `DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/chat_app?schema=public"`

- From `backend` install and migrate:

  - `npm install`
  - `npx prisma migrate dev --name init`
  - `npm run seed`

- Start the backend:

  - Development: `npm run dev`
  - Production: `npm start`

The backend listens on `http://localhost:4000`.

## Frontend

- From `frontend`:

  - `npm install`
  - `npm run dev`

The frontend runs on `http://localhost:5173`.

## Read / Unread Mechanism

- Messages are stored in `messages`
- Read events are stored in `message_reads`
- A message is unread for a user when:
  - It belongs to the conversation
  - It was sent by the other user
  - No row exists in `message_reads` for that user and message
- Opening a conversation runs a transaction that:
  - Finds all unread messages for the user
  - Inserts rows into `message_reads` with the current UTC time
  - Returns messages in chronological order and the unread count from the database

## API List

Base URL: `http://localhost:4000/api`

- `GET /conversations?userId={userId}`
  - Returns all conversations for the user with unread counts
- `GET /conversations/{id}/messages?userId={userId}`
  - Marks unread messages as read in a transaction
  - Returns messages in chronological order and the updated unread count
- `POST /messages`
  - Body: `{ "conversationId": number, "senderId": number, "content": string }`
  - Creates a new message and marks it as read for the sender

### Curl Examples

List conversations for Alice:

```bash
curl "http://localhost:4000/api/conversations?userId=1"
```

Open a conversation as Alice and mark messages as read:

```bash
curl "http://localhost:4000/api/conversations/1/messages?userId=1"
```

Send a message from Alice in conversation 1:

```bash
curl -X POST "http://localhost:4000/api/messages" \
  -H "Content-Type: application/json" \
  -d '{"conversationId":1,"senderId":1,"content":"Hello from curl"}'
```

