# AI Admission Assistant Setup Guide

This project now includes an AI-powered admission assistant with RAG, admin training, chat history, and analytics.

## 1) Install and migrate

```bash
cd d:\KenmarkProject\admission-portal
npm install
npx prisma generate
npx prisma db push
```

## 2) Configure environment

Update `.env` with:

```env
OPENAI_API_KEY="your_key"
OPENAI_CHAT_MODEL="gpt-4o-mini"
OPENAI_EMBEDDING_MODEL="text-embedding-3-small"
```

## 3) Run app

```bash
npm run dev
```

## 4) Admin training flow

1. Login as admin.
2. Open `/dashboard/admin/ai-training`.
3. Add FAQs and documents (fees, eligibility, important dates, hostel, placements, course data).
4. Click **Reindex Knowledge** after major edits.

## 5) Student chatbot flow

1. Login as student.
2. Open student dashboard.
3. Use floating chatbot button.
4. AI answers only from trained data.
5. If info is unavailable, it returns:
   `Please contact the admission office for accurate information.`

## 6) API endpoints

- `POST /api/ai/chat` – streaming AI answer
- `GET /api/ai/conversations` – user chat sessions
- `GET /api/ai/conversations/:id/messages` – chat history
- `GET /api/ai/suggested-questions` – starter prompts
- `GET/POST /api/admin/ai/faqs`
- `PATCH/DELETE /api/admin/ai/faqs/:id`
- `GET/POST /api/admin/ai/documents`
- `PATCH/DELETE /api/admin/ai/documents/:id`
- `POST /api/admin/ai/reindex`
- `GET /api/admin/ai/analytics`

## 7) Security restrictions

- Prompt-injection pattern checks
- Admission-only query filtering
- Fallback response for unknown/unrelated questions
- No admin/internal data disclosure in assistant prompt
- Per-user chat rate limiting

## 8) Architecture summary

- **UI**: `src/components/ai/admission-chat-widget.tsx`
- **RAG**: `src/lib/ai/rag.ts`
- **Embeddings**: `src/lib/ai/embeddings.ts`
- **Prompt & policies**: `src/lib/ai/constants.ts`
- **Streaming model**: `src/lib/ai/chat.ts`
- **Training data**: Prisma models (`AiFaq`, `AiKnowledgeDocument`, `AiEmbeddingChunk`)

## 9) Production notes

- Move vector storage to pgvector/Pinecone/Chroma at larger scale.
- Add background queue for embedding jobs.
- Add observability for latency/token usage.
- Add server-side object storage pipeline for file uploads (PDF/DOC ingestion).
