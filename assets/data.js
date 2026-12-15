/* 자동 생성 파일 — data/platforms.json 을 수정하고 build/build.py 를 다시 실행하세요 */
window.PLATFORM_DATA = {
  "meta": {
    "name": "셀러마진",
    "nameEn": "SellerMargin",
    "version": "1.0.0",
    "dataVersion": "2026-12-15",
    "verifiedAt": "2026-12-15",
    "fx": {
      "usdKrw": 1325.38,
      "source": "frankfurter.app (ECB 기준) 2026-12-14",
      "editable": true
    },
    "disclaimer": "요율·정산 조건은 각 플랫폼이 수시로 바꿉니다. 이 표는 2026-12-15에 공식 도움말·요금 페이지에서 확인한 값이며, 계산 결과는 참고용 추정치입니다. 실제 정산액은 카테고리·프로모션·환율·수수료 부가세에 따라 달라질 수 있습니다."
  },
  "defaults": {
    "currency": "USD",
    "price": 9.99,
    "unitsPerMonth": 20,
    "adSpendPerSale": 0,
    "conversionRate": 0.02
  },
  "platforms": [
    {
      "id": "etsy",
      "name": "Etsy",
      "nameKo": "엣시",
      "group": "marketplace",
      "groupKo": "마켓플레이스(자체 트래픽 있음)",
      "currency": "USD",
      "model": "percent_fixed",
      "tagline": "디지털 상품 최대 마켓. 한국 셀러는 결제 수수료가 가장 비싼 구간.",
      "fees": [
        {
          "label": "거래 수수료 6.5%",
          "rate": 0.065
        },
        {
          "label": "결제 처리 6.5% + $0.30 (한국 계좌)",
          "rate": 0.065,
          "fixed": 0.3,
          "currency": "USD",
          "note": "국가별로 다르며 한국은 최고 구간 중 하나입니다."
        },
        {
          "label": "리스팅 갱신 $0.20",
          "fixed": 0.2,
          "currency": "USD",
          "note": "판매 1건마다 리스팅이 자동 갱신됩니다."
        }
      ],
      "optionalFees": [
        {
          "id": "offsiteAds",
          "label": "Offsite Ads 15% (연 매출 $1만 미만)",
          "rate": 0.15,
          "default": false,
          "note": "광고로 유입된 주문에만 붙습니다. $1만 미만이면 설정에서 끌 수 있습니다."
        },
        {
          "id": "currencyConversion",
          "label": "통화 변환 2.5%",
          "rate": 0.025,
          "default": false,
          "note": "리스팅 통화와 정산 통화가 다를 때 붙습니다."
        }
      ],
      "payout": {
        "minAmount": 0,
        "currency": "USD",
        "cadence": "weekly-mon",
        "holdDays": 0,
        "withdrawPercent": 2.0,
        "withdrawFee": 0,
        "method": "Payoneer → 국내 은행(원화 출금)",
        "note": "매주 월요일 정산, Payoneer 원화 출금 시 약 2% 환전·송금 비용이 붙습니다."
      },
      "notes": [
        "한국 셀러는 Etsy Payments를 Payoneer로만 연결할 수 있고 정산 통화는 USD입니다.",
        "$3짜리 상품은 고정 $0.30 때문에 실효 수수료가 25%를 넘습니다. 저가 상품일수록 번들이 유리합니다.",
        "샵 개설비 $15~19(1회)는 이 계산에 포함되지 않습니다."
      ],
      "sources": [
        {
          "label": "Etsy Help — Fees and Taxes",
          "url": "https://help.etsy.com/hc/en-us/articles/360000345208-Fees-and-Taxes"
        },
        {
          "label": "Etsy Help — Payment processing fees",
          "url": "https://help.etsy.com/hc/en-us/articles/360012449608-Payment-Processing-Fees"
        }
      ],
      "seoName": "Etsy(엣시)"
    },
    {
      "id": "gumroad",
      "name": "Gumroad",
      "nameKo": "검로드",
      "group": "storefront",
      "groupKo": "자체 스토어(트래픽 없음)",
      "currency": "USD",
      "model": "percent_fixed",
      "tagline": "결제·배송 레일. 원화 정산이 되지만 자체 유입이 없습니다.",
      "fees": [
        {
          "label": "Gumroad 수수료 10%",
          "rate": 0.1
        },
        {
          "label": "고정 수수료 $0.50",
          "fixed": 0.5,
          "currency": "USD"
        },
        {
          "label": "카드 처리 2.9% + $0.30",
          "rate": 0.029,
          "fixed": 0.3,
          "currency": "USD"
        }
      ],
      "optionalFees": [
        {
          "id": "discover",
          "label": "Discover 마켓 유입 판매 30% (처리비 포함)",
          "rate": 0.3,
          "flat": true,
          "default": false,
          "note": "Gumroad 마켓에서 새 고객이 발견해 산 경우, 위 수수료 대신 30%만 뗍니다."
        }
      ],
      "payout": {
        "minAmount": 100,
        "currency": "USD",
        "cadence": "weekly-wed",
        "holdDays": 7,
        "withdrawPercent": 0,
        "withdrawFee": 0,
        "method": "카카오뱅크 원화 계좌 (SWIFT)",
        "note": "매주 수요일 지급, 최소 $100(원화 정산은 4만 원)."
      },
      "notes": [
        "Gumroad는 Merchant of Record라 부가세·판매세를 대신 처리합니다.",
        "월 직접 판매 $20,000을 넘으면 그 달의 새 판매는 5% + $0.50로 내려갑니다.",
        "라이선스 키를 켜면 프로그램 판매 후 검증 API로 구매 여부를 확인할 수 있습니다."
      ],
      "sources": [
        {
          "label": "Gumroad — Pricing",
          "url": "https://gumroad.com/pricing"
        },
        {
          "label": "Gumroad Help — Gumroad's fees",
          "url": "https://gumroad.com/help/article/66-gumroads-fees"
        }
      ],
      "seoName": "Gumroad(검로드)"
    },
    {
      "id": "kmong",
      "name": "Kmong",
      "nameKo": "크몽",
      "group": "domestic",
      "groupKo": "국내 마켓(원화)",
      "currency": "KRW",
      "model": "tiered_vat",
      "tagline": "국내 결제·검색 트래픽. 70만 원 이하 구간 실효 21.67%.",
      "fees": [
        {
          "label": "결제망 이용료 3.3%",
          "rate": 0.033
        }
      ],
      "tiers": [
        {
          "upTo": 700000,
          "rate": 0.164
        },
        {
          "upTo": 2000000,
          "rate": 0.094
        },
        {
          "upTo": null,
          "rate": 0.044
        }
      ],
      "vatOnFees": 0.1,
      "payout": {
        "minAmount": 0,
        "currency": "KRW",
        "cadence": "ondemand",
        "holdDays": 2,
        "withdrawPercent": 0,
        "withdrawFee": 0,
        "method": "등록 계좌(카카오뱅크)",
        "note": "구매 확정 후 2일 내 수익금이 잡히고, 출금 신청하면 영업일 1~2일."
      },
      "notes": [
        "서비스 이용료는 누진이 아니라 구간별 계산입니다: 70만 원까지 16.4%, 70만~200만 원 9.4%, 초과분 4.4%.",
        "결제망 이용료 3.3%와 서비스 이용료에 각각 부가세 10%가 붙어 70만 원 이하 실효 21.67%가 됩니다.",
        "구매자가 내는 구매 수수료 4.5%(최소 900원·최대 135,000원)는 판매자 정산과 별개입니다.",
        "모형 제작 등 일부 카테고리는 2026-10-16부터 서비스 이용료 10% 고정입니다."
      ],
      "sources": [
        {
          "label": "크몽 전문가센터 — 판매 수수료 정책",
          "url": "https://www.kmong.com/help/seller"
        },
        {
          "label": "크몽 공지 — 판매 수수료 개편(2024-07-01 시행)",
          "url": "https://www.kmong.com/"
        }
      ],
      "seoName": "크몽"
    },
    {
      "id": "notion",
      "name": "Notion Marketplace",
      "nameKo": "노션 마켓",
      "group": "marketplace",
      "groupKo": "마켓플레이스(자체 트래픽 있음)",
      "currency": "USD",
      "model": "percent_fixed",
      "tagline": "템플릿 판매. 수수료 8%로 낮고 Notion이 판매세를 처리.",
      "fees": [
        {
          "label": "Notion 수수료 8%",
          "rate": 0.08
        },
        {
          "label": "고정 수수료 $0.40",
          "fixed": 0.4,
          "currency": "USD"
        },
        {
          "label": "해외 크리에이터 환전 1%",
          "rate": 0.01,
          "note": "미국 외 크리에이터가 현지 통화로 받을 때."
        }
      ],
      "payout": {
        "minAmount": 20,
        "currency": "USD",
        "cadence": "biweekly-thu",
        "holdDays": 14,
        "withdrawPercent": 0,
        "withdrawFee": 0,
        "method": "Stripe → 국내 계좌",
        "note": "격주 목요일 지급, 최소 $20(한국은 4만 원), 14일 보류."
      },
      "notes": [
        "판매 대금 처리는 Stripe 온보딩 승인이 필요하고 심사에 수개월 걸릴 수 있습니다.",
        "승인 전에도 제3자 결제(Gumroad 등) 링크로 유료 템플릿을 등록할 수 있습니다.",
        "사본 재배포를 막는 Access locking은 Notion을 통한 판매에서만 됩니다."
      ],
      "sources": [
        {
          "label": "Notion Help — Sell templates on Marketplace",
          "url": "https://www.notion.com/help/selling-on-marketplace"
        }
      ],
      "seoName": "Notion(노션) 마켓"
    },
    {
      "id": "polar",
      "name": "Polar",
      "nameKo": "폴라",
      "group": "storefront",
      "groupKo": "자체 스토어(트래픽 없음)",
      "currency": "USD",
      "model": "percent_fixed",
      "tagline": "개발자용 MoR 결제. 한국 정산 가능, 수수료 5%+50¢.",
      "fees": [
        {
          "label": "Starter 수수료 5%",
          "rate": 0.05
        },
        {
          "label": "고정 수수료 $0.50",
          "fixed": 0.5,
          "currency": "USD"
        }
      ],
      "optionalFees": [
        {
          "id": "intlCard",
          "label": "미국 외 카드 1.5%",
          "rate": 0.015,
          "default": true,
          "note": "해외 구매자 카드에 붙습니다."
        },
        {
          "id": "payoutFee",
          "label": "정산 수수료 0.25% + $0.25",
          "rate": 0.0025,
          "fixed": 0.25,
          "currency": "USD",
          "default": true,
          "note": "Stripe가 출금마다 받는 비용(마크업 없음). 30일 무출금 시 $2 추가."
        }
      ],
      "payout": {
        "minAmount": 40,
        "currency": "USD",
        "cadence": "manual",
        "holdDays": 7,
        "withdrawPercent": 0,
        "withdrawFee": 0,
        "method": "Stripe Connect Express → 국내 계좌",
        "note": "수동 출금, 새 거래는 7일 보류. 원화 정산 최소 잔액 $40 상당."
      },
      "notes": [
        "2026-05-27 이후 만든 조직은 Starter 5% + $0.50입니다(이전 조직은 4% + $0.40).",
        "Polar가 Merchant of Record라 부가세를 대신 신고합니다.",
        "결제 수수료는 환불해도 돌려받지 않고, 분쟁은 결과와 무관하게 건당 $15입니다."
      ],
      "sources": [
        {
          "label": "Polar — Fees",
          "url": "https://polar.sh/docs/merchant-of-record/fees"
        },
        {
          "label": "Polar — Supported countries",
          "url": "https://polar.sh/docs/merchant-of-record/supported-countries"
        }
      ],
      "seoName": "Polar(폴라)"
    },
    {
      "id": "payhip",
      "name": "Payhip",
      "nameKo": "페이힙",
      "group": "storefront",
      "groupKo": "자체 스토어(트래픽 없음)",
      "currency": "USD",
      "model": "percent_fixed",
      "tagline": "무료 플랜 5%. 결제 대금이 Stripe/PayPal로 바로 들어옵니다.",
      "fees": [
        {
          "label": "Payhip 수수료 5% (Free 플랜)",
          "rate": 0.05,
          "planRates": {
            "free": 0.05,
            "plus": 0.02,
            "pro": 0
          }
        },
        {
          "label": "결제 처리 2.9% + $0.30",
          "rate": 0.029,
          "fixed": 0.3,
          "currency": "USD"
        }
      ],
      "payout": {
        "minAmount": 0,
        "currency": "USD",
        "cadence": "instant",
        "holdDays": 0,
        "withdrawPercent": 0,
        "withdrawFee": 0,
        "method": "Stripe/PayPal 계좌",
        "note": "판매 시점에 바로 들어옵니다. PayPal이면 환전·인출 수수료가 별도."
      },
      "notes": [
        "Plus $29/월은 수수료 2%, Pro $99/월은 0%입니다. 월 고정비는 계산에 포함되지 않습니다.",
        "디지털 상품의 EU·영국 부가세와 미국·캐나다 판매세를 Payhip이 대신 처리합니다.",
        "PayPal 정산을 쓰면 한국 계정 인출 수수료와 환율을 따로 확인해야 합니다."
      ],
      "sources": [
        {
          "label": "Payhip — Pricing",
          "url": "https://payhip.com/pricing"
        }
      ],
      "seoName": "Payhip(페이힙)"
    },
    {
      "id": "kofi",
      "name": "Ko-fi",
      "nameKo": "코피",
      "group": "storefront",
      "groupKo": "자체 스토어(트래픽 없음)",
      "currency": "USD",
      "model": "percent_fixed",
      "tagline": "상점 수수료 5%, 돈은 내 PayPal/Stripe로 바로.",
      "fees": [
        {
          "label": "Ko-fi 상점 수수료 5%",
          "rate": 0.05,
          "planRates": {
            "free": 0.05,
            "gold": 0
          }
        },
        {
          "label": "결제 처리 2.9% + $0.30",
          "rate": 0.029,
          "fixed": 0.3,
          "currency": "USD"
        }
      ],
      "payout": {
        "minAmount": 0,
        "currency": "USD",
        "cadence": "instant",
        "holdDays": 0,
        "withdrawPercent": 0,
        "withdrawFee": 0,
        "method": "PayPal/Stripe 계좌",
        "note": "Ko-fi는 돈을 보관하지 않고 판매 즉시 내 계좌로 들어갑니다."
      },
      "notes": [
        "Gold $12/월이면 상점 수수료가 0%가 됩니다.",
        "부가세·판매세 신고는 판매자 몫입니다.",
        "팁·멤버십도 같은 5%가 붙습니다."
      ],
      "sources": [
        {
          "label": "Ko-fi Help — Does Ko-fi take a fee?",
          "url": "https://help.ko-fi.com/hc/en-us/articles/360002506494-Does-Ko-fi-take-a-fee"
        }
      ],
      "seoName": "Ko-fi(코피)"
    },
    {
      "id": "redbubble",
      "name": "Redbubble",
      "nameKo": "레드버블",
      "group": "pod",
      "groupKo": "POD(제작·배송 자동)",
      "currency": "USD",
      "model": "markup_share",
      "tagline": "디자인만 올리면 제작·배송 자동. 대신 등급별 수수료가 큽니다.",
      "fees": [],
      "markup": {
        "defaultPercent": 20,
        "note": "판매가 중 작가 마진 비중. 기본 마진은 상품 원가의 10~20% 수준입니다."
      },
      "markupShare": {
        "standard": 0.5,
        "premium": 0.2,
        "pro": 0.0,
        "capPerPeriod": 150
      },
      "payout": {
        "minAmount": 10,
        "currency": "USD",
        "cadence": "monthly-15",
        "holdDays": 0,
        "withdrawPercent": 0,
        "withdrawFee": 0,
        "method": "PayPal(한국)",
        "note": "월 1회, 최소 $10(2026-07부터). 한국은 PayPal로 받습니다."
      },
      "notes": [
        "Standard 등급은 월 수익의 50%를 수수료로 떼고, 정산 기간당 $150에서 멈춥니다.",
        "업로드는 사람이 직접 해야 합니다. 자동화·스크래퍼 사용은 계정 영구 삭제 사유입니다.",
        "AI 생성 디자인은 금지 조항이 없지만, '손으로 그렸다'는 식의 태그는 금지됩니다."
      ],
      "sources": [
        {
          "label": "Redbubble — Artist margins FAQ",
          "url": "https://help.redbubble.com/hc/en-us/articles/360018630251"
        }
      ],
      "seoName": "Redbubble(레드버블)"
    },
    {
      "id": "teepublic",
      "name": "TeePublic",
      "nameKo": "티퍼블릭",
      "group": "pod",
      "groupKo": "POD(제작·배송 자동)",
      "currency": "USD",
      "model": "flat_earning",
      "tagline": "티셔츠 1장당 $4 정액(세일 기간 $2). 가격을 내가 정하지 않습니다.",
      "fees": [],
      "flatEarning": {
        "regular": 4.0,
        "sale": 2.0
      },
      "payout": {
        "minAmount": 0,
        "currency": "USD",
        "cadence": "monthly-15",
        "holdDays": 0,
        "withdrawPercent": 0,
        "withdrawFee": 0,
        "method": "PayPal/Payoneer",
        "note": "월 15일 지급."
      },
      "notes": [
        "판매가의 몇 %가 아니라 상품별 정액입니다. 티셔츠·후드 $4, 스티커 $0.75.",
        "세일이 잦아 실제로는 $2로 떨어지는 경우가 많습니다.",
        "Redbubble과 같은 모회사(Articore)라 디자인 1개를 양쪽에 올릴 수 있습니다."
      ],
      "sources": [
        {
          "label": "TeePublic — Earnings",
          "url": "https://www.teepublic.com/earnings"
        }
      ],
      "seoName": "TeePublic(티퍼블릭)"
    },
    {
      "id": "adobestock",
      "name": "Adobe Stock",
      "nameKo": "어도비 스톡",
      "group": "stock",
      "groupKo": "스톡(라이선스 판매)",
      "currency": "USD",
      "model": "royalty",
      "tagline": "다운로드 1건당 로열티 33%. 많이 쌓아야 돈이 됩니다.",
      "fees": [],
      "royalty": {
        "rate": 0.33,
        "defaultLicensePrice": 3.0,
        "note": "이미지·벡터·일러스트 33%, 영상 35%. 라이선스 순매출 기준."
      },
      "payout": {
        "minAmount": 25,
        "currency": "USD",
        "cadence": "monthly",
        "holdDays": 45,
        "withdrawPercent": 0,
        "withdrawFee": 0,
        "method": "PayPal/Payoneer/Skrill",
        "note": "잔액 $25부터, 첫 판매 후 45일 이후. 세금 서류(W-8BEN) 없으면 최대 30% 원천징수."
      },
      "notes": [
        "건당 수익이 $0.33~$3.30 수준이라 자산 수백 개를 쌓아야 의미 있는 금액이 됩니다.",
        "AI 생성물은 'Created using generative AI tools' 체크가 필수이고, 같은 프롬프트의 변형을 3개 넘게 올리면 스팸으로 반려됩니다.",
        "심사 대기열에 따라 최대 8주 걸릴 수 있습니다."
      ],
      "sources": [
        {
          "label": "Adobe Stock — Royalties",
          "url": "https://contributor.stock.adobe.com/en/royalties"
        },
        {
          "label": "Adobe Stock — Generative AI FAQ",
          "url": "https://helpx.adobe.com/stock/contributor/submit-your-content/submit-generative-ai-content/adobe-stock-generative-ai-faq.html"
        }
      ],
      "seoName": "Adobe Stock(어도비 스톡)"
    },
    {
      "id": "coupang",
      "name": "Coupang Partners",
      "nameKo": "쿠팡파트너스",
      "group": "affiliate",
      "groupKo": "제휴(링크 수익)",
      "currency": "KRW",
      "model": "commission",
      "tagline": "결제액의 3%. 내 링크로 24시간 안에 산 금액만 잡힙니다.",
      "commission": {
        "rate": 0.03,
        "withholding": 0.033,
        "note": "결제금액의 3%를 수익으로 보고 3.3%를 원천징수합니다."
      },
      "payout": {
        "minAmount": 10000,
        "currency": "KRW",
        "cadence": "monthly-d15-plus2",
        "holdDays": 0,
        "withdrawPercent": 0,
        "withdrawFee": 0,
        "method": "등록 계좌",
        "note": "한 달 수익을 다음 달 25일 확정하고 그다음 달 15일 지급(익익월). 최소 1만 원."
      },
      "notes": [
        "사업자등록 없이 개인으로 가입할 수 있지만, 누적 판매 15만 원을 넘겨야 최종 승인과 첫 정산이 됩니다.",
        "모든 게시물에 대가성 문구가 없으면 최종 승인이 반려됩니다.",
        "내 링크로 내가 사는 것은 실적으로 잡히지 않습니다."
      ],
      "sources": [
        {
          "label": "쿠팡파트너스 — 이용가이드",
          "url": "https://partners.coupang.com/"
        }
      ],
      "seoName": "쿠팡파트너스"
    },
    {
      "id": "custom",
      "name": "Direct (Stripe/PayPal)",
      "nameKo": "직접 판매",
      "group": "storefront",
      "groupKo": "자체 스토어(트래픽 없음)",
      "currency": "USD",
      "model": "percent_fixed",
      "tagline": "내 사이트에서 직접. 결제 수수료만 내면 됩니다.",
      "fees": [
        {
          "label": "결제 처리 2.9% + $0.30 (미국 카드 기준)",
          "rate": 0.029,
          "fixed": 0.3,
          "currency": "USD",
          "note": "국제 카드는 +1.5~2%, PayPal은 별도 요율입니다."
        }
      ],
      "optionalFees": [
        {
          "id": "intlCard",
          "label": "국제 카드 추가 1.5%",
          "rate": 0.015,
          "default": false
        }
      ],
      "payout": {
        "minAmount": 0,
        "currency": "USD",
        "cadence": "instant",
        "holdDays": 2,
        "withdrawPercent": 0,
        "withdrawFee": 0,
        "method": "Stripe/PayPal 계좌",
        "note": "보통 2영업일 뒤 자동 입금."
      },
      "notes": [
        "부가세·판매세 신고를 직접 해야 합니다(MoR 아님).",
        "한국 개인은 Stripe 계정 개설과 정산 조건을 별도로 확인해야 합니다."
      ],
      "sources": [
        {
          "label": "Stripe — Pricing",
          "url": "https://stripe.com/pricing"
        }
      ],
      "seoName": "직접 판매(Stripe·PayPal)"
    }
  ]
};
