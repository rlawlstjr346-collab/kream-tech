// 기획 노트 — 사용자 확정 4단 원문 그대로. 버튼·링크·아이콘·이모지·가짜 수치 없음.
interface StageCard {
  name: string;
  tags: string;
  description: string;
}

interface NoteSection {
  title: string;
  body: string;
  stages?: StageCard[];
}

const STAGES: StageCard[] = [
  {
    name: '데스크테리어',
    tags: '미니PC · SFF / 커스텀 키보드 / 워크 · 모니터',
    description:
      '거대한 타워 본체 대신 책상 위 조형물로 소비되는 미니PC·SFF 빌드와 커스텀 키보드, 모니터·조명·체어가 어우러지는 가장 본질적인 작업 공간의 기록입니다.',
  },
  {
    name: '오디오',
    tags: '스피커 · 리스닝 / 턴테이블 · 바이닐 / 헤드폰 · 작업',
    description:
      '책상을 벗어나 거실 선반과 협탁의 인상을 결정짓는 스피커·턴테이블 청음 존과 헤드폰·음악 작업 환경을 아우릅니다.',
  },
  {
    name: '카메라',
    tags: '스냅 · 컴팩트 / 미러리스 · 리그',
    description:
      '화소나 연사 성능 이상으로 바디 자체의 만듦새, 스트랩과 파우치 커스텀, 일상 출사 속 기어로서의 매력이 소비를 이끄는 영역입니다.',
  },
  {
    name: 'EDC',
    tags: 'UMPC · 핸드헬드 / 데일리 포켓',
    description:
      '휴대용 게이밍 기어(UMPC·핸드헬드)부터 스마트폰·워치·가방 속 소지품까지, KREAM의 패션·잡화 감도와 포터블 테크가 한 프레임 안에서 만나는 지점입니다.',
  },
];

const SECTIONS: NoteSection[] = [
  {
    title: '01 · 스펙표가 설명하지 못하는 구매의 맥락',
    body: "사람들이 비용을 더 들여서라도 특정 하드웨어를 고르는 이유는 벤치마크 숫자 때문만이 아닙니다. 옷을 살 때 남들의 스타일링을 보며 영감을 얻듯, 테크 기기 역시 흰 배경의 단품 사진이 아니라 누군가의 실제 방과 테이블, 손안에 놓인 비율과 무드를 볼 때 비로소 구매하고 싶은 맥락이 생깁니다. 스펙과 가격 비교가 해결해 주지 못하는 '취향의 영역'을 실사용 셋업 아카이브가 채워줍니다.",
  },
  {
    title: '02 · 테크가 취향으로 소비되는 네 가지 무대',
    body: '기기를 부품 분류대로 나열하는 쇼핑몰 문법 대신, 사람들이 실제로 애정을 들여 세팅하고 기록을 남기는 네 가지 일상 무대와 세부 하드웨어 태그로 구조를 설계했습니다.',
    stages: STAGES,
  },
  {
    title: '03 · 실사용 스냅이 만드는 단품 거래와 공간의 공생',
    body: '연출된 상업 화보가 아닌 실제 사용자들의 생활감 있는 사진 한 장 안에는, 맥북·마우스·카메라처럼 이미 KREAM에서 활발히 거래되는 기기들과 조명·키보드·오디오·파우치처럼 분위기를 완성하는 주변 오브제들이 자연스럽게 공존합니다. 자신의 환경을 기록하고 타인의 구성을 둘러보는 과정 자체가 테크 카테고리의 체류 시간을 만들고, 단품 구매를 주변 기기 탐색으로 이어주는 가장 자연스러운 공생 구조가 됩니다.',
  },
  {
    title: '04 · 이 프로토타입에서 구현한 탐색 경험',
    body: '복잡한 부가 패널이나 과한 화면 전환을 덜어내고, KREAM 특유의 담백한 탐색 감각 그대로 사진 감상과 광학 핀 호버링에만 집중했습니다. 평소에는 사진 본연의 무드를 해치지 않다가 핀에 마우스를 올렸을 때만 기기 정보가 떠오르며, 이미 KREAM에 등록된 기기는 즉시 시세 확인으로 이어지고 미등록 기기라도 맥락이 끊기지 않도록 조용한 정보 캡슐로 함께 기록됩니다. (첫 번째 셋업은 직접 사용 중인 실제 방의 데스크 환경을 촬영해 구성했으며, 전체 피드는 실제 커뮤니티 유저들의 실사용 스냅을 기반으로 큐레이션했습니다.)',
  },
];

export default function ConceptNote() {
  return (
    <article data-testid="concept-note" className="mx-auto max-w-[760px] bg-[#08090A] px-6 py-16 [word-break:keep-all] lg:py-24">
      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/50">CONCEPT NOTE</p>
      <h1 className="mt-5 text-[clamp(26px,3vw,36px)] font-bold leading-[1.34] tracking-[-0.025em] text-white">
        스타일 탭이 패션을 지탱하듯, 테크의 문화는 일상의 공간 위에서 완성됩니다.
      </h1>
      <p className="mt-7 text-[16px] leading-[1.8] tracking-[-0.005em] text-white/80">
        KREAM이 단순한 마켓이 아닌 이유는 거래 이면에 그 문화를 소비하는 사람들의 아카이브가 살아 있기 때문입니다. 스니커즈와 의류 판매를 STYLE 탭의 착샷 문화가 자연스럽게 뒷받침하듯, 빠르게 커지고 있는 KREAM 테크 카테고리 또한 스펙표와 시세 그래프 너머의 문화적 지지 기반이 필요하다고 생각했습니다.
      </p>
      {SECTIONS.map((s) => (
        <section key={s.title} className="mt-12 border-t border-[rgba(255,255,255,0.08)] pt-10 lg:mt-14 lg:pt-12">
          <h2 className="text-[19px] font-semibold leading-[1.45] tracking-[-0.015em] text-white sm:text-[20px]">
            {s.title}
          </h2>
          <p className="mt-4 text-[16px] leading-[1.8] tracking-[-0.005em] text-white/80">{s.body}</p>
          {s.stages && (
            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {s.stages.map((st) => (
                <div
                  key={st.name}
                  className="rounded-[10px] border border-[rgba(255,255,255,0.08)] bg-white/[0.02] p-5"
                >
                  <h3 className="text-[15.5px] font-semibold leading-[1.4] tracking-[-0.01em] text-white">{st.name}</h3>
                  <p className="mt-1 text-[12px] font-medium leading-[1.5] text-white/50">{st.tags}</p>
                  <p className="mt-3 text-[14.5px] leading-[1.75] tracking-[-0.005em] text-white/75">
                    {st.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      ))}
    </article>
  );
}
