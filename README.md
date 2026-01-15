# Simple Chat Application

## Backend

- Prerequisites: Node.js, MongoDB Atlas (or any MongoDB instance)
- In `backend/.env` set:

  `DATABASE_URL="mongodb+srv://USER:PASSWORD@cluster-host/database?options"`

  Use the connection string from MongoDB Atlas. It must start with
  `mongodb://` or `mongodb+srv://`.

- From `backend` install dependencies and seed:

  - `npm install`
  - `npm run seed` (optional, seeding also runs automatically on server start)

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

- Messages are stored in the `messages` collection
- Read events are stored in the `messagereads` collection
- A message is unread for a user when:
  - It belongs to the conversation
  - It was sent by the other user
  - No document exists in `messagereads` for that user and message
- Opening a conversation uses a MongoDB transaction that:
  - Loads all messages in chronological order
  - Finds unread messages for the user
  - Inserts `messagereads` documents with the current UTC time
  - Recomputes the unread count directly from the database

## API List

Base URL: `http://localhost:4000/api`

- `GET /conversations?userId={userId}`
  - Returns all conversations for the user with unread counts
- `GET /conversations/{id}/messages?userId={userId}`
  - Marks unread messages as read in a transaction
  - Returns messages in chronological order and the updated unread count
- `POST /messages`
  - Body: `{ "conversationId": string, "senderId": number, "content": string }`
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

Send a message from Alice in a given conversation:

```bash
curl -X POST "http://localhost:4000/api/messages" \
  -H "Content-Type: application/json" \
  -d '{"conversationId":"<conversationId>","senderId":1,"content":"Hello from curl"}'
```
