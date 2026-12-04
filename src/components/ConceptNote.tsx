// 기획 노트 — 사용자 확정 원문 그대로. 부가 버튼·아이콘·각주 없음.
const SECTIONS: { title: string; body: string }[] = [
  {
    title: '01 · 착샷(OOTD)의 테크 버전, 데스크테리어',
    body: "옷을 살 때 남들의 스타일링을 보며 영감을 얻듯, 키보드·마우스·조명·모니터도 흰 배경의 단품 사진이 아니라 누군가의 실제 작업 공간 위에 놓인 비율과 무드를 볼 때 비로소 구매하고 싶은 맥락이 생깁니다. 스펙과 가격 비교가 해결해 주지 못하는 '취향의 영역'을 데스크 셋업 아카이브가 채워줍니다.",
  },
  {
    title: '02 · 단품 거래에서 공간의 공생으로',
    body: '한 장의 책상 사진 안에는 맥북과 마우스처럼 이미 KREAM에서 활발히 거래되는 기기들과, 조명·키보드·체어처럼 함께 어우러지는 주변 오브제들이 자연스럽게 공존합니다. 유저들이 자신의 작업 공간을 기록하고 공유하는 과정 자체가 테크 카테고리의 체류 시간을 만들고, 단품 구매를 주변 기기 탐색으로 이어주는 가장 자연스러운 공생 구조가 됩니다.',
  },
  {
    title: '03 · 이 프로토타입에서 구현한 경험',
    body: '복잡한 설명이나 부가 탭을 덜어내고, KREAM 특유의 담백한 탐색 감각 그대로 사진 감상과 핀 호버링에만 집중했습니다. 이미 KREAM에 등록된 기기는 즉시 시세 확인으로 이어지고, 아직 등록되지 않은 기기라도 책상의 무드를 해치지 않도록 조용한 정보 캡슐로 함께 기록됩니다. (첫 번째 셋업은 직접 사용 중인 실제 방의 데스크 환경을 촬영해 구성했습니다.)',
  },
];

export default function ConceptNote() {
  return (
    <article data-testid="concept-note" className="mx-auto max-w-[720px] bg-[#08090A] px-6 py-16 [word-break:keep-all] lg:py-24">
      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/50">CONCEPT NOTE</p>
      <h1 className="mt-5 text-[clamp(26px,4.2vw,38px)] font-bold leading-[1.34] tracking-[-0.025em] text-white">
        스타일 탭이 패션을 지탱하듯, 테크의 문화는 책상 위에서 완성됩니다.
      </h1>
      <p className="mt-8 text-[16.5px] leading-[1.9] tracking-[-0.01em] text-white/80">
        KREAM이 단순한 마켓이 아닌 이유는 거래 이면에 그 문화를 소비하는 사람들의 아카이브가 살아 있기 때문입니다. 스니커즈와 의류 판매를 STYLE 탭의 착샷 문화가 자연스럽게 뒷받침하듯, 빠르게 커지고 있는 KREAM 테크 카테고리 또한 스펙표 너머의 문화적 지지 기반이 필요하다고 생각했습니다.
      </p>
      {SECTIONS.map((s) => (
        <section key={s.title} className="mt-12 border-t border-[rgba(255,255,255,0.08)] pt-10 lg:mt-14 lg:pt-12">
          <h2 className="text-[18px] font-semibold leading-[1.45] tracking-[-0.015em] text-white">{s.title}</h2>
          <p className="mt-4 text-[15.5px] leading-[1.9] tracking-[-0.005em] text-white/70">{s.body}</p>
        </section>
      ))}
    </article>
  );
}
