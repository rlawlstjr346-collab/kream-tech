// Gear catalog used to resolve pins in scripts/seed-source.json.
// estimatedPriceKrw: 국내 공식 출고가/공식몰 환산가/중고 시세 중 priceBasis에 명시한 기준의 추정치(원).
// catalogType: 'kream_tech' = KREAM 테크에서 거래되는 하드웨어, 'brand_expansion' = 입점 제안 데스크테리어 브랜드.
// deltaQuery: 연산·모니터·카메라·헤드폰 계열에만 부여 (DELTA 스펙 비교 링크).

// kreamKeyword 없음 = KREAM 미판매 확인 품목 → kreamUrl·가격 없이 순수 정보 호버 핀으로 렌더.

/** @type {Record<string, {brand:string, modelName:string, category:string, catalogType:'kream_tech'|'brand_expansion', estimatedPriceKrw?:number, priceBasis?:string, kreamKeyword?:string, deltaQuery?:string, officialUrl?:string, switchType?:'topre'|'linear'}>} */
export const CATALOG = {
  // ── Apple (KREAM TECH)
  'apple-imac': { brand: 'Apple', modelName: 'iMac 실버 알루미늄 (Intel 세대)', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 1990000, priceBasis: '현행 후속 iMac 24 (M4) 국내 출고가', kreamKeyword: '아이맥', deltaQuery: 'iMac' },
  'apple-studio-display': { brand: 'Apple', modelName: 'Studio Display 27형 (표준 유리)', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 2090000, priceBasis: '국내 공식 출고가', kreamKeyword: 'Apple Studio Display', deltaQuery: 'Studio Display' },
  'apple-thunderbolt-display': { brand: 'Apple', modelName: 'Cinema / Thunderbolt Display (단종)', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 2090000, priceBasis: '후속 Studio Display 국내 출고가', kreamKeyword: 'Apple Studio Display', deltaQuery: 'Studio Display' },
  'apple-magic-keyboard': { brand: 'Apple', modelName: 'Magic Keyboard (한국어)', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 139000, priceBasis: '국내 공식가', kreamKeyword: '애플 매직 키보드' },
  'apple-magic-keyboard-numeric': { brand: 'Apple', modelName: 'Apple Keyboard 숫자 키패드 (유선, 단종)', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 199000, priceBasis: '후속 Magic Keyboard 숫자 키패드 국내가', kreamKeyword: '애플 매직 키보드' },
  'apple-magic-mouse': { brand: 'Apple', modelName: 'Magic Mouse', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 99000, priceBasis: '국내 공식가', kreamKeyword: '애플 매직 마우스' },
  'apple-magic-trackpad': { brand: 'Apple', modelName: 'Magic Trackpad', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 159000, priceBasis: '국내 공식가', kreamKeyword: '애플 매직 트랙패드' },
  'apple-macbook-pro': { brand: 'Apple', modelName: 'MacBook Pro 14 (M4)', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 2390000, priceBasis: '국내 출고가 (기본 구성)', kreamKeyword: '맥북 프로 14', deltaQuery: 'MacBook Pro 14 M4' },
  'apple-ipad-air': { brand: 'Apple', modelName: 'iPad Air 11 (M3)', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 949000, priceBasis: '국내 출고가 (Wi-Fi 128GB)', kreamKeyword: '아이패드 에어', deltaQuery: 'iPad Air M3' },
  'apple-mac-studio': { brand: 'Apple', modelName: 'Mac Studio (M4 Max)', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 3290000, priceBasis: '국내 출고가 (기본 구성)', kreamKeyword: '맥 스튜디오', deltaQuery: 'Mac Studio M4 Max' },
  'apple-mac-mini-m4': { brand: 'Apple', modelName: 'Mac mini (M4)', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 890000, priceBasis: '국내 출고가 (기본 구성)', kreamKeyword: '맥 미니 M4', deltaQuery: 'Mac mini M4' },
  'apple-mac-mini-m4pro': { brand: 'Apple', modelName: 'Mac mini (M4 Pro)', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 2090000, priceBasis: '국내 출고가 (기본 구성)', kreamKeyword: '맥 미니', deltaQuery: 'Mac mini M4 Pro' },
  'apple-mac-pro-2013': { brand: 'Apple', modelName: 'Mac Pro (Late 2013, 단종)', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 600000, priceBasis: '중고 거래 시세 추정', kreamKeyword: '맥 프로', deltaQuery: 'Mac Pro' },
  'apple-airpods-max': { brand: 'Apple', modelName: 'AirPods Max (USB-C)', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 769000, priceBasis: '국내 공식가', kreamKeyword: '에어팟 맥스', deltaQuery: 'AirPods Max' },

  // ── Keyboards
  'hhkb-hybrid-type-s': { brand: 'HHKB', modelName: 'Professional HYBRID Type-S', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 399000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: 'HHKB Professional HYBRID Type-S', switchType: 'topre' },
  'hhkb-pro2': { brand: 'HHKB', modelName: 'Professional 2 (단종)', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 279000, priceBasis: '후속 Professional Classic 국내가', kreamKeyword: 'HHKB', switchType: 'topre' },
  'hhkb-pro-classic': { brand: 'HHKB', modelName: 'Professional Classic 무각', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 289000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: 'HHKB', switchType: 'topre' },
  'keychron-q3': { brand: 'Keychron', modelName: 'Q3 QMK 텐키리스', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 279000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '키크론 Q3', switchType: 'linear' },
  'keychron-q1-pro': { brand: 'Keychron', modelName: 'Q1 Pro 무선 기계식 키보드', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 299000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '키크론 Q1 Pro', switchType: 'linear' },
  'keychron-k3-pro': { brand: 'Keychron', modelName: 'K3 Pro 로우프로파일 키보드', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 159000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '키크론 K3', switchType: 'linear' },
  'logitech-mx-keys-mini': { brand: 'Logitech', modelName: 'MX Keys Mini', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 139000, priceBasis: '국내 정식 유통가', kreamKeyword: '로지텍 MX Keys Mini' },
  'logitech-ergo-k860': { brand: 'Logitech', modelName: 'ERGO K860 스플릿 키보드', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 159000, priceBasis: '국내 정식 유통가', kreamKeyword: '로지텍 K860' },
  'mode-envoy': { brand: 'Mode Designs', modelName: 'Envoy 65% 커스텀 키보드', category: '키보드', catalogType: 'brand_expansion', estimatedPriceKrw: 330000, priceBasis: '공식몰 $239 환산', kreamKeyword: '커스텀 키보드', officialUrl: 'https://modedesigns.com', switchType: 'linear' },

  // ── Mice / input
  'logitech-mx-master-3s': { brand: 'Logitech', modelName: 'MX Master 3S', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 139000, priceBasis: '국내 정식 유통가', kreamKeyword: '로지텍 MX Master 3S' },
  'logitech-mx-anywhere-3s': { brand: 'Logitech', modelName: 'MX Anywhere 3S', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 109000, priceBasis: '국내 정식 유통가', kreamKeyword: '로지텍 MX Anywhere 3S' },
  'logitech-mx-ergo': { brand: 'Logitech', modelName: 'MX Ergo S 트랙볼', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 139000, priceBasis: '국내 정식 유통가', kreamKeyword: '로지텍 MX Ergo' },
  'logitech-g-pro-x-superlight-2': { brand: 'Logitech G', modelName: 'PRO X SUPERLIGHT 2', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 219000, priceBasis: '국내 정식 유통가', kreamKeyword: '지슈라 2' },
  'wacom-cintiq-16': { brand: 'Wacom', modelName: 'Cintiq 16 펜 디스플레이', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 799000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '와콤 신티크', deltaQuery: 'Wacom Cintiq 16' },

  // ── Monitors
  'lg-ultrafine-27': { brand: 'LG', modelName: 'UltraFine 27UQ850 4K', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 690000, priceBasis: '국내 유통가 추정', kreamKeyword: 'LG 울트라파인 모니터', deltaQuery: 'LG UltraFine 27' },
  'dell-ultrasharp-24': { brand: 'Dell', modelName: 'UltraSharp 24 (구형 베젤 세대)', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 399000, priceBasis: '후속 UltraSharp U2424H 국내가', kreamKeyword: '델 울트라샤프', deltaQuery: 'Dell UltraSharp U2424H' },
  'asus-pg32ucdm': { brand: 'ASUS', modelName: 'ROG Swift OLED PG32UCDM', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 1690000, priceBasis: '국내 유통가 추정', kreamKeyword: 'ASUS ROG OLED 모니터', deltaQuery: 'ASUS PG32UCDM' },

  // ── Audio
  'sony-wh1000xm5': { brand: 'Sony', modelName: 'WH-1000XM5', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 429000, priceBasis: '국내 출고가', kreamKeyword: 'WH-1000XM5', deltaQuery: 'Sony WH-1000XM5' },
  'sennheiser-hd25': { brand: 'Sennheiser', modelName: 'HD 25 모니터링 헤드폰', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 239000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '젠하이저 HD 25', deltaQuery: 'Sennheiser HD 25' },
  'harman-aura-studio': { brand: 'Harman Kardon', modelName: 'Aura Studio 4', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 349000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '하만카돈 오라 스튜디오' },
  'kef-lsx2': { brand: 'KEF', modelName: 'LSX II 무선 스피커', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 1790000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: 'KEF LSX' },
  'audioengine-a2': { brand: 'Audioengine', modelName: 'A2+ Wireless', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 399000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '오디오엔진 A2' },
  'creative-pebble': { brand: 'Creative', modelName: 'Pebble Pro 데스크톱 스피커', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 79000, priceBasis: '국내 유통가 추정', kreamKeyword: '크리에이티브 페블' },
  'shure-sm7b': { brand: 'Shure', modelName: 'SM7B 다이내믹 마이크', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 549000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '슈어 SM7B' },
  'genelec-8040': { brand: 'Genelec', modelName: '8040B 액티브 스튜디오 모니터 (1통)', category: '오디오', catalogType: 'brand_expansion', estimatedPriceKrw: 1690000, priceBasis: '국내 정식 유통가 추정 (1통)', kreamKeyword: '제네렉 스피커', officialUrl: 'https://www.genelec.com' },
  'genelec-8010': { brand: 'Genelec', modelName: '8010A 액티브 스튜디오 모니터 (1통)', category: '오디오', catalogType: 'brand_expansion', estimatedPriceKrw: 520000, priceBasis: '국내 정식 유통가 추정 (1통)', kreamKeyword: '제네렉 스피커', officialUrl: 'https://www.genelec.com' },
  'braun-sk4': { brand: 'Braun', modelName: 'SK 4 라디오-포노 (1956)', category: '오디오', catalogType: 'brand_expansion', estimatedPriceKrw: 4500000, priceBasis: '빈티지 컬렉터 거래가 추정', kreamKeyword: '브라운 빈티지 오디오', officialUrl: 'https://www.braun-audio.com' },
  'braun-audio-system': { brand: 'Braun', modelName: 'audio 시리즈 하이파이 (디터 람스)', category: '오디오', catalogType: 'brand_expansion', estimatedPriceKrw: 3800000, priceBasis: '빈티지 컬렉터 거래가 추정', kreamKeyword: '브라운 빈티지 오디오', officialUrl: 'https://www.braun-audio.com' },
  'te-op1': { brand: 'Teenage Engineering', modelName: 'OP-1 field', category: '카메라·기어', catalogType: 'brand_expansion', estimatedPriceKrw: 2790000, priceBasis: '공식몰 $1,999 환산 (사진 속 1세대 후속)', kreamKeyword: '틴에이지 엔지니어링', officialUrl: 'https://teenage.engineering' },
  'te-po12': { brand: 'Teenage Engineering', modelName: 'PO-12 rhythm', category: '카메라·기어', catalogType: 'brand_expansion', estimatedPriceKrw: 129000, priceBasis: '공식몰 $89 환산', kreamKeyword: '포켓 오퍼레이터', officialUrl: 'https://teenage.engineering' },

  // ── Persona: 뮤지션 · 작업실
  'yamaha-hs8': { brand: 'Yamaha', modelName: 'HS8 스튜디오 모니터 스피커 (1통)', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 490000, priceBasis: '국내 정식 유통가 추정 (1통)', kreamKeyword: '야마하 HS8' },
  'yamaha-hs5': { brand: 'Yamaha', modelName: 'HS5 스튜디오 모니터 스피커 (1통)', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 260000, priceBasis: '국내 정식 유통가 추정 (1통)', kreamKeyword: '야마하 HS5' },
  'genelec-8030c': { brand: 'Genelec', modelName: '8030C 스튜디오 모니터 스피커 (1통)', category: '오디오', catalogType: 'brand_expansion', estimatedPriceKrw: 1150000, priceBasis: '국내 정식 유통가 추정 (1통)', kreamKeyword: '제네렉 스피커', officialUrl: 'https://www.genelec.com' },
  'krk-rokit-5': { brand: 'KRK', modelName: 'ROKIT 5 G4 스튜디오 모니터 스피커 (1통)', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 250000, priceBasis: '국내 정식 유통가 추정 (1통)', kreamKeyword: 'KRK 로킷' },
  'adam-t7v': { brand: 'ADAM Audio', modelName: 'T7V 스튜디오 모니터 스피커 (1통)', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 290000, priceBasis: '국내 정식 유통가 추정 (1통)', kreamKeyword: '아담 오디오 스피커' },
  'ua-apollo-twin-x': { brand: 'Universal Audio', modelName: 'Apollo Twin X DUO 오디오 인터페이스', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 1390000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '아폴로 트윈' },
  'focusrite-scarlett-2i2': { brand: 'Focusrite', modelName: 'Scarlett 2i2 (4세대) 오디오 인터페이스', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 299000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '포커스라이트 스칼렛' },
  'sony-mdr-mv1': { brand: 'Sony', modelName: 'MDR-MV1 오픈형 모니터 헤드폰', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 499000, priceBasis: '국내 출고가', kreamKeyword: 'MDR-MV1', deltaQuery: 'Sony MDR-MV1' },
  'akg-c214': { brand: 'AKG', modelName: 'C214 콘덴서 마이크', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 459000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: 'AKG 콘덴서 마이크' },
  'rode-psa1': { brand: 'RØDE', modelName: 'PSA1+ 마이크 붐암', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 169000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '로데 붐암' },
  'akai-mpc-live-2': { brand: 'Akai Professional', modelName: 'MPC Live II 스탠드얼론 비트 머신', category: '악기·신디', catalogType: 'kream_tech', estimatedPriceKrw: 1690000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: 'MPC Live' },
  'roland-sp404mk2': { brand: 'Roland', modelName: 'SP-404MKII 그루브박스', category: '악기·신디', catalogType: 'kream_tech', estimatedPriceKrw: 699000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: 'SP-404' },
  'te-op1-field': { brand: 'Teenage Engineering', modelName: 'OP-1 field 신디사이저', category: '악기·신디', catalogType: 'brand_expansion', estimatedPriceKrw: 2790000, priceBasis: '공식몰 $1,999 환산', kreamKeyword: '틴에이지 엔지니어링', officialUrl: 'https://teenage.engineering' },
  'ni-komplete-kontrol-s61': { brand: 'Native Instruments', modelName: 'Komplete Kontrol S61 MK3 마스터 건반', category: '악기·신디', catalogType: 'kream_tech', estimatedPriceKrw: 1090000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '컴플리트 컨트롤' },
  'arturia-keylab-49': { brand: 'Arturia', modelName: 'KeyLab 49 mk3 마스터 건반', category: '악기·신디', catalogType: 'kream_tech', estimatedPriceKrw: 649000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '아투리아 키랩' },
  'korg-minilogue-xd': { brand: 'KORG', modelName: 'minilogue xd 아날로그 신디사이저', category: '악기·신디', catalogType: 'kream_tech', estimatedPriceKrw: 869000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '코르그 미니로그' },
  'moog-subsequent-37': { brand: 'Moog', modelName: 'Subsequent 37 아날로그 신디사이저', category: '악기·신디', catalogType: 'kream_tech', estimatedPriceKrw: 2490000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '무그 신디사이저' },
  'ableton-push-3': { brand: 'Ableton', modelName: 'Push 3 컨트롤러', category: '악기·신디', catalogType: 'kream_tech', estimatedPriceKrw: 1390000, priceBasis: '국내 정식 유통가 추정 (컨트롤러 버전)', kreamKeyword: '에이블톤 푸쉬' },

  // ── Persona: 게이머 · 배틀스테이션
  'nvidia-rtx-5090': { brand: 'NVIDIA', modelName: 'GeForce RTX 5090 Founders Edition', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 3990000, priceBasis: '국내 출시가 추정', kreamKeyword: 'RTX 5090', deltaQuery: 'RTX 5090' },
  'nvidia-rtx-5080': { brand: 'NVIDIA', modelName: 'GeForce RTX 5080 Founders Edition', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 1690000, priceBasis: '국내 출시가 추정', kreamKeyword: 'RTX 5080', deltaQuery: 'RTX 5080' },
  'lianli-o11': { brand: 'Lian Li', modelName: 'O11 Dynamic EVO 어항 케이스', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 229000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '리안리 O11' },
  'lg-32gs95ue': { brand: 'LG', modelName: 'UltraGear 32GS95UE OLED 게이밍 모니터', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 1790000, priceBasis: '국내 출고가 추정', kreamKeyword: 'LG 울트라기어 OLED', deltaQuery: 'LG 32GS95UE' },
  'samsung-odyssey-g9': { brand: 'Samsung', modelName: 'Odyssey OLED G9 49형 울트라와이드', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 1990000, priceBasis: '국내 출고가 추정', kreamKeyword: '오디세이 G9', deltaQuery: 'Samsung Odyssey OLED G9' },
  'wooting-60he-plus': { brand: 'Wooting', modelName: '60HE+ 래피드 트리거 키보드', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 289000, priceBasis: '공식몰 $199 환산', kreamKeyword: '우팅 60HE', switchType: 'linear' },
  'razer-viper-v3-pro': { brand: 'Razer', modelName: 'Viper V3 Pro 무선 게이밍 마우스', category: '게이밍', catalogType: 'kream_tech', estimatedPriceKrw: 239000, priceBasis: '국내 정식 유통가', kreamKeyword: '바이퍼 V3 프로' },
  'steelseries-arctis-nova-pro': { brand: 'SteelSeries', modelName: 'Arctis Nova Pro Wireless 게이밍 헤드셋', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 499000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '아크티스 노바 프로', deltaQuery: 'SteelSeries Arctis Nova Pro' },
  'sony-ps5-pro': { brand: 'Sony', modelName: 'PlayStation 5 Pro', category: '게이밍', catalogType: 'kream_tech', estimatedPriceKrw: 1118000, priceBasis: '국내 출고가', kreamKeyword: '플레이스테이션 5 프로' },
  'sony-ps5': { brand: 'Sony', modelName: 'PlayStation 5 슬림', category: '게이밍', catalogType: 'kream_tech', estimatedPriceKrw: 688000, priceBasis: '국내 출고가 (디스크 에디션)', kreamKeyword: '플레이스테이션 5' },
  'xbox-elite-2': { brand: 'Microsoft', modelName: 'Xbox Elite 무선 컨트롤러 Series 2', category: '게이밍', catalogType: 'kream_tech', estimatedPriceKrw: 229000, priceBasis: '국내 출고가', kreamKeyword: '엑스박스 엘리트 컨트롤러' },
  'elgato-stream-deck': { brand: 'Elgato', modelName: 'Stream Deck MK.2', category: '게이밍', catalogType: 'kream_tech', estimatedPriceKrw: 219000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '스트림덱' },
  'logitech-g-pro-x-tkl': { brand: 'Logitech G', modelName: 'PRO X TKL LIGHTSPEED', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 259000, priceBasis: '국내 정식 유통가', kreamKeyword: '로지텍 G PRO X TKL', switchType: 'linear' },
  'nanoleaf-lines': { brand: 'Nanoleaf', modelName: 'Lines 앰비언트 LED 라이트', category: '조명', catalogType: 'brand_expansion', estimatedPriceKrw: 290000, priceBasis: '공식몰 9팩 $199 환산', kreamKeyword: '나노리프', officialUrl: 'https://nanoleaf.me' },
  'philips-hue-gradient': { brand: 'Philips Hue', modelName: 'Play Gradient 라이트스트립', category: '조명', catalogType: 'kream_tech', estimatedPriceKrw: 329000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '필립스 휴' },

  // ── Persona: 오타쿠 · 서브컬처 (테크 × 컬렉터블)
  'valve-steam-deck-oled': { brand: 'Valve', modelName: 'Steam Deck OLED 512GB', category: '게이밍', catalogType: 'kream_tech', estimatedPriceKrw: 829000, priceBasis: '국내 정식 판매가 추정', kreamKeyword: '스팀덱 OLED' },
  'nintendo-switch-oled': { brand: 'Nintendo', modelName: 'Nintendo Switch OLED', category: '게이밍', catalogType: 'kream_tech', estimatedPriceKrw: 415000, priceBasis: '국내 출고가', kreamKeyword: '닌텐도 스위치 OLED' },
  'nintendo-switch-2': { brand: 'Nintendo', modelName: 'Nintendo Switch 2', category: '게이밍', catalogType: 'kream_tech', estimatedPriceKrw: 648000, priceBasis: '국내 출고가', kreamKeyword: '닌텐도 스위치 2' },
  'hori-fighting-stick': { brand: 'HORI', modelName: 'Fighting Stick α 아케이드 컨트롤러', category: '게이밍', catalogType: 'kream_tech', estimatedPriceKrw: 259000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '호리 아케이드 스틱' },
  'medicom-bearbrick-400': { brand: 'Medicom Toy', modelName: 'BE@RBRICK 100% & 400% 세트', category: '피규어·토이', catalogType: 'kream_tech', estimatedPriceKrw: 230000, priceBasis: 'KREAM 컬렉터블 평균 거래가 추정', kreamKeyword: '베어브릭 400%' },
  'bandai-metal-build': { brand: 'Bandai Spirits', modelName: 'METAL BUILD 건담 완성품 피규어', category: '피규어·토이', catalogType: 'kream_tech', estimatedPriceKrw: 390000, priceBasis: 'KREAM 컬렉터블 평균 거래가 추정', kreamKeyword: '메탈빌드' },
  'bandai-gunpla-mg': { brand: 'Bandai Spirits', modelName: '건프라 MG 1/100 마스터 그레이드', category: '피규어·토이', catalogType: 'kream_tech', estimatedPriceKrw: 75000, priceBasis: '국내 정가 추정', kreamKeyword: '건프라 MG' },
  'goodsmile-nendoroid': { brand: 'Good Smile Company', modelName: '넨도로이드 피규어', category: '피규어·토이', catalogType: 'kream_tech', estimatedPriceKrw: 79000, priceBasis: 'KREAM 컬렉터블 평균 거래가 추정', kreamKeyword: '넨도로이드' },
  'goodsmile-scale-figure': { brand: 'Good Smile Company', modelName: '1/7 스케일 피규어', category: '피규어·토이', catalogType: 'kream_tech', estimatedPriceKrw: 260000, priceBasis: 'KREAM 컬렉터블 평균 거래가 추정', kreamKeyword: '굿스마일 스케일 피규어' },
  'lego-icons': { brand: 'LEGO', modelName: 'LEGO 아이콘 디스플레이 세트', category: '피규어·토이', catalogType: 'kream_tech', estimatedPriceKrw: 269000, priceBasis: '국내 정가 추정', kreamKeyword: '레고 아이콘' },
  'funko-pop': { brand: 'Funko', modelName: 'Pop! 비닐 피규어', category: '피규어·토이', catalogType: 'kream_tech', estimatedPriceKrw: 29000, priceBasis: 'KREAM 컬렉터블 평균 거래가 추정', kreamKeyword: '펀코 팝' },
  'gmk-custom-keycaps': { brand: 'GMK', modelName: '커스텀 더블샷 키캡 세트', category: '키보드', catalogType: 'brand_expansion', estimatedPriceKrw: 190000, priceBasis: '그룹바이 베이스 키트 $135 환산', kreamKeyword: '커스텀 키캡', officialUrl: 'https://www.gmk-electronic-design.de' },

  // ── Persona: 개발자 · 코딩
  'lenovo-thinkpad-x1': { brand: 'Lenovo', modelName: 'ThinkPad X1 Carbon Gen 13', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 2590000, priceBasis: '국내 출고가 추정', kreamKeyword: '씽크패드 X1 카본', deltaQuery: 'ThinkPad X1 Carbon' },
  'apple-macbook-pro-16': { brand: 'Apple', modelName: 'MacBook Pro 16 (M4 Pro)', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 3990000, priceBasis: '국내 출고가 (기본 구성)', kreamKeyword: '맥북 프로 16', deltaQuery: 'MacBook Pro 16 M4 Pro' },
  'dell-u2723qe': { brand: 'Dell', modelName: 'UltraSharp U2723QE 4K', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 799000, priceBasis: '국내 유통가 추정', kreamKeyword: '델 울트라샤프', deltaQuery: 'Dell U2723QE' },
  'lg-dualup': { brand: 'LG', modelName: 'DualUp 28MQ780 세로형 모니터', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 790000, priceBasis: '국내 유통가 추정', kreamKeyword: 'LG 듀얼업', deltaQuery: 'LG DualUp 28MQ780' },
  'apple-pro-display-xdr': { brand: 'Apple', modelName: 'Pro Display XDR', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 6990000, priceBasis: '국내 출고가 (표준 유리)', kreamKeyword: 'Pro Display XDR', deltaQuery: 'Pro Display XDR' },
  'nuphy-air75': { brand: 'NuPhy', modelName: 'Air75 V2 로우프로파일 키보드', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 189000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '누피 에어75', switchType: 'linear' },

  // ── Lighting
  // KREAM 미판매 (검색 결과 없음, 2026-12-04) → 호버 전용
  'benq-screenbar-halo': { brand: 'BenQ', modelName: 'ScreenBar Halo 모니터 라이트', category: '조명', catalogType: 'brand_expansion', officialUrl: 'https://www.benq.com' },
  'benq-screenbar-halo-2': { brand: 'BenQ', modelName: 'ScreenBar Halo 2', category: '조명', catalogType: 'brand_expansion', officialUrl: 'https://www.benq.com' },
  'anglepoise-type75-mini': { brand: 'Anglepoise', modelName: 'Type 75 Mini 데스크 램프', category: '조명', catalogType: 'brand_expansion', estimatedPriceKrw: 390000, priceBasis: '공식몰 £215 환산', kreamKeyword: '데스크 램프', officialUrl: 'https://www.anglepoise.com' },

  // ── Desk & shelf (BRAND EXPANSION)
  'grovemade-desk-shelf': { brand: 'Grovemade', modelName: 'Walnut Desk Shelf (Large)', category: '데스크·선반', catalogType: 'brand_expansion', estimatedPriceKrw: 420000, priceBasis: '공식몰 $299 환산', kreamKeyword: '월넛 데스크 선반', officialUrl: 'https://grovemade.com' },
  'grovemade-monitor-stand': { brand: 'Grovemade', modelName: 'Walnut Monitor Stand', category: '데스크·선반', catalogType: 'brand_expansion', estimatedPriceKrw: 280000, priceBasis: '공식몰 $199 환산', kreamKeyword: '월넛 모니터 받침대', officialUrl: 'https://grovemade.com' },
  'grovemade-desk-pad': { brand: 'Grovemade', modelName: 'Wool Felt Desk Pad', category: '데스크·선반', catalogType: 'brand_expansion', estimatedPriceKrw: 140000, priceBasis: '공식몰 $100 환산', kreamKeyword: '데스크 매트', officialUrl: 'https://grovemade.com' },
  'grovemade-desk-tray': { brand: 'Grovemade', modelName: 'Walnut Desk Tray', category: '데스크·선반', catalogType: 'brand_expansion', estimatedPriceKrw: 125000, priceBasis: '공식몰 $89 환산', kreamKeyword: '데스크 트레이', officialUrl: 'https://grovemade.com' },
  'grovemade-leather-mouse-pad': { brand: 'Grovemade', modelName: 'Leather Mouse Pad', category: '데스크·선반', catalogType: 'brand_expansion', estimatedPriceKrw: 85000, priceBasis: '공식몰 $60 환산', kreamKeyword: '가죽 마우스패드', officialUrl: 'https://grovemade.com' },
  'balolo-setup-cockpit': { brand: 'BALOLO', modelName: 'Setup Cockpit 원목 모니터 스탠드', category: '데스크·선반', catalogType: 'brand_expansion', estimatedPriceKrw: 480000, priceBasis: '공식몰 €329 환산', kreamKeyword: '원목 모니터 스탠드', officialUrl: 'https://www.balolo.de' },
  'ergonofis-desk': { brand: 'Ergonofis', modelName: 'Shift 원목 스탠딩 데스크', category: '데스크·선반', catalogType: 'brand_expansion', estimatedPriceKrw: 2300000, priceBasis: '공식몰 $1,649 환산', kreamKeyword: '원목 스탠딩 데스크', officialUrl: 'https://ergonofis.com' },
  'vitsoe-606': { brand: 'Vitsœ', modelName: '606 Universal Shelving System', category: '데스크·선반', catalogType: 'brand_expansion', estimatedPriceKrw: 2400000, priceBasis: '1베이 기본 구성 공식가 환산 추정', kreamKeyword: '모듈러 선반', officialUrl: 'https://www.vitsoe.com' },
  'vitsoe-606-drawer': { brand: 'Vitsœ', modelName: '606 서랍 캐비닛 모듈', category: '데스크·선반', catalogType: 'brand_expansion', estimatedPriceKrw: 1300000, priceBasis: '공식가 환산 추정', kreamKeyword: '모듈러 선반', officialUrl: 'https://www.vitsoe.com' },

  // ── Chairs (BRAND EXPANSION)
  'herman-miller-aeron': { brand: 'Herman Miller', modelName: 'Aeron Chair (Size B)', category: '체어', catalogType: 'brand_expansion', estimatedPriceKrw: 2190000, priceBasis: '국내 공식 리테일가 추정', kreamKeyword: '허먼밀러 에어론', officialUrl: 'https://www.hermanmiller.com' },
  'herman-miller-eames-shell': { brand: 'Herman Miller', modelName: 'Eames Molded Plastic Armchair', category: '체어', catalogType: 'brand_expansion', estimatedPriceKrw: 690000, priceBasis: '국내 공식 리테일가 추정', kreamKeyword: '임스 체어', officialUrl: 'https://www.hermanmiller.com' },
  'vitsoe-620': { brand: 'Vitsœ', modelName: '620 Chair Programme', category: '체어', catalogType: 'brand_expansion', estimatedPriceKrw: 6000000, priceBasis: '공식가 환산 추정', kreamKeyword: '디자이너 라운지 체어', officialUrl: 'https://www.vitsoe.com' },

  // ── Cameras & gear
  'leica-m6': { brand: 'Leica', modelName: 'M6 (2022 재발매)', category: '카메라·기어', catalogType: 'kream_tech', estimatedPriceKrw: 7450000, priceBasis: '국내 출고가 추정', kreamKeyword: '라이카 M6', deltaQuery: 'Leica M6' },
  'nikon-em': { brand: 'Nikon', modelName: 'EM 35mm 필름 SLR', category: '카메라·기어', catalogType: 'kream_tech', estimatedPriceKrw: 250000, priceBasis: '중고 거래 시세 추정', kreamKeyword: '니콘 필름카메라', deltaQuery: 'Nikon' },
  'sony-a6700': { brand: 'Sony', modelName: 'α6700 바디', category: '카메라·기어', catalogType: 'kream_tech', estimatedPriceKrw: 1890000, priceBasis: '국내 출고가', kreamKeyword: '소니 a6700', deltaQuery: 'Sony a6700' },
  'logitech-c920': { brand: 'Logitech', modelName: 'C920 Pro HD 웹캠', category: '카메라·기어', catalogType: 'kream_tech', estimatedPriceKrw: 99000, priceBasis: '국내 정식 유통가', kreamKeyword: '로지텍 웹캠' },

  // ── 화이트·실버 셋업 추가 (2026-12-04) — 포토그래퍼 설명에 명시된 실물, KREAM 매물 미확인 → 호버 전용
  'huawei-mateview-28': { brand: 'HUAWEI', modelName: 'MateView 28.2', category: '모니터', catalogType: 'kream_tech' },
  'master-dynamic-mh40-wireless': { brand: 'Master & Dynamic', modelName: 'MH40 Wireless', category: '오디오', catalogType: 'kream_tech' },
  'apple-ipad-mini': { brand: 'Apple', modelName: 'iPad mini', category: '맥·PC', catalogType: 'kream_tech' },
  'artemide-tolomeo': { brand: 'Artemide', modelName: 'Tolomeo 데스크 램프', category: '조명', catalogType: 'brand_expansion', officialUrl: 'https://www.artemide.com' },

  // ── 내 방 (my-desk-001) — KREAM 검색으로 판매 여부 확인 (2026-12-04)
  'my-pfu-hhkb-hybrid-type-s': { brand: 'PFU', modelName: 'HHKB Professional HYBRID Type-S', category: '키보드', catalogType: 'kream_tech', switchType: 'topre' },
  'my-logitech-mx-master-4': { brand: 'Logitech', modelName: 'MX Master 4', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 169000, priceBasis: 'KREAM 판매가 (쿠폰 적용 전, 2026-12-04 확인)', kreamKeyword: 'MX Master 4' },
  'my-benq-screenbar-halo-2': { brand: 'BenQ', modelName: 'ScreenBar Halo 2', category: '조명', catalogType: 'brand_expansion', officialUrl: 'https://www.benq.com' },
  'my-herman-miller-new-aeron': { brand: 'Herman Miller', modelName: 'New Aeron Chair', category: '체어', catalogType: 'kream_tech', estimatedPriceKrw: 2680000, priceBasis: 'KREAM 판매가 · 풀 옵션 그라파이트 (2026-12-04 확인)', kreamKeyword: '허먼밀러 뉴 에어론' },

  // ── 4대 테크 스타일 확장 (2026-12-08)
  // 실제 kream.co.kr/products/<id> HTTP 200 실존 확인 품목만 가격 + 직링크 부여, 미확인 품목은 순수 호버 캡슐
  'kream-steam-deck-oled': { brand: 'Valve', modelName: 'Steam Deck OLED 1TB', category: '게이밍', catalogType: 'kream_tech', estimatedPriceKrw: 989000, priceBasis: 'KREAM 즉시 구매가 확인 (products/214362)', kreamProductId: '214362', kreamKeyword: '스팀 덱 OLED' },
  'kream-switch-2': { brand: 'Nintendo', modelName: 'Switch 2', category: '게이밍', catalogType: 'kream_tech', estimatedPriceKrw: 758000, priceBasis: 'KREAM 즉시 구매가 확인 (products/516516)', kreamProductId: '516516', kreamKeyword: '닌텐도 스위치 2' },
  'kream-fujifilm-x100vi': { brand: 'Fujifilm', modelName: 'X100VI 블랙', category: '카메라·기어', catalogType: 'kream_tech', estimatedPriceKrw: 2489000, priceBasis: 'KREAM 즉시 구매가 확인 (products/248416)', kreamProductId: '248416', kreamKeyword: '후지필름 X100VI' },
  'kream-ricoh-gr3x': { brand: 'Ricoh', modelName: 'GR IIIx 블랙', category: '카메라·기어', catalogType: 'kream_tech', estimatedPriceKrw: 1859000, priceBasis: 'KREAM 즉시 구매가 확인 (products/161461)', kreamProductId: '161461', kreamKeyword: '리코 GR IIIx' },
  'kream-leica-q2': { brand: 'Leica', modelName: 'Q2 블랙', category: '카메라·기어', catalogType: 'kream_tech', estimatedPriceKrw: 8390000, priceBasis: 'KREAM 등록 상품 확인 (products/74395)', kreamProductId: '74395', kreamKeyword: '라이카 Q2' },
  'kream-airpods-pro-2': { brand: 'Apple', modelName: 'AirPods Pro 2세대', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 359000, priceBasis: 'KREAM 즉시 구매가 확인 (products/80110)', kreamProductId: '80110', kreamKeyword: '에어팟 프로 2세대' },

  // ── 신규 셋업 순수 호버 캡슐 (KREAM 상품 ID 미확인·비거래 품목)
  'hover-apple-homepod-mini': { brand: 'Apple', modelName: 'HomePod mini (화이트)', category: '오디오', catalogType: 'kream_tech' },
  'hover-magic-keyboard-black': { brand: 'Apple', modelName: 'Magic Keyboard (숫자 키패드)', category: '키보드', catalogType: 'kream_tech' },
  'hover-custom-65-wob': { brand: 'Custom Build', modelName: '65% 알루미늄 키보드 (WoB)', category: '키보드', catalogType: 'kream_tech', switchType: 'linear' },
  'hover-coiled-aviator-cable': { brand: 'Custom Cable', modelName: 'USB-C 코일 항공 케이블', category: '키보드', catalogType: 'kream_tech' },
  'hover-wireless-mouse-black': { brand: 'Logitech', modelName: '무선 에르고노믹 마우스', category: '맥·PC', catalogType: 'kream_tech' },
  'hover-iphone-pro': { brand: 'Apple', modelName: 'iPhone Pro', category: '모바일·EDC', catalogType: 'kream_tech' },
  'hover-oak-bookshelf-speaker': { brand: 'Hi-Fi Audio', modelName: '우드 북쉘프 스피커', category: '오디오', catalogType: 'kream_tech' },
  'hover-oak-turntable': { brand: 'Hi-Fi Audio', modelName: '우드 플린스 턴테이블', category: '오디오', catalogType: 'kream_tech' },
  'hover-oak-subwoofer': { brand: 'Hi-Fi Audio', modelName: '액티브 우드 서브우퍼', category: '오디오', catalogType: 'kream_tech' },
  'hover-silver-turntable': { brand: 'Audio-Technica', modelName: '다이렉트 드라이브 턴테이블 (실버)', category: '오디오', catalogType: 'kream_tech' },
  'hover-usm-haller-sideboard': { brand: 'USM Haller', modelName: '모듈러 사이드보드', category: '데스크·선반', catalogType: 'kream_tech' },
  'hover-wall-swing-lamp': { brand: 'Artemide', modelName: '월 스윙암 램프', category: '조명', catalogType: 'brand_expansion', officialUrl: 'https://www.artemide.com' },
  'hover-at-lp60x': { brand: 'Audio-Technica', modelName: 'AT-LP60X 풀오토 턴테이블', category: '오디오', catalogType: 'kream_tech' },
  'hover-jbl-charge': { brand: 'JBL', modelName: 'Charge 포터블 블루투스 스피커', category: '오디오', catalogType: 'kream_tech' },
  'hover-birch-vinyl-rack': { brand: 'Birch Craft', modelName: '자작나무 바이닐 수납 랙', category: '데스크·선반', catalogType: 'kream_tech' },
  'hover-marshall-acton-cream': { brand: 'Marshall', modelName: 'Acton 블루투스 스피커 (크림)', category: '오디오', catalogType: 'kream_tech' },
  'hover-sony-mdr-wireless': { brand: 'Sony', modelName: 'MDR-XB950N1 무선 헤드폰', category: '오디오', catalogType: 'kream_tech' },
  'hover-aluminum-headphone-stand': { brand: 'Satechi', modelName: '알루미늄 헤드폰 스탠드', category: '오디오', catalogType: 'kream_tech' },
  'hover-leather-wrist-strap': { brand: 'Leica', modelName: '가죽 리스트 스트랩', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-ricoh-wrist-strap': { brand: 'Ricoh', modelName: 'GS-2 핸드 스트랩', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-fujifilm-xt5-1655': { brand: 'Fujifilm', modelName: 'X-T5 + XF 16-55mm F2.8', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-dji-osmo-action-4': { brand: 'DJI', modelName: 'Osmo Action 4', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-godox-tt350': { brand: 'Godox', modelName: 'TT350 미니 플래시', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-godox-xpro': { brand: 'Godox', modelName: 'XPro 무선 동조기', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-sony-a7iii': { brand: 'Sony', modelName: 'α7 III 풀프레임 미러리스', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-sigma-35-f12': { brand: 'Sigma', modelName: '35mm F1.2 DG DN Art', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-sony-fe-85-gm': { brand: 'Sony', modelName: 'FE 85mm F1.4 GM', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-peak-design-slide': { brand: 'Peak Design', modelName: 'Slide Lite 카메라 스트랩', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-atomos-ninja-v': { brand: 'Atomos', modelName: 'Ninja V 5형 필드 모니터', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-zeiss-lwz3-21-100': { brand: 'ZEISS', modelName: 'LWZ.3 21-100mm T2.9-3.9 시네 렌즈', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-tilta-cage': { brand: 'Tilta', modelName: '풀 카메라 케이지 & 탑 핸들', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-cinema-camera-body': { brand: 'Blackmagic Design', modelName: '시네마 미러리스 바디 리그', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-asus-rog-ally-x': { brand: 'ASUS', modelName: 'ROG Ally X 핸드헬드 PC', category: '게이밍', catalogType: 'kream_tech' },
  'hover-at-headphones': { brand: 'Audio-Technica', modelName: 'ATH 노이즈캔슬링 헤드폰', category: '오디오', catalogType: 'kream_tech' },
  'hover-fujifilm-xt2': { brand: 'Fujifilm', modelName: 'X-T2 미러리스 바디', category: '카메라·기어', catalogType: 'kream_tech' },
  'hover-bose-soundlink-micro': { brand: 'Bose', modelName: 'SoundLink Micro 스피커', category: '오디오', catalogType: 'kream_tech' },
  'hover-apple-watch': { brand: 'Apple', modelName: 'Apple Watch', category: '모바일·EDC', catalogType: 'kream_tech' },
  'hover-tech-organizer-pouch': { brand: 'Supply', modelName: '레더 테크 오거나이저 파우치', category: '모바일·EDC', catalogType: 'kream_tech' },
  'hover-ipad-pro': { brand: 'Apple', modelName: 'iPad Pro', category: '모바일·EDC', catalogType: 'kream_tech' },
  'hover-wool-felt-mat': { brand: 'Grovemade', modelName: '울 펠트 데스크 매트', category: '데스크·선반', catalogType: 'kream_tech' },
};

export const KREAM_SEARCH = (kw) => `https://kream.co.kr/search?keyword=${encodeURIComponent(kw)}`;
export const DELTA_URL = (q) => `https://delta-versus.rlawlstjr346.workers.dev/?q=${encodeURIComponent(q)}`;
