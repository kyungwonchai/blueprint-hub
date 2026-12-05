import { StorageGuideItem } from '../types';

export const STORAGE_GUIDES_DATA: StorageGuideItem[] = [
  {
    id: 'localstorage-indexeddb',
    name: '클라이언트 로컬 저장소 (LocalStorage / IndexedDB)',
    type: 'Client Local',
    bestFor: '로그인 전 장바구니, 사용자 테마 설정, 오프라인 임시 캐시',
    readSpeed: 'Ultra Fast',
    writeSpeed: 'Ultra Fast',
    scalability: 'Single Node',
    pros: [
      '서버나 DB 구축 없이 브라우저 내장 API로 즉시 0초 만에 사용 가능',
      '네트워크 요청이 없어 오프라인에서도 완벽하게 동작'
    ],
    cons: [
      '다른 기기(모바일↔PC) 간 데이터 동기화 불가',
      '브라우저 캐시 삭제 시 데이터가 소실될 수 있음'
    ],
    aiPromptExample: `"사용자의 다크 테마 선택 상태와 최근 검색어 목록을 브라우저 LocalStorage에 저장하고, 새로고침 시에도 유지되도록 구현해줘."`,
    connectCodeSnippet: `// LocalStorage Helper
const saveItem = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};
const loadItem = (key: string) => {
  const v = localStorage.getItem(key);
  return v ? JSON.parse(v) : null;
};`
  },
  {
    id: 'json-file-storage',
    name: '서버 로컬 JSON 파일 스토리지 (우리가 쓰는 방식)',
    type: 'Embedded DB',
    bestFor: '토이 프로젝트, 중소규모 사내 툴, 블루프린트 스냅샷, 설정 관리',
    readSpeed: 'Ultra Fast',
    writeSpeed: 'Fast',
    scalability: 'Single Node',
    pros: [
      '별도의 DB 서버(PostgreSQL/MySQL) 설치나 도커 컨테이너 필요 없음',
      '파일(boards.json)을 텍스트 에디터나 Git으로 바로 열어보고 백업/수정 가능',
      '서버 리소스(RAM/CPU) 소모가 거의 0%에 수렴'
    ],
    cons: [
      '초당 수천 건 이상의 동시 쓰기(Concurrent Write) 발생 시 락(Lock) 이슈 가능성'
    ],
    aiPromptExample: `"Node.js Express에서 별도 DB 없이 storage/data.json 파일에 데이터를 읽고 쓰는 간단하고 안전한 파일 기반 영속화 모듈을 작성해줘."`,
    connectCodeSnippet: `import fs from 'fs';
function saveToFile(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}
function loadFromFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}`
  },
  {
    id: 'sqlite-duckdb',
    name: '임베디드 SQL 데이터베이스 (SQLite / DuckDB)',
    type: 'Embedded DB',
    bestFor: '단일 서버 풀스택 앱, 로컬 데이터 분석, 고성능 OLAP 쿼리',
    readSpeed: 'Ultra Fast',
    writeSpeed: 'Fast',
    scalability: 'Single Node',
    pros: [
      '서버리스 단일 파일 DB이면서도 완전한 SQL 트랜잭션(ACID) 보장',
      'DuckDB의 경우 수백만 행의 분석 쿼리를 인메모리 벡터 연산으로 수 밀리초 만에 처리'
    ],
    cons: [
      '다중 서버 분산 환경(수평 확장 Scale-out)에서는 공유 스토리지 설정 필요'
    ],
    aiPromptExample: `"Better-sqlite3 라이브러리를 사용하여 로컬 sqlite.db 파일에 테이블을 생성하고 빠른 인덱스 검색을 수행하는 레포지토리 코드를 짜줘."`,
    connectCodeSnippet: `import Database from 'better-sqlite3';
const db = new Database('app.db');
db.exec('CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT)');
const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
const user = stmt.get('kw_123');`
  },
  {
    id: 'postgresql-rdbms',
    name: 'PostgreSQL (상용 프로덕션 관계형 RDBMS 표준)',
    type: 'RDBMS',
    bestFor: '결제 시스템, 엔터프라이즈 B2B, 복잡한 비즈니스 로직 및 트랜잭션',
    readSpeed: 'Fast',
    writeSpeed: 'Fast',
    scalability: 'Cloud Scale',
    pros: [
      '전 세계 모든 엔터프라이즈의 표준, 완벽한 안정성과 데이터 무결성',
      'JSONB 지원으로 NoSQL처럼 사용 가능, pgvector 플러그인으로 AI 벡터 검색 지원'
    ],
    cons: [
      'DB 서버 설치, 인덱싱 최적화, 커넥션 풀링(PgBouncer) 등 관리 리소스 필요'
    ],
    aiPromptExample: `"Prisma ORM과 PostgreSQL을 사용하여 1:N 관계의 사용자(User)와 주문(Order) 스키마를 작성하고, 트랜잭션 처리 코드를 작성해줘."`,
    connectCodeSnippet: `// Prisma PostgreSQL Client
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const activeUsers = await prisma.user.findMany({
  where: { status: 'ACTIVE' },
  include: { orders: true }
});`
  },
  {
    id: 'redis-cache',
    name: 'Redis (초고속 인메모리 키-값 스토어 & 캐시)',
    type: 'In-Memory Caching',
    bestFor: '실시간 세션, API 응답 캐싱, 레이트 리미팅, Pub/Sub 실시간 알림',
    readSpeed: 'Ultra Fast',
    writeSpeed: 'Ultra Fast',
    scalability: 'Cloud Scale',
    pros: [
      'RAM 기반으로 서브 밀리초(0.1ms) 미만의 초광속 응답',
      'TTL(만료시간) 기반 캐시 무효화 및 실시간 동시 접속자 수 계산'
    ],
    cons: [
      'RAM 용량에 의존하므로 초대용량 영구 저장용으로는 비용이 높음'
    ],
    aiPromptExample: `"Redis를 사용하여 자주 호출되는 날씨 API 응답을 5분간 캐싱하고, 캐시 미스 시에만 외부 API를 찌르는 캐시 래퍼 함수를 작성해줘."`,
    connectCodeSnippet: `import { createClient } from 'redis';
const redis = createClient();
await redis.connect();
await redis.set('cache_key', JSON.stringify(data), { EX: 300 }); // 300초 만료`
  },
  {
    id: 'vector-db-ai',
    name: 'AI 벡터 데이터베이스 (Pinecone / Chroma / pgvector)',
    type: 'Vector DB (AI)',
    bestFor: 'RAG (검색 증강 생성), 문서 의미론적 유사도 검색, AI 챗봇 기억',
    readSpeed: 'Fast',
    writeSpeed: 'Fast',
    scalability: 'Cloud Scale',
    pros: [
      '단순 키워드 일치가 아닌 문맥과 의미(Semantic)를 파악한 고차원 코사인 유사도 검색',
      'LLM 파이프라인과 연동하여 대규모 엔터프라이즈 코퍼스를 벡터 검색하는 RAG 인프라'
    ],
    cons: [
      '임베딩 모델(OpenAI text-embedding-3 등)을 거쳐 벡터 변환하는 파이프라인 필요'
    ],
    aiPromptExample: `"ChromaDB와 LangChain을 활용하여 PDF 문서를 청크로 쪼개고 임베딩하여 유사한 문맥을 상위 3개 찾아오는 RAG 질의응답 코드를 작성해줘."`,
    connectCodeSnippet: `// Chroma Vector Search
import { ChromaClient } from 'chromadb';
const client = new ChromaClient();
const collection = await client.getOrCreateCollection({ name: "docs" });
const results = await collection.query({
  queryEmbeddings: [queryVector],
  nResults: 3
});`
  },
  {
    id: 'local-first-electric-zero',
    name: 'Local-First 동기화 엔진 (ElectricSQL / Zero / Yjs CRDT)',
    type: 'Local-First Sync',
    bestFor: '0ms 즉각 반응 협업 화이트보드, 오프라인 우선 SaaS, Linear/Figma급 UX',
    readSpeed: 'Ultra Fast',
    writeSpeed: 'Ultra Fast',
    scalability: 'Cloud Scale',
    pros: [
      '모든 읽기/쓰기가 브라우저 로컬 DB에서 0.1ms로 즉시 반영되어 로딩 스피너가 사라짐',
      '오프라인 편집 후 온라인 복귀 시 Postgres와 자동 양방향 동기화 및 CRDT 충돌 자동 병합',
      '멀티 유저 실시간 커서·동시 편집 기능을 별도 WebSocket 상태 머신 없이 구현'
    ],
    cons: [
      '권한 필터링(Shape/Sync Rule) 및 부분 복제 스키마 설계에 초기 학습 필요'
    ],
    aiPromptExample: `"Yjs CRDT 또는 ElectricSQL 로컬-퍼스트 패턴을 적용해 오프라인에서도 즉시 저장되고 다중 기기 간 실시간 동기화되는 캔버스 상태 스토어를 구현해줘."`,
    connectCodeSnippet: `// ElectricSQL Shape Stream Sync (Postgres -> Client)
import { useShape } from '@electric-sql/react';
const { data: boards } = useShape({
  url: 'https://sync.example.com/v1/shape',
  params: { table: 'boards' },
});`
  },
  {
    id: 'turso-libsql-d1-edge',
    name: 'Edge 분산 SQLite (Turso libSQL / Cloudflare D1)',
    type: 'Edge Distributed',
    bestFor: '글로벌 초저지연 멀티리전 앱, 서버리스 풀스택, 멀티테넌트 DB-per-User',
    readSpeed: 'Ultra Fast',
    writeSpeed: 'Fast',
    scalability: 'Cloud Scale',
    pros: [
      '사용자별 독립 SQLite DB를 수천 개 생성해도 비용이 거의 0원에 가까운 극강의 멀티테넌시',
      'Embedded Replicas 기능으로 앱 서버 로컬 디스크에서 0ms 읽기 + 원격 Primary 자동 쓰기 동기화',
      'Drizzle ORM과 완벽 결합되어 SQLite 문법 그대로 글로벌 엣지 배포'
    ],
    cons: [
      '초대규모 분산 쓰기 트랜잭션은 리전 간 쓰기 포워딩 지연 고려 필요'
    ],
    aiPromptExample: `"Turso libSQL 클라이언트와 Drizzle ORM을 연결해 로컬 임베디드 레플리카로 초고속 조회하고 원격 DB와 동기화하는 TypeScript 저장소 레이어를 짜줘."`,
    connectCodeSnippet: `// Turso libSQL + Embedded Replica
import { createClient } from '@libsql/client';
const db = createClient({
  url: 'file:local-replica.db',
  syncUrl: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});
await db.sync();`
  },
  {
    id: 'opfs-sqlite-duckdb-wasm',
    name: 'OPFS (Origin Private File System) + SQLite/DuckDB-Wasm',
    type: 'Client Local',
    bestFor: '대용량 로컬 AI 모델 캐시, 수백만 행 브라우저 분석, 로컬 비디오/데이터 에디터',
    readSpeed: 'Ultra Fast',
    writeSpeed: 'Ultra Fast',
    scalability: 'Single Node',
    pros: [
      '기존 IndexedDB 대비 최대 10배 빠른 네이티브 파일시스템 수준의 랜덤 읽기/쓰기 I/O',
      '수 GB 크기의 WebLLM 가중치, Parquet 데이터셋, SQLite WAL 파일을 브라우저 안에 안전하게 영속화',
      '서버 스토리지 비용 0원으로 데스크톱 앱급 대용량 로컬 작업 환경 구현'
    ],
    cons: [
      '고속 동기 액세스 핸들(createSyncAccessHandle)은 Web Worker 스레드 내부에서 실행해야 함'
    ],
    aiPromptExample: `"Web Worker 안에서 브라우저 OPFS(navigator.storage.getDirectory)를 사용해 대용량 JSON/바이너리 프로젝트 스냅샷을 초고속 저장·복원하는 유틸리티를 작성해줘."`,
    connectCodeSnippet: `// Browser Native OPFS High-Speed Storage
const root = await navigator.storage.getDirectory();
const fileHandle = await root.getFileHandle('blueprint-cache.bin', { create: true });
const writable = await fileHandle.createWritable();
await writable.write(new TextEncoder().encode(JSON.stringify(payload)));
await writable.close();`
  },
  {
    id: 'qdrant-hybrid-vector',
    name: 'Qdrant + Hybrid Search (Dense Vector + BM25 Sparse)',
    type: 'Vector DB (AI)',
    bestFor: '고정밀 엔터프라이즈 RAG, 코드베이스 검색, 멀티모달(이미지+텍스트) AI 검색',
    readSpeed: 'Ultra Fast',
    writeSpeed: 'Fast',
    scalability: 'Cloud Scale',
    pros: [
      'Rust 기반으로 메모리 효율이 극강이며 Binary Quantization으로 RAM 사용량 최대 32배 절감',
      '의미 벡터(Dense) + 정확한 고유명사 키워드(BM25 Sparse)를 RRF로 결합한 2026 하이브리드 RAG 표준',
      '메타데이터 페이로드 필터링과 HNSW 그래프 탐색이 밀리초 단위로 동시 처리'
    ],
    cons: [
      '최적의 검색 품질을 위해 청킹 전략과 리랭커(Reranker) 파이프라인 튜닝 필요'
    ],
    aiPromptExample: `"Qdrant 클라이언트로 Dense 임베딩과 BM25 키워드를 RRF 융합하는 2026 하이브리드 RAG 검색 엔드포인트를 TypeScript로 작성해줘."`,
    connectCodeSnippet: `// Qdrant Hybrid Vector + Payload Filter Search
import { QdrantClient } from '@qdrant/js-client-rest';
const qdrant = new QdrantClient({ url: 'http://localhost:6333' });
const hits = await qdrant.search('blueprints', {
  vector: queryEmbedding,
  filter: { must: [{ key: 'era', match: { value: '2026' } }] },
  limit: 5,
});`
  }
];
