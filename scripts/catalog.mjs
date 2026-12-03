// Gear catalog used to resolve pins in scripts/seed-source.json.
// estimatedPriceKrw: 국내 공식 출고가/공식몰 환산가/중고 시세 중 priceBasis에 명시한 기준의 추정치(원).
// catalogType: 'kream_tech' = KREAM 테크에서 거래되는 하드웨어, 'brand_expansion' = 입점 제안 데스크테리어 브랜드.
// deltaQuery: 연산·모니터·카메라·헤드폰 계열에만 부여 (DELTA 스펙 비교 링크).

/** @type {Record<string, {brand:string, modelName:string, category:string, catalogType:'kream_tech'|'brand_expansion', estimatedPriceKrw:number, priceBasis:string, kreamKeyword:string, deltaQuery?:string, officialUrl?:string, switchType?:'topre'|'linear'}>} */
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
  'apple-mac-mini-m4pro': { brand: 'Apple', modelName: 'Mac mini (M4 Pro)', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 2090000, priceBasis: '국내 출고가 (기본 구성)', kreamKeyword: '맥 미니', deltaQuery: 'Mac mini M4 Pro' },
  'apple-mac-pro-2013': { brand: 'Apple', modelName: 'Mac Pro (Late 2013, 단종)', category: '맥·PC', catalogType: 'kream_tech', estimatedPriceKrw: 600000, priceBasis: '중고 거래 시세 추정', kreamKeyword: '맥 프로', deltaQuery: 'Mac Pro' },
  'apple-airpods-max': { brand: 'Apple', modelName: 'AirPods Max (USB-C)', category: '오디오', catalogType: 'kream_tech', estimatedPriceKrw: 769000, priceBasis: '국내 공식가', kreamKeyword: '에어팟 맥스', deltaQuery: 'AirPods Max' },

  // ── Keyboards
  'hhkb-hybrid-type-s': { brand: 'HHKB', modelName: 'Professional HYBRID Type-S', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 399000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: 'HHKB Professional HYBRID Type-S', switchType: 'topre' },
  'hhkb-pro2': { brand: 'HHKB', modelName: 'Professional 2 (단종)', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 279000, priceBasis: '후속 Professional Classic 국내가', kreamKeyword: 'HHKB', switchType: 'topre' },
  'hhkb-pro-classic': { brand: 'HHKB', modelName: 'Professional Classic 무각', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 289000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: 'HHKB', switchType: 'topre' },
  'keychron-q3': { brand: 'Keychron', modelName: 'Q3 QMK 텐키리스', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 279000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '키크론 Q3', switchType: 'linear' },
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

  // ── Lighting
  'benq-screenbar-halo': { brand: 'BenQ', modelName: 'ScreenBar Halo 모니터 라이트', category: '조명', catalogType: 'kream_tech', estimatedPriceKrw: 239000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '벤큐 스크린바' },
  'benq-screenbar-halo-2': { brand: 'BenQ', modelName: 'ScreenBar Halo 2', category: '조명', catalogType: 'kream_tech', estimatedPriceKrw: 289000, priceBasis: '국내 정식 유통가 추정', kreamKeyword: '벤큐 스크린바' },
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
};

export const KREAM_SEARCH = (kw) => `https://kream.co.kr/search?keyword=${encodeURIComponent(kw)}`;
export const DELTA_URL = (q) => `https://delta-versus.rlawlstjr346.workers.dev/?q=${encodeURIComponent(q)}`;
