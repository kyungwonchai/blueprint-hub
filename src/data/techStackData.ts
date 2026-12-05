import { TechStackItem } from '../types';

export const TECH_STACKS_DATA: TechStackItem[] = [
  {
    id: 'react-19-tailwind',
    name: 'React 19 + Tailwind CSS v4 + Vite',
    category: 'Frontend',
    yearTrend: '2026 메인스트림 표준 (SPA/대시보드 1위)',
    tagline: '가장 빠른 HMR, 컴포넌트 생태계의 절대 강자, AI 코드 생성 0% 오차',
    badge: 'Standard SPA',
    pros: [
      '모든 AI 모델(Claude, GPT-4o, Gemini)이 100% 완벽한 무에러 코드를 출력함',
      'Tailwind CSS v4의 제로 런타임 초고속 CSS 빌드',
      'Vite 기반 서브 밀리초 Hot Module Replacement'
    ],
    cons: [
      '초기 번들 다운로드가 필요한 클라이언트 렌더링(CSR) 구조',
      '대규모 SEO(검색엔진 최적화)가 필요한 공개 블로그에는 부적합'
    ],
    bundleSize: '~48 KB (Gzipped)',
    performanceScore: 96,
    aiEaseScore: 99,
    whenToUse: '사내 어드민, 실시간 관제 대시보드, 빠른 인터랙티브 SaaS 웹앱, 프로토타입 제작 시 무조건 1순위.',
    sampleCode: `// React 19 Action & State Hooks
import React, { useState, useTransition } from 'react';

export default function DashboardCounter() {
  const [count, setCount] = useState(0);
  const [isPending, startTransition] = useTransition();

  const handleOptimisticUpdate = () => {
    startTransition(async () => {
      setCount((c) => c + 1);
      await fetch('/api/analytics/ping', { method: 'POST' });
    });
  };

  return (
    <button 
      onClick={handleOptimisticUpdate}
      className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-bold shadow-lg transition-all"
    >
      {isPending ? '동기화 중...' : \`클릭 수: \${count}\`}
    </button>
  );
}`,
    aiDirectiveTemplate: `"React 19와 Tailwind CSS v4, Lucide React 아이콘을 사용하여 단일 페이지(SPA) 대시보드를 만들어줘. 상태 관리는 React 내장 useState/useTransition을 쓰고 글래스모피즘 다크 룩으로 디자인해줘."`
  },
  {
    id: 'nextjs-15-app-router',
    name: 'Next.js 15 (App Router + Server Actions)',
    category: 'Rendering Strategy',
    yearTrend: '2026 풀스택 웹 & B2C 상용 서비스 1위',
    tagline: 'SSR/SSG/스트리밍 하이브리드 렌더링, 서버 액션 기반 제로 API 보일러플레이트',
    badge: 'Fullstack SSR',
    pros: [
      '완벽한 검색엔진 최적화(SEO) 및 소셜 공유 메타 태그 렌더링',
      '서버 컴포넌트(RSC)로 클라이언트 JS 번들 대폭 절감',
      'Server Actions로 백엔드 API 라우트 없이 직접 DB 쿼리 가능'
    ],
    cons: [
      'App Router의 캐싱 규칙과 서버/클라이언트 경계선(use client) 러닝커브',
      'AI가 간혹 이전 Pages Router 문법과 혼동할 수 있음'
    ],
    bundleSize: '~85 KB (SSR 스트리밍)',
    performanceScore: 94,
    aiEaseScore: 88,
    whenToUse: '검색 노출이 필수인 랜딩 페이지, B2C 이커머스, 사용자 인증이 결합된 대형 상용 서비스.',
    sampleCode: `// Next.js 15 Server Component + Server Action
import { revalidatePath } from 'next/cache';

async function updateStatus(formData: FormData) {
  'use server';
  const newStatus = formData.get('status');
  // 직접 DB 업데이트 수행
  revalidatePath('/dashboard');
}

export default async function ServerDashboard() {
  const data = await fetch('https://api.example.com/stats', { cache: 'no-store' }).then(r => r.json());

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl">
      <h2 className="text-xl font-bold">서버 사이드 렌더링 대시보드: {data.value}</h2>
      <form action={updateStatus}>
        <input name="status" defaultValue="Active" className="bg-slate-800 p-2 rounded" />
        <button type="submit" className="ml-2 px-4 py-2 bg-indigo-600 rounded">저장</button>
      </form>
    </div>
  );
}`,
    aiDirectiveTemplate: `"Next.js 15 App Router와 TypeScript를 사용해줘. 서버 컴포넌트와 Server Actions를 적극 활용하고 'use client'는 인터랙션이 필요한 UI에만 한정해서 작성해줘."`
  },
  {
    id: 'svelte-5-runes',
    name: 'Svelte 5 (Runes 반응형 엔진)',
    category: 'Frontend',
    yearTrend: '2026 초경량 하이엔드 런타임 혁신',
    tagline: '가상 돔(Virtual DOM) 없는 네이티브 DOM 변이, 극강의 런타임 속도',
    badge: 'Zero-VDOM',
    pros: [
      '가상 돔 연산이 없어 브라우저 메모리 점유율과 CPU 소비가 가장 낮음',
      '새로운 Runes ($state, $derived) 문법으로 선언적이고 직관적인 코드',
      '번들 크기가 매우 작아 저사양 기기나 임베디드 웹에서 발열 0%'
    ],
    cons: [
      'React 대비 거대한 서드파티 UI 컴포넌트 라이브러리 풀이 상대적으로 적음'
    ],
    bundleSize: '~16 KB (초경량)',
    performanceScore: 99,
    aiEaseScore: 86,
    whenToUse: '극도로 빠른 렌더링 응답 속도가 필요한 트레이딩 차트 뷰어, 임베디드 디스플레이, 배터리 효율 극대화 앱.',
    sampleCode: `<!-- Svelte 5 Runes Example -->
<script lang="ts">
  let count = $state(0);
  let doubled = $derived(count * 2);

  function increment() {
    count += 1;
  }
</script>

<div class="card bg-slate-900 p-6 rounded-2xl text-white">
  <h3>Svelte 5 Runes 카운터: {count}</h3>
  <p>2배 값: {doubled}</p>
  <button onclick={increment} class="px-4 py-2 bg-fuchsia-600 rounded-xl">
    +1 증가
  </button>
</div>`,
    aiDirectiveTemplate: `"Svelte 5 최신 Runes 문법($state, $derived, $effect)을 사용하여 초경량 반응형 컴포넌트를 작성해줘."`
  },
  {
    id: 'threejs-webgpu-glsl',
    name: 'Three.js + WebGPU / GLSL Shaders',
    category: 'Graphics & 3D',
    yearTrend: '2026 3D 인터랙티브 & 피지컬 웹 표준',
    tagline: '브라우저에서 GPU 하드웨어 가속 레이트레이싱, 입체 아나몰픽, 5천 대 파티클 연산',
    badge: 'WebGPU Hardware Accel',
    pros: [
      '네이티브 그래픽 카드 셰이더(Fragment/Vertex) 파워를 브라우저에서 60FPS로 온전히 활용',
      '영화급 물리 반사(PBR), 굴절 렌즈, 유체 역학 파티클을 3차원 공간에 구현',
      'Three.js의 방대한 3D 지오메트리, 카메라 컨트롤, 조명 생태계'
    ],
    cons: [
      '일반 웹 개발자에게는 3차원 벡터 선형대수 및 행렬 변환 러닝커브가 존재함'
    ],
    bundleSize: '~120 KB (WebGL 엔진)',
    performanceScore: 98,
    aiEaseScore: 92,
    whenToUse: '3D 제품 360 쇼룸, 스마트 팩토리 디지털 트윈, 공간 군집 드론쇼, 실시간 물리 시뮬레이션.',
    sampleCode: `// Three.js + WebGL 3D Mesh Animation
import * as THREE from 'three';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(400, 300);

const geometry = new THREE.TorusKnotGeometry(10, 3, 100, 16);
const material = new THREE.MeshPhysicalMaterial({
  color: 0x8b5cf6,
  metalness: 0.9,
  roughness: 0.1,
  clearcoat: 1.0
});
const torus = new THREE.Mesh(geometry, material);
scene.add(torus);

camera.position.z = 30;

function animate() {
  requestAnimationFrame(animate);
  torus.rotation.x += 0.01;
  torus.rotation.y += 0.02;
  renderer.render(scene, camera);
}
animate();`,
    aiDirectiveTemplate: `"Three.js와 WebGL을 사용하여, 사용자의 마우스 회전에 반응하고 물리적 반사광(MeshPhysicalMaterial)이 빛나는 3D 인터랙티브 씬을 구현해줘."`
  },
  {
    id: 'fastapi-uvicorn-python',
    name: 'FastAPI + Uvicorn (Python 비동기 백엔드)',
    category: 'Backend',
    yearTrend: '2026 AI / ML / 데이터 분석 백엔드 표준 1위',
    tagline: 'Pydantic v2 초고속 타입 검증, OpenAPI Swagger 자동 문서화, 비동기 AsyncIO',
    badge: 'AI-Native Backend',
    pros: [
      'Python AI/데이터 라이브러리(PyTorch, NumPy, Pandas, LangChain)와 100% 직통 연동',
      '자동 생성되는 대화형 Swagger API 문서 (/docs)',
      'Rust 기반 Pydantic v2 파싱으로 Node.js 못지않은 고성능 처리'
    ],
    cons: [
      '단순 CRUD 웹사이트인 경우 Node.js 대비 추가적인 파이썬 런타임/가상환경 필요'
    ],
    bundleSize: 'N/A (Backend Engine)',
    performanceScore: 92,
    aiEaseScore: 98,
    whenToUse: 'AI LLM 에이전트 연동, 머신러닝 모델 서빙, 데이터 파이프라인 백엔드.',
    sampleCode: `# FastAPI Python 3.12 Backend
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="AI Blueprint API", version="2026.1")

class BlueprintRequest(BaseModel):
    title: str
    components: list[str]

@app.post("/api/generate")
async def generate_blueprint(req: BlueprintRequest):
    return {"status": "success", "id": "bp_2026_fast", "title": req.title}`,
    aiDirectiveTemplate: `"FastAPI와 Python 3.12, Pydantic v2를 사용해서 비동기(async def) REST API 백엔드를 구현해줘. Swagger docs 연동을 위해 응답 모델과 타입 힌트를 엄격하게 작성해줘."`
  },
  {
    id: 'd3-observable-data-viz',
    name: 'D3.js + Observable Plot (과학/통계 시각화)',
    category: 'Graphics & 3D',
    yearTrend: '2026 데이터 저널리즘 & 비스포크 차트의 절대 기준',
    tagline: '픽셀 단위 100% 제어권, 쌍곡 기하학·코드 다이어그램·위상수학 렌더링',
    badge: 'Pure Data Grammar',
    pros: [
      '상용 차트 툴의 한계를 벗어나 어떤 기하학적·수학적 형태의 시각화도 생성 가능',
      '데이터 기반 SVG/Canvas 바인딩 및 부드러운 전이 애니메이션(Transition)',
      '수학 공식(베지어, 극좌표, 쌍곡기하, 트리맵)과의 완벽한 융합'
    ],
    cons: [
      '기본 차트 설정에 필요한 보일러플레이트와 수학적 스케일 계산 이해 필요'
    ],
    bundleSize: '~70 KB (Modular D3)',
    performanceScore: 95,
    aiEaseScore: 94,
    whenToUse: '공정간 원자재 이동 코드 다이어그램, 릿지라인 조이플롯, 다차원 평행 좌표계 등 독창적 분석 차트 구축 시.',
    sampleCode: `// D3.js SVG Curve Generator
import * as d3 from 'd3';

const data = [10, 25, 45, 80, 120, 95, 60, 30, 10];
const xScale = d3.scaleLinear().domain([0, 8]).range([0, 300]);
const yScale = d3.scaleLinear().domain([0, 120]).range([150, 0]);

const lineGenerator = d3.line<number>()
  .x((_, i) => xScale(i))
  .y(d => yScale(d))
  .curve(d3.curveBasis);

const pathD = lineGenerator(data);
// <path d={pathD} stroke="#8b5cf6" fill="none" />`,
    aiDirectiveTemplate: `"D3.js의 scaleLinear와 d3.line 곡선 생성기를 사용하여, 부드러운 스플라인 곡선과 영역 채우기를 제공하는 데이터 시각화 컴포넌트를 작성해줘."`
  },
  {
    id: 'tauri-2-rust',
    name: 'Tauri 2.0 + Rust (초경량 크로스플랫폼 네이티브 엔진)',
    category: 'Frontend',
    yearTrend: '2026 Electron 대체 1순위 (초소형 15MB 번들, 메모리 30MB)',
    tagline: 'OS 웹뷰 직접 바인딩 + Rust 시스템 보안/성능, 데스크톱/모바일 동시 빌드',
    badge: 'Native Hybrid',
    pros: [
      'Electron 대비 1/10 수준의 극단적으로 작은 설치 파일 및 제로 메모리 누수',
      'Rust 백엔드 IPC 통신으로 OS 시스템 레벨 고속 연산 및 하드웨어 포트 제어',
      '단일 코드베이스로 Windows, macOS, Linux, Android, iOS 멀티타깃 배포'
    ],
    cons: [
      '시스템 레벨 기능 확장을 위해 Rust 언어 지식 및 FFI 바인딩 필요'
    ],
    bundleSize: '~12 MB (Installer)',
    performanceScore: 98,
    aiEaseScore: 91,
    whenToUse: '공장 현장 MES 태블릿, 고성능 데스크톱 트레이딩 클라이언트, 가벼운 사내 툴 배포 시.',
    sampleCode: `// Tauri 2.0 Frontend Command Invocation
import { invoke } from '@tauri-apps/api/core';

async function queryHardwareTelemetry() {
  const telemetry = await invoke('get_cleanroom_telemetry', { lineId: 'LINE-A' });
  console.log('Hardware Response:', telemetry);
}`,
    aiDirectiveTemplate: `"Tauri 2.0과 React 19, TypeScript를 기반으로 가벼운 데스크톱 전용 앱을 설계해줘. Rust 백엔드와 invoke 명령어를 주고받는 타입 안전 IPC 인터페이스를 작성해줘."`
  },
  {
    id: 'duckdb-wasm-arrow',
    name: 'DuckDB-Wasm + Apache Arrow (브라우저 인메모리 OLAP)',
    category: 'Data Visualization',
    yearTrend: '2026 클라이언트 데이터 웨어하우스의 혁명',
    tagline: '서버 왕복 없이 브라우저에서 1,000만 행 SQL 즉시 쿼리 및 분석',
    badge: 'Browser OLAP',
    pros: [
      '브라우저 WebAssembly 상에서 작동하는 풀스펙 벡터화 컬럼형 SQL 엔진',
      'Parquet, CSV, Arrow IPC 파일을 제로 네트워크 지연으로 즉각 분석',
      '서버 비용을 90% 이상 절감하면서 사용자에게 즉각적인 인터랙티브 필터링 경험 제공'
    ],
    cons: [
      '초기 Wasm 바이너리 로딩 시간(~8MB) 및 대용량 데이터 시 클라이언트 메모리 사용량 증가'
    ],
    bundleSize: '~6.8 MB (Wasm Binary)',
    performanceScore: 99,
    aiEaseScore: 89,
    whenToUse: '수백만 건의 불량 로그 전수 분석, 엑셀/Parquet 대용량 파일 즉석 대시보드, 서버 부하 없는 BI 분석.',
    sampleCode: `// DuckDB-Wasm In-Browser SQL Execution
import * as duckdb from '@duckdb/duckdb-wasm';

const conn = await db.connect();
const result = await conn.query(\`
  SELECT line_id, AVG(yield_rate) as avg_yield, COUNT(*) as lot_count
  FROM read_parquet('telemetry_2026.parquet')
  GROUP BY line_id
  ORDER BY avg_yield DESC;
\`);
console.table(result.toArray());`,
    aiDirectiveTemplate: `"DuckDB-Wasm과 Apache Arrow를 사용하여, 수십만 행의 클린룸 센서 데이터를 브라우저 로컬에서 SQL 집계하여 실시간 차트로 렌더링하는 컴포넌트를 작성해줘."`
  },
  {
    id: 'nodejs-express-typescript',
    name: 'Node.js Express / Fastify + TypeScript (실시간 마이크로서비스)',
    category: 'Backend',
    yearTrend: '2026 풀스택 일원화 표준 백엔드',
    tagline: '프론트엔드와 100% 동일한 타입 공유, Zero-Downtime Hot Reload, 경량 REST/WS API',
    badge: 'Microservice Core',
    pros: [
      '프론트엔드와 백엔드 간 TypeScript 인터페이스 공유로 API 스키마 불일치 0%',
      '초경량 메모리 점유 및 수만 개 WebSocket/SSE 실시간 텔레메트리 스트림 동시 브로드캐스트',
      'NPM 생태계의 풍부한 라이브러리와 간결한 Docker 컨테이너 배포'
    ],
    cons: [
      'CPU 집약적 과학/행렬 연산 시 Worker Threads 분리 또는 Rust/Python 모듈 연동 권장'
    ],
    bundleSize: 'N/A (Backend Service)',
    performanceScore: 94,
    aiEaseScore: 99,
    whenToUse: '실시간 관제 대시보드 백엔드, 블루프린트 스냅샷 API, 사내 데이터 동기화 서비스.',
    sampleCode: `// Node.js Express 4.21 TypeScript Router
import express, { Request, Response } from 'express';

const app = express();
app.use(express.json());

app.get('/api/telemetry/live', (req: Request, res: Response) => {
  res.json({
    timestamp: new Date().toISOString(),
    status: 'OPTIMAL',
    activeLines: ['LINE-A', 'LINE-B', 'LINE-C']
  });
});`,
    aiDirectiveTemplate: `"Node.js Express와 TypeScript를 기반으로 REST API 및 SSE 스트림 엔드포인트를 구현해줘. 요청 검증과 오류 처리 미들웨어를 견고하게 구성해줘."`
  },
  {
    id: 'r3f-drei-webgpu-tsl',
    name: 'React Three Fiber v9 + Drei + Three.js TSL (WebGPU)',
    category: 'Graphics & 3D',
    yearTrend: '2026 선언형 3D 웹·디지털 트윈 사실상 표준',
    tagline: 'React 19 JSX로 3D 씬·물리·포스트프로세싱·WebGPU 셰이더(TSL)를 컴포넌트화',
    badge: '3D React Standard',
    pros: [
      'React 상태(State)와 3D 메쉬/카메라/조명을 100% 선언형으로 동기화',
      'Three.js Shading Language(TSL)로 GLSL/WGSL 양쪽을 단일 JS 코드로 컴파일',
      '@react-three/drei의 OrbitControls, Environment, Float, Html HUD로 개발 속도 5배 향상'
    ],
    cons: [
      '대규모 씬에서는 InstancedMesh·LOD·Suspense 경계 최적화를 직접 설계해야 함'
    ],
    bundleSize: '~165 KB (Tree-shaken)',
    performanceScore: 96,
    aiEaseScore: 95,
    whenToUse: '3D 제품 컨피규레이터, 반도체/스마트팩토리 디지털 트윈, 인터랙티브 3D 랜딩 페이지.',
    sampleCode: `// React Three Fiber v9 + Drei Interactive 3D Stage
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Float, MeshTransmissionMaterial } from '@react-three/drei';

export function GlassOrbScene() {
  return (
    <Canvas camera={{ position: [0, 0, 4.5], fov: 45 }}>
      <Environment preset="city" />
      <Float speed={2} rotationIntensity={1.2}>
        <mesh>
          <torusKnotGeometry args={[1, 0.32, 160, 32]} />
          <MeshTransmissionMaterial thickness={0.6} roughness={0.05} ior={1.45} chromaticAberration={0.06} />
        </mesh>
      </Float>
      <OrbitControls enableDamping />
    </Canvas>
  );
}`,
    aiDirectiveTemplate: `"React 19, @react-three/fiber v9, @react-three/drei를 사용해 MeshTransmissionMaterial 광학 굴절 유리 오브젝트와 OrbitControls, HDRI 조명이 포함된 3D 쇼룸 컴포넌트를 작성해줘."`
  },
  {
    id: 'gaussian-splatting-sparkjs',
    name: '3D Gaussian Splatting (Spark.js / PlayCanvas / gsplat)',
    category: 'Graphics & 3D',
    yearTrend: '2026 실사 3D 공간 스캔 & 디지털 트윈 혁명',
    tagline: '폴리곤 모델링 없이 스마트폰 영상으로 실사 3D 공간을 60FPS 브라우저 스트리밍',
    badge: 'Photoreal 3DGS',
    pros: [
      '기존 메쉬/텍스처 제작 대비 수십 배 빠른 실사급 공간 캡처 및 렌더링',
      'WebGPU/WebGL2 정렬 파이프라인으로 유리 반사·식물·복잡한 설비까지 완벽 재현',
      'Three.js 씬과 혼합 배치(Hybrid Mesh + Splat)하여 아바타·HUD 결합 가능'
    ],
    cons: [
      '압축(.spz/.ksplat) 미적용 시 초기 파일 용량이 수십 MB에 달할 수 있음'
    ],
    bundleSize: '~55 KB (Runtime) + .spz asset',
    performanceScore: 97,
    aiEaseScore: 87,
    whenToUse: '공장 현장 실사 디지털 트윈, 부동산/인테리어 3D 가상 투어, 문화유산·제품 3D 스캔.',
    sampleCode: `// Spark.js + Three.js 3D Gaussian Splatting Loader
import * as THREE from 'three';
import { SplatMesh } from '@sparkjsdev/spark';

const splat = new SplatMesh({ url: '/assets/cleanroom-fab.spz' });
splat.position.set(0, 0, 0);
scene.add(splat);`,
    aiDirectiveTemplate: `"Three.js와 Spark.js(또는 @mkkellogg/gaussian-splats-3d)를 연동해 .spz/.splat 가우시안 스플래팅 공간을 로드하고, 카메라 프리셋 이동 버튼과 3D 주석 핀을 표시하는 뷰어를 작성해줘."`
  },
  {
    id: 'webgpu-wgsl-compute',
    name: 'WebGPU + WGSL Compute Shaders (차세대 GPU API)',
    category: 'Graphics & 3D',
    yearTrend: '2026 WebGL을 대체하는 브라우저 네이티브 GPU 표준',
    tagline: '일반 범용 병렬 연산(GPGPU) + 수십만 파티클/물리/AI 텐서 연산을 120FPS로',
    badge: 'Next-Gen GPU',
    pros: [
      'WebGL에는 없던 Compute Shader로 GPU Storage Buffer 직접 병렬 연산 가능',
      '멀티스레드 Command Buffer와 낮은 CPU 드라이버 오버헤드로 Draw Call 병목 해소',
      'Vulkan/Metal/DirectX 12 네이티브 파이프라인에 1:1 직결되는 현대적 그래픽스 API'
    ],
    cons: [
      '구형 디바이스 대비 WebGL2 폴백 전략과 WGSL 셰이더 언어 학습 필요'
    ],
    bundleSize: '0 KB (Browser Native API)',
    performanceScore: 100,
    aiEaseScore: 84,
    whenToUse: '10만 개 이상 대규모 파티클·유체 물리, 브라우저 온디바이스 AI 추론, 초고속 CAD/의료영상 렌더링.',
    sampleCode: `// WebGPU Adapter & WGSL Compute Pipeline Boot
const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
const device = await adapter?.requestDevice();
const module = device.createShaderModule({
  code: \`@compute @workgroup_size(64)
  fn main(@builtin(global_invocation_id) id: vec3<u32>) {
    // Parallel GPU particle / physics kernel
  }\`
});`,
    aiDirectiveTemplate: `"WebGPU WGSL Compute Shader를 사용하여 Storage Buffer 상의 파티클 위치를 GPU 병렬 연산으로 업데이트하고, WebGPU 미지원 환경에서는 WebGL2로 자동 폴백되는 컴포넌트를 작성해줘."`
  },
  {
    id: 'mcp-ai-sdk-agentic',
    name: 'MCP (Model Context Protocol) + Vercel AI SDK v4',
    category: 'AI & Agents',
    yearTrend: '2026 에이전트 도구 연동 & Generative UI 표준',
    tagline: 'LLM과 사내 DB·API·로컬 툴을 표준 프로토콜로 연결하고 UI를 실시간 스트리밍',
    badge: 'Agentic Standard',
    pros: [
      'MCP 서버 1개만 만들면 Claude, Gemini, Antigravity 등 모든 AI 에이전트에서 즉시 재사용',
      'streamUI / useChat으로 단순 텍스트가 아닌 인터랙티브 차트·승인 카드·폼을 실시간 스트리밍',
      'Zod 스키마 기반 타입 안전한 Tool Calling 및 Human-in-the-Loop 승인 워크플로우'
    ],
    cons: [
      '외부 도구 실행 시 권한 스코프(RBAC) 및 프롬프트 인젝션 가드레일 설계 필수'
    ],
    bundleSize: '~34 KB (Client AI Hooks)',
    performanceScore: 95,
    aiEaseScore: 98,
    whenToUse: '사내 업무 자동화 코파일럿, 실시간 DB 질의 AI 대시보드, 멀티 에이전트 오케스트레이션 앱.',
    sampleCode: `// MCP Tool + Vercel AI SDK v4 Streaming Response
import { streamText, tool } from 'ai';
import { z } from 'zod';

const result = streamText({
  model: anthropic('claude-sonnet-4-5'),
  prompt: 'LINE-A 수율 이상 원인을 조회해줘',
  tools: {
    queryYield: tool({
      description: '클린룸 라인별 실시간 수율 조회',
      parameters: z.object({ lineId: z.string() }),
      execute: async ({ lineId }) => ({ lineId, yieldRate: 99.14, cpk: 1.78 }),
    }),
  },
});`,
    aiDirectiveTemplate: `"MCP(Model Context Protocol) 아키텍처와 TypeScript Zod 스키마를 활용해 AI 에이전트가 도구를 호출하고 결과를 인터랙티브 카드로 스트리밍 렌더링하는 Generative UI를 작성해줘."`
  },
  {
    id: 'webllm-transformers-v3',
    name: 'WebLLM + Transformers.js v3 (브라우저 온디바이스 AI)',
    category: 'AI & Agents',
    yearTrend: '2026 제로 API 비용 · 100% 프라이빗 로컬 AI',
    tagline: '서버 전송 0% — 사용자 WebGPU에서 LLM·Whisper 음성·OCR 비전 모델을 직접 실행',
    badge: 'Zero-Cost Local AI',
    pros: [
      'API 과금 0원, 인터넷 단절(오프라인/폐쇄망) 환경에서도 완벽 동작',
      '기밀 문서·개인정보가 단 1바이트도 외부 클라우드로 유출되지 않는 절대 보안',
      'OPFS 캐싱으로 모델 1회 다운로드 후 즉시 50~80 tok/s 스트리밍 추론'
    ],
    cons: [
      '초기 모델 가중치(0.5GB~4GB) 다운로드 시간과 클라이언트 VRAM(4~8GB) 의존'
    ],
    bundleSize: '~90 KB (SDK) + Cached Weights',
    performanceScore: 93,
    aiEaseScore: 91,
    whenToUse: '사내 폐쇄망 기밀 문서 요약, 무료 AI 음성 전사(Whisper), 브라우저 실시간 객체 인식/OCR.',
    sampleCode: `// WebLLM On-Device WebGPU Streaming Chat
import { CreateMLCEngine } from '@mlc-ai/web-llm';

const engine = await CreateMLCEngine('Llama-3.2-3B-Instruct-q4f16_1-MLC');
const chunks = await engine.chat.completions.create({
  messages: [{ role: 'user', content: '이 로그를 한 줄로 요약해줘' }],
  stream: true,
});
for await (const chunk of chunks) {
  console.log(chunk.choices[0]?.delta?.content || '');
}`,
    aiDirectiveTemplate: `"@mlc-ai/web-llm(또는 @huggingface/transformers v3)과 WebGPU를 사용해 모델 로딩 진행률 바와 스트리밍 응답 UI를 갖춘 100% 로컬 프라이빗 AI 툴을 만들어줘."`
  },
  {
    id: 'bun-hono-drizzle',
    name: 'Bun 1.2 + Hono + Drizzle ORM (초고속 Edge 풀스택)',
    category: 'Backend',
    yearTrend: '2026 차세대 TypeScript 초경량 백엔드 1위',
    tagline: 'Node.js 대비 4배 빠른 런타임, 14KB Hono RPC, SQL 직결 Drizzle ORM',
    badge: 'Ultra-Fast Edge',
    pros: [
      'Hono RPC(hc)로 GraphQL/tRPC 없이 프론트-백엔드 완벽한 End-to-End 타입 자동완성',
      'Cloudflare Workers, Bun, Deno, Node.js 어디서나 코드 수정 없이 실행되는 Web Standard API',
      'Drizzle ORM의 제로 오버헤드 SQL 빌더와 네이티브 Bun SQLite/PostgreSQL 드라이버'
    ],
    cons: [
      '레거시 Node 네이티브 C++ 애드온 일부는 호환성 확인 필요'
    ],
    bundleSize: '~14 KB (Hono Core)',
    performanceScore: 99,
    aiEaseScore: 96,
    whenToUse: '초저지연 API 서버, 엣지 배포 SaaS, 빠른 프로토타이핑과 완벽한 TS 타입 안전성이 필요할 때.',
    sampleCode: `// Hono + Zod + End-to-End Typed RPC
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';

const app = new Hono().post(
  '/api/blueprints',
  zValidator('json', z.object({ title: z.string(), theme: z.string() })),
  (c) => {
    const body = c.req.valid('json');
    return c.json({ ok: true, id: crypto.randomUUID(), ...body });
  }
);
export type AppType = typeof app;`,
    aiDirectiveTemplate: `"Bun과 Hono, Zod Validator, Drizzle ORM을 사용하여 프론트엔드 hc 클라이언트로 타입이 완벽히 공유되는 초고속 TypeScript REST/RPC 백엔드를 작성해줘."`
  },
  {
    id: 'motion-v12-view-transitions',
    name: 'Motion v12 + GSAP + Native View Transitions API',
    category: 'Styling',
    yearTrend: '2026 120FPS 스프링 물리 & 네이티브 페이지 전환 표준',
    tagline: '레이아웃 자동 보간(layoutId), 스크롤 연동, CSS linear() 스프링 & 0ms 뷰 트랜지션',
    badge: '120FPS Motion',
    pros: [
      'document.startViewTransition()으로 무거운 라우터 애니메이션 없이 네이티브 앱급 화면 전환',
      'Motion v12의 하이브리드 WAAPI 가속으로 메인 스레드 부하 없는 120Hz OLED 부드러움',
      'CSS Scroll-Driven Animations(animation-timeline: view())로 JS 스크롤 리스너 완전 제거'
    ],
    cons: [
      '과도한 모션 남용 시 접근성 저하 — prefers-reduced-motion 미디어 쿼리 필수 준수'
    ],
    bundleSize: '~18 KB (Motion Mini)',
    performanceScore: 98,
    aiEaseScore: 95,
    whenToUse: '프리미엄 SaaS 대시보드, 인터랙티브 포트폴리오, 네이티브 앱 감성의 모바일 웹앱.',
    sampleCode: `// Native View Transitions + Motion v12 Spring
const switchTab = (nextTab: string) => {
  if ('startViewTransition' in document) {
    (document as any).startViewTransition(() => setTab(nextTab));
  } else {
    setTab(nextTab);
  }
};`,
    aiDirectiveTemplate: `"Motion v12(framer-motion)의 spring 물리와 브라우저 네이티브 View Transitions API, 그리고 prefers-reduced-motion 접근성을 준수하는 120FPS 인터랙티브 UI를 구현해줘."`
  },
  {
    id: 'tailwind-v4-oklch',
    name: 'Tailwind CSS v4 (Oxide Rust 엔진 + OKLCH + Container Queries)',
    category: 'Styling',
    yearTrend: '2026 제로 컨피그 CSS & Wide-Gamut P3 표준',
    tagline: 'tailwind.config.js 없는 CSS-First @theme, 5배 빠른 Rust 빌드, 네이티브 @container',
    badge: 'CSS-First v4',
    pros: [
      'Rust 기반 Oxide 파서로 풀 빌드 5배, 증분 빌드 100배 가속(마이크로초 단위)',
      'OKLCH Wide-Gamut P3 컬러 팔레트 기본 탑재로 OLED(갤럭시북/S24U)에서 압도적 발색',
      '@container 컨테이너 쿼리, @starting-style 진입 애니메이션, 3D transform 유틸리티 기본 내장'
    ],
    cons: [
      'v3 레거시 JS 플러그인 생태계에서 CSS @utility / @theme 방식으로 마이그레이션 필요'
    ],
    bundleSize: '~6–12 KB (Purged CSS)',
    performanceScore: 100,
    aiEaseScore: 99,
    whenToUse: '2026년 모든 신규 React/Next/Svelte/Vite 웹 프로젝트의 기본 스타일링 엔진.',
    sampleCode: `/* Tailwind CSS v4 — Pure CSS @theme & Container Queries */
@import "tailwindcss";
@theme {
  --color-neon-cyan: oklch(0.78 0.16 205);
  --color-obsidian: oklch(0.13 0.02 265);
}
/* Usage: <div className="@container"><div className="@md:grid-cols-2">...</div></div> */`,
    aiDirectiveTemplate: `"Tailwind CSS v4의 CSS-First @theme 토큰, OKLCH 컬러, @container 반응형 쿼리를 사용해 모바일(S24 Ultra)과 와이드 PC(Galaxy Book) 양쪽에서 완벽한 다크 UI를 작성해줘."`
  },
  {
    id: 'tanstack-start-query',
    name: 'TanStack Start / Router + TanStack Query v5',
    category: 'Rendering Strategy',
    yearTrend: '2026 100% 타입 세이프 풀스택 React 대안 1위',
    tagline: 'URL 검색 파라미터까지 완벽한 타입 추론 + 서버 함수(createServerFn) + 최강 캐시 엔진',
    badge: '100% Type-Safe',
    pros: [
      '라우트 경로·Search Params·로더 데이터가 모두 컴파일 타임 100% 타입 추론',
      'Next.js App Router의 복잡한 캐싱 마법 없이 명시적이고 예측 가능한 서버 상태 관리',
      'Vite 기반으로 HMR 속도와 플러그인 생태계가 압도적으로 쾌적함'
    ],
    cons: [
      'Next.js 대비 한국어 레퍼런스 및 기성 템플릿 수가 성장 중인 단계'
    ],
    bundleSize: '~42 KB (Router + Query)',
    performanceScore: 97,
    aiEaseScore: 90,
    whenToUse: '복잡한 필터/URL 상태가 많은 B2B SaaS, 엔터프라이즈 분석 툴, 타입 안정성 최우선 프로젝트.',
    sampleCode: `// TanStack Start Server Function + Typed Route
import { createServerFn } from '@tanstack/react-start';
export const getFabMetrics = createServerFn({ method: 'GET' }).handler(async () => {
  return { yieldRate: 99.2, activeWafers: 4820, updatedAt: Date.now() };
});`,
    aiDirectiveTemplate: `"TanStack Router와 TanStack Query v5를 사용해 URL 검색 파라미터가 Zod로 검증되고 낙관적 업데이트(Optimistic UI)를 지원하는 고성능 데이터 대시보드를 작성해줘."`
  },
  {
    id: 'biome-oxc-playwright-dx',
    name: 'Biome + Oxc + Playwright (Rust 초고속 2026 DX 툴체인)',
    category: 'DX & Tooling',
    yearTrend: '2026 ESLint/Prettier 통합 대체 & AI 자동 검증 표준',
    tagline: 'Rust 단일 바이너리로 30배 빠른 린트/포맷 + Playwright 헤드리스 시각·기능 자동 검증',
    badge: 'Rust DX 30x',
    pros: [
      'ESLint + Prettier 수십 개 플러그인 지옥을 biome.json 파일 1개로 0.1초 만에 끝냄',
      'AI 에이전트가 코드 수정 직후 Playwright로 실제 렌더링·콘솔 에러·모바일 뷰포트를 자동 검증',
      'CI/CD 빌드 파이프라인 시간 70% 이상 단축'
    ],
    cons: [
      '일부 특수 프레임워크 전용 ESLint 커스텀 룰은 점진적 지원 확인 필요'
    ],
    bundleSize: 'Dev Tooling (0 KB Prod)',
    performanceScore: 100,
    aiEaseScore: 97,
    whenToUse: '모든 실무 TypeScript 모노레포 및 AI 에이전트 자율 개발·자동 테스트 파이프라인.',
    sampleCode: `// biome.json — Single Zero-Friction Linter + Formatter
{
  "$schema": "https://biomejs.dev/schemas/2.0.0/schema.json",
  "formatter": { "indentStyle": "space", "indentWidth": 2 },
  "linter": { "enabled": true, "rules": { "recommended": true } }
}`,
    aiDirectiveTemplate: `"Biome 2.0 린터/포매터 설정과 Playwright E2E 테스트 스크립트를 작성해서 PC(2880x1800)와 모바일(412x915) 뷰포트에서 레이아웃 오버플로우와 콘솔 에러가 0건인지 자동 검증해줘."`
  }
];
